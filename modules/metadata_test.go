package modules

import (
	"errors"
	"testing"

	"github.com/aunefyren/wrapperr/files"
)

func TestParseTautulliMetadata(t *testing.T) {
	show, err := parseTautulliMetadata([]byte(`{"response":{"result":"success","data":{"media_type":"show","genres":["Drama","Crime"],"grandchildren_count":"24"}}}`))
	if err != nil || show.Episodes != 24 || len(show.Genres) != 2 {
		t.Errorf("show = %+v, %v", show, err)
	}
	movie, err := parseTautulliMetadata([]byte(`{"response":{"result":"success","data":{"media_type":"movie","genres":["Comedy"],"grandchildren_count":9}}}`))
	if err != nil || movie.Episodes != 0 || len(movie.Genres) != 1 {
		t.Errorf("movie = %+v, %v", movie, err)
	}
	for _, body := range []string{`{"response":{"result":"error","data":{}}}`, `{"response":{"result":"success","data":{}}}`, `nope`} {
		if _, err := parseTautulliMetadata([]byte(body)); err == nil {
			t.Errorf("%s should fail", body)
		}
	}
}

func TestAlterEgoStats(t *testing.T) {
	known := map[string]files.TitleMetadata{
		files.MetadataKey("s", 1): {Genres: []string{"Drama", "Crime"}, Episodes: 2},
		files.MetadataKey("s", 2): {Genres: []string{"Comedy"}},
	}
	lookup := func(server string, key int) (files.TitleMetadata, bool) {
		value, ok := known[files.MetadataKey(server, key)]
		return value, ok
	}
	plays := []activityPlay{
		{MediaType: "episode", Show: "Alpha", ShowKey: 1, RatingKey: 11, Duration: 1000, ServerKey: "s"},
		{MediaType: "episode", Show: "Alpha", ShowKey: 1, RatingKey: 12, Duration: 1000, ServerKey: "s"},
		{MediaType: "movie", RatingKey: 2, Duration: 5000, ServerKey: "s"},
		{MediaType: "track", RatingKey: 3, Duration: 9000, ServerKey: "s"},
	}

	genres, complete, finished, wants := alterEgoStats(plays, lookup)
	if !complete || len(wants) != 0 {
		t.Errorf("complete %v wants %v", complete, wants)
	}
	if len(genres) != 3 || genres[0].Genre != "Comedy" || genres[0].Seconds != 5000 {
		t.Errorf("genres = %+v, want Comedy first", genres)
	}
	if finished.Count != 1 || finished.Titles[0] != "Alpha" {
		t.Errorf("finished = %+v, want Alpha", finished)
	}

	// One episode of two is not finished, and an unknown title is wanted.
	plays = append(plays[:1:1], activityPlay{MediaType: "movie", RatingKey: 99, Duration: 10, ServerKey: "s"})
	_, complete, finished, wants = alterEgoStats(plays, lookup)
	if complete || len(wants) != 1 || wants[0].ratingKey != 99 || finished.Count != 0 {
		t.Errorf("complete %v wants %v finished %+v", complete, wants, finished)
	}
}

func TestNoMetadataIsAFinalAnswer(t *testing.T) {
	_, err := parseTautulliMetadata([]byte(`{"response":{"result":"success","data":{}}}`))
	if !errors.Is(err, errNoMetadata) {
		t.Fatalf("err = %v, want errNoMetadata", err)
	}
}
