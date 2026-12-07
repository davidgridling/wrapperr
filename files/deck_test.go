package files

import (
	"strings"
	"testing"

	"github.com/aunefyren/wrapperr/models"
)

func deckIDs(deck []models.WrapperrDeckCard) string {
	ids := []string{}
	for _, card := range deck {
		ids = append(ids, card.ID)
	}
	return strings.Join(ids, ",")
}

func deckCard(deck []models.WrapperrDeckCard, id string) models.WrapperrDeckCard {
	for _, card := range deck {
		if card.ID == id {
			return card
		}
	}
	return models.WrapperrDeckCard{}
}

func TestNormalizeDeckFromOldSwitches(t *testing.T) {
	customize := models.WrapperrCustomize{}
	customize.GetUserMovieStats = true
	customize.GetUserShowStats = false
	customize.GetUserMusicStats = true
	customize.GetUserActivityStats = false
	customize.GetYearStatsShows = true

	NormalizeDeck(&customize)

	if got := deckIDs(customize.Deck); got != "intro,time,movies,shows,binge,music,clock,habits,ego,requests,server,outro" {
		t.Fatalf("deck = %s, want the default order", got)
	}
	for id, want := range map[string]bool{"intro": true, "time": false, "movies": true, "shows": false, "binge": false, "music": true, "clock": false, "habits": false, "ego": false, "requests": true, "server": true, "outro": true} {
		if got := deckCard(customize.Deck, id).Enabled; got != want {
			t.Errorf("card %s enabled = %v, want %v", id, got, want)
		}
	}
}

func TestNormalizeDeckAllYearSwitchesOffHidesServerCard(t *testing.T) {
	customize := models.WrapperrCustomize{}
	NormalizeDeck(&customize)
	if deckCard(customize.Deck, "server").Enabled {
		t.Error("with every server-wide switch off the server card should be off")
	}
}

func TestNormalizeDeckKeepsOrderAndRepairs(t *testing.T) {
	customize := models.WrapperrCustomize{Deck: []models.WrapperrDeckCard{
		{ID: "outro", Enabled: true},
		{ID: "bogus", Enabled: true},
		{ID: "movies", Enabled: false},
		{ID: "outro", Enabled: false},
		{ID: "intro", Enabled: true},
	}}
	// Switches that disagree with the deck lose to it.
	customize.GetUserMovieStats = true
	customize.GetUserShowStats = false

	NormalizeDeck(&customize)

	if got := deckIDs(customize.Deck); got != "outro,movies,shows,binge,music,clock,habits,ego,requests,server,intro,time" {
		t.Fatalf("deck = %s, want the chosen order, unknown and repeated ids dropped, missing ones placed after the card before them", got)
	}
	if !deckCard(customize.Deck, "outro").Enabled {
		t.Error("the first entry of a repeated id should win")
	}
	if customize.GetUserMovieStats {
		t.Error("the movie switch should follow the deck (off)")
	}
	if !customize.GetUserShowStats {
		t.Error("a card added because it was missing is on, and the show switch follows it")
	}
}

func TestNormalizeDeckIsStable(t *testing.T) {
	customize := models.WrapperrCustomize{}
	customize.GetUserMovieStats = true
	NormalizeDeck(&customize)
	first := deckIDs(customize.Deck)
	enabled := deckCard(customize.Deck, "movies").Enabled
	NormalizeDeck(&customize)
	if deckIDs(customize.Deck) != first || deckCard(customize.Deck, "movies").Enabled != enabled {
		t.Error("normalizing twice changed the deck")
	}
}

func TestServerStatsFollowTheDeck(t *testing.T) {
	customize := models.WrapperrCustomize{}
	customize.GetYearStatsMovies = true
	customize.Deck = []models.WrapperrDeckCard{{ID: "server", Enabled: false}}
	if customize.YearStatsMovies() {
		t.Error("server-wide movie stats should be off when the server card is off")
	}
	customize.Deck[0].Enabled = true
	if !customize.YearStatsMovies() {
		t.Error("server-wide movie stats should be on when the card and the switch are on")
	}
	if (models.WrapperrCustomize{GetYearStatsMovies: true}).YearStatsMovies() != true {
		t.Error("a config without a deck keeps the old behaviour")
	}
}
