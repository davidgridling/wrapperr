package modules

import (
	"testing"

	"github.com/aunefyren/wrapperr/files"
)

func TestAlterEgoShareIsOfWatchTimeAndSurvivesZeroDuration(t *testing.T) {
	lookup := func(serverKey string, ratingKey int) (files.TitleMetadata, bool) {
		return files.TitleMetadata{Genres: []string{"Drama", "Crime"}}, true
	}
	// One 10 h show with two genres: each genre is 100% of the watch time.
	genres, _, _, _ := alterEgoStats([]activityPlay{{MediaType: "episode", RatingKey: 1, ShowKey: 9, ServerKey: "s", Duration: 36000}}, lookup)
	if len(genres) != 2 || genres[0].Share != 1 {
		t.Fatalf("genres = %+v, want two at share 1", genres)
	}
	// A title with no watch time gives no genre and no NaN.
	genres, _, _, _ = alterEgoStats([]activityPlay{{MediaType: "movie", RatingKey: 2, ServerKey: "s", Duration: 0}}, lookup)
	if len(genres) != 0 {
		t.Fatalf("genres = %+v, want none", genres)
	}
}
