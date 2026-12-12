package modules

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/utilities"
)

const (
	seerrPageSize = 100
	// Upper bound on pages per fetch, so a misbehaving server cannot keep a
	// statistics request paging forever.
	seerrMaxPages = 200
	// Largest response body read for one page.
	seerrMaxBody = 16 << 20

	seerrTestTimeout = 30 * time.Second
	// Time one shared fetch of the request list may take in total.
	seerrFetchTimeout = 2 * time.Minute
	// Seerr data changes slowly and every statistics request needs it, so the
	// request list and titles are kept in memory for a short time.
	seerrCacheTTL = 5 * time.Minute
	// After a failed fetch the error is served for this long instead of every
	// page load waiting for the timeout again.
	seerrFailureBackoff = 30 * time.Second
	// Titles that could not be looked up are retried after this long.
	seerrTitleFailureTTL = time.Minute
	// The title cache is dropped when it grows past this, so it cannot grow
	// without bound.
	seerrMaxTitles = 5000
	// Parallel title lookups for one statistics request.
	seerrTitleWorkers = 5
)

// Client used for all Seerr API calls. Like tautulliClient it does not follow
// redirects, so the API key cannot be bounced to another host.
var seerrClient = &http.Client{
	Timeout: 30 * time.Second,
	CheckRedirect: func(req *http.Request, via []*http.Request) error {
		return http.ErrUseLastResponse
	},
}

// buildSeerrAPIURL builds a Seerr API URL (/api/v1/<path>). Query values are
// escaped by net/url. The API key travels in a header, never in the URL.
func buildSeerrAPIURL(config models.SeerrConfig, path string, query url.Values) (string, error) {
	baseURLString, err := utilities.BuildURL(config.SeerrPort, config.SeerrIP, config.SeerrHttps, config.SeerrRoot)
	if err != nil {
		return "", err
	}

	baseURL, err := url.Parse(baseURLString)
	if err != nil {
		return "", errors.New("failed to parse Seerr connection URL")
	}

	apiURL := baseURL.JoinPath("api", "v1", path)
	apiURL.RawQuery = query.Encode()

	return apiURL.String(), nil
}

// seerrGet performs one authenticated GET and returns the body. Upstream
// bodies are logged (key redacted) but never returned to the caller.
func seerrGet(ctx context.Context, config models.SeerrConfig, path string, query url.Values) ([]byte, error) {
	urlString, err := buildSeerrAPIURL(config, path, query)
	if err != nil {
		return nil, fmt.Errorf("building Seerr URL: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, "GET", urlString, nil)
	if err != nil {
		return nil, errors.New("failed to create Seerr request")
	}
	req.Header.Set("Accept", "application/json")
	req.Header.Set("X-Api-Key", config.SeerrApiKey)

	res, err := seerrClient.Do(req)
	if err != nil {
		log.Println("Failed to reach Seerr server. Error: " + utilities.SanitizeLogValue(redactKey(err.Error(), config.SeerrApiKey)))
		return nil, errors.New("failed to reach Seerr server")
	}
	defer res.Body.Close()

	body, err := io.ReadAll(io.LimitReader(res.Body, seerrMaxBody))
	if err != nil {
		return nil, errors.New("failed to read Seerr response")
	}

	if res.StatusCode != http.StatusOK {
		log.Println("Seerr responded with status " + res.Status + ". Reply: " + utilities.SanitizeLogValue(redactKey(string(body), config.SeerrApiKey)))
		return nil, errors.New("Seerr responded with status " + res.Status)
	}

	return body, nil
}

// SeerrTestConnection checks the address and API key against an endpoint that
// needs authentication (/settings/main would be admin only, /request is fine
// for any key).
func SeerrTestConnection(config models.SeerrConfig) error {
	ctx, cancel := context.WithTimeout(context.Background(), seerrTestTimeout)
	defer cancel()

	body, err := seerrGet(ctx, config, "request", url.Values{"take": {"1"}})
	if err != nil {
		return err
	}

	var reply models.SeerrRequestsReply
	if err := json.Unmarshal(body, &reply); err != nil {
		return errors.New("the server did not return a valid Seerr response")
	}
	return nil
}

// SeerrGetRequests pages through every request. Newest first, so the window
// filter can stop early later if it ever needs to.
func SeerrGetRequests(ctx context.Context, config models.SeerrConfig) ([]models.SeerrRequest, error) {
	requests := []models.SeerrRequest{}

	for page := 0; page < seerrMaxPages; page++ {
		body, err := seerrGet(ctx, config, "request", url.Values{
			"take": {strconv.Itoa(seerrPageSize)},
			"skip": {strconv.Itoa(page * seerrPageSize)},
			"sort": {"added"},
		})
		if err != nil {
			return nil, err
		}

		var reply models.SeerrRequestsReply
		if err := json.Unmarshal(body, &reply); err != nil {
			log.Println("Failed to parse Seerr response. Error: " + utilities.SanitizeLogValue(err.Error()))
			return nil, errors.New("failed to parse Seerr response")
		}

		requests = append(requests, reply.Results...)

		if len(reply.Results) < seerrPageSize {
			break
		}
	}

	return requests, nil
}

func redactKey(message string, apiKey string) string {
	if apiKey == "" {
		return message
	}
	message = strings.ReplaceAll(message, apiKey, "REDACTED")
	return strings.ReplaceAll(message, url.QueryEscape(apiKey), "REDACTED")
}

// seerrFetch is one request-list fetch that several callers wait for.
type seerrFetch struct {
	done     chan struct{}
	requests []models.SeerrRequest
	err      error
}

type seerrTitle struct {
	title  string
	year   int
	genres []string
	failed bool
	at     time.Time
}

// seerrCache is guarded by its mutex, which is never held during network I/O.
var seerrCache = struct {
	sync.Mutex
	key      string
	fetched  time.Time
	requests []models.SeerrRequest
	inflight *seerrFetch
	failedAt time.Time
	failErr  error
	titles   map[string]seerrTitle
}{titles: map[string]seerrTitle{}}

func seerrCacheKey(config models.SeerrConfig) string {
	return fmt.Sprintf("%s|%d|%s|%t|%s", config.SeerrIP, config.SeerrPort, config.SeerrRoot, config.SeerrHttps, config.SeerrApiKey)
}

// SeerrGetRequestsCached is SeerrGetRequests with a short in-memory cache.
// A burst of page loads shares one fetch, a failure is remembered briefly (the
// last good list is served meanwhile), and ctx only limits how long this
// caller waits: the shared fetch keeps running for the others.
func SeerrGetRequestsCached(ctx context.Context, config models.SeerrConfig) ([]models.SeerrRequest, error) {
	key := seerrCacheKey(config)

	seerrCache.Lock()
	if seerrCache.key != key {
		// The connection changed: nothing cached belongs to it.
		seerrCache.key = key
		seerrCache.fetched = time.Time{}
		seerrCache.requests = nil
		seerrCache.inflight = nil
		seerrCache.failedAt = time.Time{}
		seerrCache.failErr = nil
		seerrCache.titles = map[string]seerrTitle{}
	}
	if !seerrCache.fetched.IsZero() && time.Since(seerrCache.fetched) < seerrCacheTTL {
		requests := seerrCache.requests
		seerrCache.Unlock()
		return requests, nil
	}
	if !seerrCache.failedAt.IsZero() && time.Since(seerrCache.failedAt) < seerrFailureBackoff {
		requests, err := seerrCache.requests, seerrCache.failErr
		seerrCache.Unlock()
		// Stale data beats none.
		if requests != nil {
			return requests, nil
		}
		return nil, err
	}

	fetch := seerrCache.inflight
	if fetch == nil {
		fetch = &seerrFetch{done: make(chan struct{})}
		seerrCache.inflight = fetch
		go seerrRunFetch(config, key, fetch)
	}
	seerrCache.Unlock()

	select {
	case <-fetch.done:
		if fetch.err != nil {
			// Stale data beats none.
			seerrCache.Lock()
			stale := seerrCache.requests
			sameConnection := seerrCache.key == key
			seerrCache.Unlock()
			if sameConnection && stale != nil {
				return stale, nil
			}
		}
		return fetch.requests, fetch.err
	case <-ctx.Done():
		return nil, errors.New("timed out waiting for Seerr")
	}
}

func seerrRunFetch(config models.SeerrConfig, key string, fetch *seerrFetch) {
	ctx, cancel := context.WithTimeout(context.Background(), seerrFetchTimeout)
	defer cancel()

	requests, err := SeerrGetRequests(ctx, config)

	seerrCache.Lock()
	defer seerrCache.Unlock()
	// The connection may have changed while this ran; then the result belongs
	// to nobody but the callers already waiting on it.
	if seerrCache.key == key {
		if seerrCache.inflight == fetch {
			seerrCache.inflight = nil
		}
		if err != nil {
			seerrCache.failedAt = time.Now()
			seerrCache.failErr = err
		} else {
			seerrCache.fetched = time.Now()
			seerrCache.requests = requests
			seerrCache.failedAt = time.Time{}
			seerrCache.failErr = nil
		}
	}
	fetch.requests, fetch.err = requests, err
	close(fetch.done)
}

// seerrGetTitle returns the title and year of a request's media. mediaType is
// "movie" or "tv" (anything else is rejected, it ends up in a URL path). A
// failed lookup is remembered for a minute, so a title Seerr cannot give does
// not cost a call per page load.
func seerrGetTitle(ctx context.Context, config models.SeerrConfig, mediaType string, tmdbID int) (string, int, error) {
	if mediaType != "movie" && mediaType != "tv" {
		return "", 0, errors.New("unknown media type")
	}

	cacheKey := mediaType + "/" + strconv.Itoa(tmdbID)
	seerrCache.Lock()
	cached, ok := seerrCache.titles[cacheKey]
	seerrCache.Unlock()
	if ok {
		if !cached.failed {
			return cached.title, cached.year, nil
		}
		if time.Since(cached.at) < seerrTitleFailureTTL {
			return "", 0, errors.New("title lookup failed recently")
		}
	}

	title, year, genres, err := seerrFetchTitle(ctx, config, mediaType, tmdbID)

	seerrCache.Lock()
	if len(seerrCache.titles) >= seerrMaxTitles {
		seerrCache.titles = map[string]seerrTitle{}
	}
	// A lookup cut short by the caller's own deadline says nothing about Seerr.
	if err == nil || ctx.Err() == nil {
		seerrCache.titles[cacheKey] = seerrTitle{title: title, year: year, genres: genres, failed: err != nil, at: time.Now()}
	}
	seerrCache.Unlock()
	return title, year, err
}

func seerrFetchTitle(ctx context.Context, config models.SeerrConfig, mediaType string, tmdbID int) (string, int, []string, error) {
	body, err := seerrGet(ctx, config, mediaType+"/"+strconv.Itoa(tmdbID), nil)
	if err != nil {
		return "", 0, nil, err
	}
	var details models.SeerrMediaDetails
	if err := json.Unmarshal(body, &details); err != nil {
		return "", 0, nil, errors.New("failed to parse Seerr response")
	}

	title, date := details.Title, details.ReleaseDate
	if mediaType == "tv" {
		title, date = details.Name, details.FirstAirDate
	}
	year := 0
	if len(date) >= 4 {
		year, _ = strconv.Atoi(date[:4])
	}
	var genres []string
	for _, genre := range details.Genres {
		if genre.Name != "" {
			genres = append(genres, genre.Name)
		}
	}
	return title, year, genres, nil
}

// seerrTitleGenres returns the genres of a title seerrGetTitle has looked up.
func seerrTitleGenres(mediaType string, tmdbID int) []string {
	seerrCache.Lock()
	defer seerrCache.Unlock()
	return seerrCache.titles[mediaType+"/"+strconv.Itoa(tmdbID)].genres
}

// seerrPrefetchTitles looks up the titles of the requests in parallel, so the
// statistics that follow read them from the cache. It stops when ctx ends.
func seerrPrefetchTitles(ctx context.Context, config models.SeerrConfig, requests []models.SeerrRequest) {
	type media struct {
		mediaType string
		tmdbID    int
	}
	seen := map[media]bool{}
	jobs := []media{}
	for _, request := range requests {
		item := media{seerrRequestMediaType(request), request.Media.TmdbID}
		if !seen[item] {
			seen[item] = true
			jobs = append(jobs, item)
		}
	}

	queue := make(chan media)
	var wg sync.WaitGroup
	for i := 0; i < seerrTitleWorkers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for item := range queue {
				_, _, _ = seerrGetTitle(ctx, config, item.mediaType, item.tmdbID)
			}
		}()
	}
	for _, item := range jobs {
		if ctx.Err() != nil {
			break
		}
		queue <- item
	}
	close(queue)
	wg.Wait()
}
