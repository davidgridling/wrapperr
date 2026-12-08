package files

import (
	"testing"
	"time"
)

func TestTitleMetadataRoundTrip(t *testing.T) {
	if err := SetConfigDir(t.TempDir()); err != nil {
		t.Fatal(err)
	}
	key := MetadataKey("abc", 7)
	if _, ok := GetTitleMetadata(key); ok {
		t.Fatal("empty cache returned a title")
	}
	if err := StoreTitleMetadata(key, TitleMetadata{Genres: []string{"Drama"}, Episodes: 8}); err != nil {
		t.Fatal(err)
	}

	// A fresh load reads the file back.
	metadataMutex.Lock()
	metadataLoaded = false
	metadataMutex.Unlock()
	got, ok := GetTitleMetadata(key)
	if !ok || got.Episodes != 8 || got.Genres[0] != "Drama" {
		t.Errorf("got %+v, %v", got, ok)
	}

	if err := ClearTitleMetadata(); err != nil {
		t.Fatal(err)
	}
	if _, ok := GetTitleMetadata(key); ok {
		t.Error("cleared cache still has the title")
	}
}

func TestMetadataOlderThanAMonthIsAskedAgain(t *testing.T) {
	if err := SetConfigDir(t.TempDir()); err != nil {
		t.Fatal(err)
	}
	fresh := time.Now().Unix()
	old := time.Now().Unix() - metadataMaxAgeSeconds - 10
	if err := StoreTitleMetadata("s:1", TitleMetadata{Genres: []string{"Drama"}, Fetched: fresh}); err != nil {
		t.Fatal(err)
	}
	if err := StoreTitleMetadata("s:2", TitleMetadata{Genres: []string{"Drama"}, Fetched: old}); err != nil {
		t.Fatal(err)
	}
	if _, ok := GetTitleMetadata("s:1"); !ok {
		t.Error("a fresh entry was treated as missing")
	}
	if _, ok := GetTitleMetadata("s:2"); ok {
		t.Error("an entry older than 30 days was still used")
	}
}
