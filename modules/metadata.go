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

// Title metadata (genres, episode counts) is not in Tautulli's history, so it
// is fetched with get_metadata, one title at a time, in the background, and
// cached in config/metadata.json. A statistics request uses what is cached and
// queues the rest: the numbers fill in over the next page loads.
const (
	metadataQueueBuffer = 4096
	metadataMaxPerCall  = 300
	metadataPause       = 100 * time.Millisecond
)

// metadataRetryAfter is how long a title that failed is left alone.
const metadataRetryAfter = 10 * time.Minute

type metadataWant struct {
	config    models.TautulliConfig
	serverKey string
	ratingKey int
}

var (
	metadataQueue    chan metadataWant
	metadataQueueMu  sync.Mutex
	metadataInflight = map[string]bool{}
	metadataFailed   = map[string]time.Time{}
)

// parseTautulliMetadata reads a get_metadata reply. Tautulli sends counts as
// numbers or strings, so they are read leniently.
// errNoMetadata is Tautulli's answer for a title it does not have (deleted from
// Plex). It is final, unlike a failed request.
var errNoMetadata = errors.New("Tautulli returned no metadata.")

func parseTautulliMetadata(body []byte) (files.TitleMetadata, error) {
	var reply struct {
		Response struct {
			Result string                 `json:"result"`
			Data   map[string]interface{} `json:"data"`
		} `json:"response"`
	}
	if err := json.Unmarshal(body, &reply); err != nil {
		return files.TitleMetadata{}, err
	}
	if reply.Response.Result != "success" || len(reply.Response.Data) == 0 {
		return files.TitleMetadata{}, errNoMetadata
	}

	data := reply.Response.Data
	meta := files.TitleMetadata{Genres: []string{}, Fetched: time.Now().Unix()}
	if genres, ok := data["genres"].([]interface{}); ok {
		for _, genre := range genres {
			if name, ok := genre.(string); ok && name != "" {
				meta.Genres = append(meta.Genres, name)
			}
		}
	}
	if mediaType, _ := data["media_type"].(string); mediaType == "show" {
		meta.Episodes = lenientInt(data["grandchildren_count"])
	}
	return meta, nil
}

func lenientInt(value interface{}) int {
	switch typed := value.(type) {
	case float64:
		return int(typed)
	case string:
		number, _ := strconv.Atoi(typed)
		return number
	}
	return 0
}

func fetchTautulliMetadata(server models.TautulliConfig, ratingKey int) (files.TitleMetadata, error) {
	apiURL, err := buildTautulliAPIURL(server.TautulliPort, server.TautulliIP, server.TautulliHttps, server.TautulliRoot, server.TautulliApiKey, "get_metadata", url.Values{"rating_key": {strconv.Itoa(ratingKey)}})
	if err != nil {
		return files.TitleMetadata{}, err
	}
	req, err := http.NewRequest("GET", apiURL, nil)
	if err != nil {
		return files.TitleMetadata{}, err
	}
	req.Header.Add("Accept", "application/json")

	res, err := tautulliClient.Do(req)
	if err != nil {
		return files.TitleMetadata{}, errors.New("Failed to reach Tautulli server.")
	}
	defer res.Body.Close()
	body, err := readTautulliBody(res.Body)
	if err != nil {
		return files.TitleMetadata{}, err
	}
	return parseTautulliMetadata(body)
}

// EnqueueMetadata queues the titles that are not cached yet. It does not
// block: a full queue drops the rest, and the next request asks again.
func EnqueueMetadata(wants []metadataWant) {
	if len(wants) > metadataMaxPerCall {
		wants = wants[:metadataMaxPerCall]
	}

	metadataQueueMu.Lock()
	defer metadataQueueMu.Unlock()
	if metadataQueue == nil {
		metadataQueue = make(chan metadataWant, metadataQueueBuffer)
		go metadataWorker(metadataQueue)
	}

	for _, want := range wants {
		key := files.MetadataKey(want.serverKey, want.ratingKey)
		if want.ratingKey == 0 || metadataInflight[key] || time.Since(metadataFailed[key]) < metadataRetryAfter {
			continue
		}
		select {
		case metadataQueue <- want:
			metadataInflight[key] = true
		default:
			return
		}
	}
}

func metadataWorker(queue chan metadataWant) {
	for want := range queue {
		key := files.MetadataKey(want.serverKey, want.ratingKey)

		meta, err := fetchTautulliMetadata(want.config, want.ratingKey)
		if errors.Is(err, errNoMetadata) {
			// Remembered as a title without genres, so it stops counting as missing.
			meta, err = files.TitleMetadata{Genres: []string{}, Fetched: time.Now().Unix()}, nil
		}
		if err == nil {
			err = files.StoreTitleMetadata(key, meta)
		}
		if err != nil {
			log.Printf("[Metadata] Failed for rating_key %d: %v", want.ratingKey, err)
		}

		metadataQueueMu.Lock()
		delete(metadataInflight, key)
		if err != nil {
			// Not asked again for a while (Tautulli may only be restarting).
			metadataFailed[key] = time.Now()
		}
		metadataQueueMu.Unlock()

		time.Sleep(metadataPause)
	}
}
