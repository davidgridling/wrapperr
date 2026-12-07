package files

import "testing"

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
