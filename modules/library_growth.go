package modules

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"net/url"
	"strconv"
	"sync"
	"time"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
)

// Library growth: how many movies and shows were added to the servers during
// the wrapped period. Tautulli lists recently added titles newest first, so the
// pages are read until one is older than the period. That can be many calls on
// a big library, so it runs in the background and the result is kept for an
// hour: the first request after a start shows nothing, a later one shows it.

const (
	libraryGrowthPageSize = 100
	libraryGrowthMaxPages = 40 // per server and kind: 4000 titles
	libraryGrowthTTL      = time.Hour
)

type libraryGrowthEntry struct {
	growth    models.WrapperrLibraryGrowth
	fetched   time.Time
	inflight  bool
	available bool
}

var libraryGrowth = struct {
	sync.Mutex
	entries map[string]*libraryGrowthEntry
}{entries: map[string]*libraryGrowthEntry{}}

// LibraryGrowthCached returns the growth of the libraries between from and to
// (Unix seconds) and whether it is known yet. When it is missing or older than
// an hour it starts a fetch in the background.
func LibraryGrowthCached(servers []models.TautulliConfig, from, to int64) (models.WrapperrLibraryGrowth, bool) {
	key := strconv.FormatInt(from, 10) + "-" + strconv.FormatInt(to, 10)
	for _, server := range servers {
		key += "|" + files.GetTautulliServerHash(server)
	}

	libraryGrowth.Lock()
	defer libraryGrowth.Unlock()
	entry := libraryGrowth.entries[key]
	if entry == nil {
		if len(libraryGrowth.entries) > 20 {
			libraryGrowth.entries = map[string]*libraryGrowthEntry{}
		}
		entry = &libraryGrowthEntry{}
		libraryGrowth.entries[key] = entry
	}
	if !entry.inflight && time.Since(entry.fetched) > libraryGrowthTTL {
		entry.inflight = true
		go func() {
			growth, err := fetchLibraryGrowth(servers, from, to)
			libraryGrowth.Lock()
			defer libraryGrowth.Unlock()
			entry.inflight = false
			entry.fetched = time.Now()
			if err != nil {
				log.Println("[LibraryGrowth] " + err.Error())
				return
			}
			entry.growth, entry.available = growth, true
		}()
	}
	return entry.growth, entry.available
}

func fetchLibraryGrowth(servers []models.TautulliConfig, from, to int64) (models.WrapperrLibraryGrowth, error) {
	var growth models.WrapperrLibraryGrowth
	for _, server := range servers {
		movies, err := countAddedSince(server, "movie", from, to)
		if err != nil {
			return growth, err
		}
		shows, err := countAddedSince(server, "show", from, to)
		if err != nil {
			return growth, err
		}
		growth.Movies += movies
		growth.Shows += shows
	}
	return growth, nil
}

// countAddedSince counts the titles of one kind added between from and to.
func countAddedSince(server models.TautulliConfig, mediaType string, from, to int64) (int, error) {
	count := 0
	for page := 0; page < libraryGrowthMaxPages; page++ {
		added, err := recentlyAddedPage(server, mediaType, page*libraryGrowthPageSize)
		if err != nil {
			return 0, err
		}
		if len(added) == 0 {
			break
		}
		older := false
		for _, at := range added {
			if at < from {
				older = true
				continue
			}
			if at <= to {
				count++
			}
		}
		if older || len(added) < libraryGrowthPageSize {
			break
		}
	}
	return count, nil
}

// recentlyAddedPage returns the added_at times of one page of recently added titles.
func recentlyAddedPage(server models.TautulliConfig, mediaType string, start int) ([]int64, error) {
	apiURL, err := buildTautulliAPIURL(server.TautulliPort, server.TautulliIP, server.TautulliHttps, server.TautulliRoot, server.TautulliApiKey, "get_recently_added", url.Values{
		"count":      {strconv.Itoa(libraryGrowthPageSize)},
		"start":      {strconv.Itoa(start)},
		"media_type": {mediaType},
	})
	if err != nil {
		return nil, err
	}
	req, err := http.NewRequest("GET", apiURL, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Add("Accept", "application/json")
	res, err := tautulliClient.Do(req)
	if err != nil {
		return nil, errors.New("Failed to reach Tautulli server.")
	}
	defer res.Body.Close()
	body, err := readTautulliBody(res.Body)
	if err != nil {
		return nil, err
	}
	return parseRecentlyAdded(body)
}

func parseRecentlyAdded(body []byte) ([]int64, error) {
	var reply struct {
		Response struct {
			Result string `json:"result"`
			Data   struct {
				RecentlyAdded []struct {
					AddedAt interface{} `json:"added_at"`
				} `json:"recently_added"`
			} `json:"data"`
		} `json:"response"`
	}
	if err := json.Unmarshal(body, &reply); err != nil {
		return nil, err
	}
	if reply.Response.Result != "success" {
		return nil, errors.New("Tautulli returned no recently added list.")
	}
	times := make([]int64, 0, len(reply.Response.Data.RecentlyAdded))
	for _, item := range reply.Response.Data.RecentlyAdded {
		times = append(times, int64(lenientInt(item.AddedAt)))
	}
	return times, nil
}
