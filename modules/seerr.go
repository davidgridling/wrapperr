package modules

import (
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
func seerrGet(config models.SeerrConfig, path string, query url.Values) ([]byte, error) {
	urlString, err := buildSeerrAPIURL(config, path, query)
	if err != nil {
		return nil, fmt.Errorf("building Seerr URL: %w", err)
	}

	req, err := http.NewRequest("GET", urlString, nil)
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
	body, err := seerrGet(config, "request", url.Values{"take": {"1"}})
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
func SeerrGetRequests(config models.SeerrConfig) ([]models.SeerrRequest, error) {
	requests := []models.SeerrRequest{}

	for page := 0; page < seerrMaxPages; page++ {
		body, err := seerrGet(config, "request", url.Values{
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

// Seerr data changes slowly and every statistics request needs it, so the
// request list and titles are kept in memory for a short time.
const seerrCacheTTL = 5 * time.Minute

var seerrCache = struct {
	sync.Mutex
	key      string
	fetched  time.Time
	requests []models.SeerrRequest
	titles   map[string]seerrTitle
}{titles: map[string]seerrTitle{}}

type seerrTitle struct {
	title string
	year  int
}

func seerrCacheKey(config models.SeerrConfig) string {
	return fmt.Sprintf("%s|%d|%s|%t|%s", config.SeerrIP, config.SeerrPort, config.SeerrRoot, config.SeerrHttps, config.SeerrApiKey)
}

// SeerrGetRequestsCached is SeerrGetRequests with a short in-memory cache.
// Concurrent callers share the lock, so a burst of page loads fetches once.
func SeerrGetRequestsCached(config models.SeerrConfig) ([]models.SeerrRequest, error) {
	seerrCache.Lock()
	defer seerrCache.Unlock()

	key := seerrCacheKey(config)
	if seerrCache.key == key && time.Since(seerrCache.fetched) < seerrCacheTTL {
		return seerrCache.requests, nil
	}

	requests, err := SeerrGetRequests(config)
	if err != nil {
		return nil, err
	}
	if seerrCache.key != key {
		seerrCache.titles = map[string]seerrTitle{}
	}
	seerrCache.key = key
	seerrCache.fetched = time.Now()
	seerrCache.requests = requests
	return requests, nil
}

// seerrGetTitle returns the title and year of a request's media. mediaType is
// "movie" or "tv" (anything else is rejected, it ends up in a URL path).
func seerrGetTitle(config models.SeerrConfig, mediaType string, tmdbID int) (string, int, error) {
	if mediaType != "movie" && mediaType != "tv" {
		return "", 0, errors.New("unknown media type")
	}

	cacheKey := mediaType + "/" + strconv.Itoa(tmdbID)
	seerrCache.Lock()
	cached, ok := seerrCache.titles[cacheKey]
	seerrCache.Unlock()
	if ok {
		return cached.title, cached.year, nil
	}

	body, err := seerrGet(config, mediaType+"/"+strconv.Itoa(tmdbID), nil)
	if err != nil {
		return "", 0, err
	}
	var details models.SeerrMediaDetails
	if err := json.Unmarshal(body, &details); err != nil {
		return "", 0, errors.New("failed to parse Seerr response")
	}

	title, date := details.Title, details.ReleaseDate
	if mediaType == "tv" {
		title, date = details.Name, details.FirstAirDate
	}
	year := 0
	if len(date) >= 4 {
		year, _ = strconv.Atoi(date[:4])
	}

	seerrCache.Lock()
	seerrCache.titles[cacheKey] = seerrTitle{title: title, year: year}
	seerrCache.Unlock()
	return title, year, nil
}
