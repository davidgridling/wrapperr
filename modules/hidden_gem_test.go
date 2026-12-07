package modules

import (
	"testing"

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

	gem := findHiddenGem(days, 1)
	if gem.Title != "Solo show" || gem.Plays != 3 {
		t.Errorf("gem = %+v, want Solo show with 3 plays", gem)
	}

	// A server with one viewer has no hidden gems: everything would be one.
	alone := []models.WrapperrDay{{Data: []models.TautulliEntry{movie(1, 11, "Solo movie")}}}
	if gem := findHiddenGem(alone, 1); gem.Title != "" {
		t.Errorf("single viewer gave %+v", gem)
	}
}
