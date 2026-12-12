package files

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strconv"
	"sync"
	"time"
)

var metadataPath, _ = filepath.Abs("./config/metadata.json")

// TitleMetadata is what Tautulli knows about a title that its history does not
// list: the genres, and for a show the number of episodes it has.
type TitleMetadata struct {
	Genres   []string `json:"genres"`
	Episodes int      `json:"episodes"`
	Fetched  int64    `json:"fetched"`
}

// metadataMaxAgeSeconds is how long cached metadata is used (30 days).
const metadataMaxAgeSeconds = 30 * 24 * 3600

var (
	metadataMutex  sync.Mutex
	metadataLoaded bool
	metadataStore  = map[string]TitleMetadata{}
)

// MetadataKey names a title on one Tautulli server. Rating keys are only
// unique per server, hence the server hash.
func MetadataKey(serverHash string, ratingKey int) string {
	return serverHash + ":" + strconv.Itoa(ratingKey)
}

func loadMetadataLocked() {
	if metadataLoaded {
		return
	}
	metadataLoaded = true
	metadataStore = map[string]TitleMetadata{}

	file, err := os.ReadFile(metadataPath)
	if err != nil {
		return
	}
	// A damaged file is dropped: the data is fetched again.
	if err := json.Unmarshal(file, &metadataStore); err != nil || metadataStore == nil {
		metadataStore = map[string]TitleMetadata{}
	}
}

// GetTitleMetadata returns the cached metadata of a title.
func GetTitleMetadata(key string) (TitleMetadata, bool) {
	metadataMutex.Lock()
	defer metadataMutex.Unlock()
	loadMetadataLocked()
	value, ok := metadataStore[key]
	// Episode counts and genres change while a show airs: after a month the
	// title is asked for again.
	if ok && value.Fetched > 0 && time.Now().Unix()-value.Fetched > metadataMaxAgeSeconds {
		return TitleMetadata{}, false
	}
	return value, ok
}

// StoreTitleMetadata adds one title to the cache and writes it to disk.
func StoreTitleMetadata(key string, value TitleMetadata) error {
	if key == "" {
		return errors.New("empty metadata key")
	}
	metadataMutex.Lock()
	defer metadataMutex.Unlock()
	loadMetadataLocked()
	metadataStore[key] = value

	file, err := json.Marshal(metadataStore)
	if err != nil {
		return err
	}
	return writeFileAtomic(metadataPath, file)
}

// ClearTitleMetadata forgets every cached title.
func ClearTitleMetadata() error {
	metadataMutex.Lock()
	defer metadataMutex.Unlock()
	metadataLoaded = true
	metadataStore = map[string]TitleMetadata{}
	err := os.Remove(metadataPath)
	if err != nil && !os.IsNotExist(err) {
		return err
	}
	return nil
}
