package files

import "github.com/aunefyren/wrapperr/models"

// DeckCardIDs are the cards of the wrapped page in their default order. The
// ids match the cards in web/js/storyCards.js.
var DeckCardIDs = []string{"intro", "movies", "shows", "music", "habits", "requests", "server", "outro"}

// NormalizeDeck makes the deck list every known card exactly once, in the
// order the admin chose: unknown and repeated ids are dropped, and cards that
// are missing (a deck from before a card existed) are added at the end.
//
// A config without a deck gets one built from the older per-section switches,
// so it looks the same as before. After that the deck is the source of truth
// for the sections that have a switch of their own (movies, shows, music,
// habits): the switches are set from it, because the statistics code and the
// public functions reply still read them.
func NormalizeDeck(customize *models.WrapperrCustomize) {
	if len(customize.Deck) == 0 {
		customize.Deck = []models.WrapperrDeckCard{
			{ID: "intro", Enabled: true},
			{ID: "movies", Enabled: customize.GetUserMovieStats},
			{ID: "shows", Enabled: customize.GetUserShowStats},
			{ID: "music", Enabled: customize.GetUserMusicStats},
			{ID: "habits", Enabled: customize.GetUserActivityStats},
			{ID: "requests", Enabled: true},
			{ID: "server", Enabled: customize.GetYearStatsMovies || customize.GetYearStatsShows || customize.GetYearStatsMusic},
			{ID: "outro", Enabled: true},
		}
	}

	known := map[string]bool{}
	for _, id := range DeckCardIDs {
		known[id] = true
	}
	seen := map[string]bool{}
	deck := make([]models.WrapperrDeckCard, 0, len(DeckCardIDs))
	for _, card := range customize.Deck {
		if !known[card.ID] || seen[card.ID] {
			continue
		}
		seen[card.ID] = true
		deck = append(deck, card)
	}
	for _, id := range DeckCardIDs {
		if !seen[id] {
			deck = append(deck, models.WrapperrDeckCard{ID: id, Enabled: true})
		}
	}
	customize.Deck = deck

	customize.GetUserMovieStats = customize.DeckEnabled("movies")
	customize.GetUserShowStats = customize.DeckEnabled("shows")
	customize.GetUserMusicStats = customize.DeckEnabled("music")
	customize.GetUserActivityStats = customize.DeckEnabled("habits")
}
