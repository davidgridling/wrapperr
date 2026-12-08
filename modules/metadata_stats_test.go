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

func TestAlterEgoAbandonedShows(t *testing.T) {
	lookup := func(serverKey string, ratingKey int) (files.TitleMetadata, bool) {
		return files.TitleMetadata{Genres: []string{"Drama"}, Episodes: 20}, true
	}
	day := 24 * 3600
	plays := []activityPlay{
		// Two of 20 episodes, long before the last play of the period.
		{MediaType: "episode", RatingKey: 1, ShowKey: 9, Show: "Left", ServerKey: "s", Duration: 100, Date: 1000},
		{MediaType: "episode", RatingKey: 2, ShowKey: 9, Show: "Left", ServerKey: "s", Duration: 100, Date: 1000 + day},
		// A show still being watched pushes the "now" forward.
		{MediaType: "episode", RatingKey: 11, ShowKey: 8, Show: "Current", ServerKey: "s", Duration: 100, Date: 1000 + 60*day},
	}
	_, _, finished, _ := alterEgoStats(plays, lookup)
	// "Current" has one of 20 episodes but is the latest play, so only Left counts.
	if finished.Abandoned != 1 || finished.AbandonedTitles[0] != "Left" {
		t.Fatalf("abandoned = %d %v, want only Left", finished.Abandoned, finished.AbandonedTitles)
	}
}
