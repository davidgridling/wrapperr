package files

import "github.com/aunefyren/wrapperr/models"

// DeckCardIDs are the cards of the wrapped page in their default order. The
// ids match the cards in web/js/storyCards.js.
var DeckCardIDs = []string{"intro", "time", "movies", "shows", "binge", "music", "clock", "habits", "ego", "requests", "server", "outro"}

// NormalizeDeck makes the deck list every known card exactly once, in the
// order the admin chose: unknown and repeated ids are dropped, and cards that
// are missing (a deck from before a card existed) are added after the card
// that comes before them in DeckCardIDs.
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
			{ID: "time", Enabled: customize.GetUserActivityStats},
			{ID: "movies", Enabled: customize.GetUserMovieStats},
			{ID: "shows", Enabled: customize.GetUserShowStats},
			{ID: "binge", Enabled: customize.GetUserActivityStats && customize.GetUserShowStats},
			{ID: "music", Enabled: customize.GetUserMusicStats},
			{ID: "clock", Enabled: customize.GetUserActivityStats},
			{ID: "habits", Enabled: customize.GetUserActivityStats},
			{ID: "ego", Enabled: customize.GetUserActivityStats},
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
	for index, id := range DeckCardIDs {
		if seen[id] {
			continue
		}
		// After the nearest earlier card that is in the deck, else first.
		position := 0
		for before := index - 1; before >= 0; before-- {
			if at := deckIndex(deck, DeckCardIDs[before]); at >= 0 {
				position = at + 1
				break
			}
		}
		deck = append(deck, models.WrapperrDeckCard{})
		copy(deck[position+1:], deck[position:])
		deck[position] = models.WrapperrDeckCard{ID: id, Enabled: true}
		seen[id] = true
	}
	customize.Deck = deck

	customize.GetUserMovieStats = customize.DeckEnabled("movies")
	customize.GetUserShowStats = customize.DeckEnabled("shows")
	customize.GetUserMusicStats = customize.DeckEnabled("music")
	// The activity numbers feed the time, clock and habits cards.
	customize.GetUserActivityStats = customize.DeckEnabled("time") || customize.DeckEnabled("binge") || customize.DeckEnabled("ego") || customize.DeckEnabled("clock") || customize.DeckEnabled("habits")
}

func deckIndex(deck []models.WrapperrDeckCard, id string) int {
	for index, card := range deck {
		if card.ID == id {
			return index
		}
	}
	return -1
}
