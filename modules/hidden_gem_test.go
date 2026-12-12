package modules

import (
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/models"
)

func TestFindHiddenGem(t *testing.T) {
	movie := func(user, key int, title string) models.TautulliEntry {
		return models.TautulliEntry{UserID: user, RatingKey: key, Title: title, MediaType: "movie", TautulliServerHash: "s"}
	}
	episode := func(user, show int, title string) models.TautulliEntry {
		return models.TautulliEntry{UserID: user, RatingKey: show * 100, GrandparentRatingKey: show, GrandparentTitle: title, MediaType: "episode", TautulliServerHash: "s"}
	}
	days := []models.WrapperrDay{{Data: []models.TautulliEntry{
		movie(1, 10, "Shared"), movie(2, 10, "Shared"),
		movie(1, 11, "Solo movie"),
		episode(1, 20, "Solo show"), episode(1, 20, "Solo show"), episode(1, 20, "Solo show"),
		movie(2, 12, "Other's"),
		{UserID: 1, RatingKey: 30, Title: "Song", MediaType: "track", TautulliServerHash: "s"},
	}}}

	gem := findHiddenGem(days, 1, 0, 1<<62)
	if gem.Title != "Solo show" || gem.Plays != 3 {
		t.Errorf("gem = %+v, want Solo show with 3 plays", gem)
	}

	// A server with one viewer has no hidden gems: everything would be one.
	alone := []models.WrapperrDay{{Data: []models.TautulliEntry{movie(1, 11, "Solo movie")}}}
	if gem := findHiddenGem(alone, 1, 0, 1<<62); gem.Title != "" {
		t.Errorf("single viewer gave %+v", gem)
	}
}

func TestHiddenGemIgnoresPlaysOutsideThePeriod(t *testing.T) {
	days := []models.WrapperrDay{{Data: []models.TautulliEntry{
		{UserID: 1, RatingKey: 10, Title: "Mine", MediaType: "movie", TautulliServerHash: "s", Date: 500},
		// Another user played it, but before the period.
		{UserID: 2, RatingKey: 10, Title: "Mine", MediaType: "movie", TautulliServerHash: "s", Date: 50},
		{UserID: 2, RatingKey: 11, Title: "Other", MediaType: "movie", TautulliServerHash: "s", Date: 500},
	}}}
	if gem := findHiddenGem(days, 1, 100, 1000); gem.Title != "Mine" {
		t.Fatalf("gem = %+v, want Mine", gem)
	}
}

func TestBusiestWeekday(t *testing.T) {
	// 2024-01-01 is a Monday, 2024-01-03 a Wednesday.
	monday := int(time.Date(2024, 1, 1, 12, 0, 0, 0, time.UTC).Unix())
	wednesday := int(time.Date(2024, 1, 3, 12, 0, 0, 0, time.UTC).Unix())
	days := []models.WrapperrDay{{Data: []models.TautulliEntry{
		{MediaType: "movie", Date: monday, Duration: 100},
		{MediaType: "episode", Date: wednesday, Duration: 300},
		{MediaType: "track", Date: monday, Duration: 9999},
	}}}
	if weekday, seconds := busiestWeekday(days, 0, 1<<62, time.UTC); weekday != 2 || seconds != 300 {
		t.Fatalf("got %d, %d; want 2, 300", weekday, seconds)
	}
	if _, seconds := busiestWeekday(days, 0, 1, time.UTC); seconds != 0 {
		t.Fatalf("plays outside the period counted: %d", seconds)
	}
}
