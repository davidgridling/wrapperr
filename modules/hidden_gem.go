package modules

import (
	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
)

// findHiddenGem returns the title the user played most that nobody else on the
// server played: a movie, or a show (all its episodes together). It is empty
// when the server has only one viewer or the user has no such title. Music is
// left out. Only plays from `from` to `to` (Unix seconds, the wrapped period) count. Ties go to the title seen first, so the result is stable.
func findHiddenGem(days []models.WrapperrDay, userID int, from, to int64) models.WrapperrHiddenGem {
	type titleUse struct {
		name   string
		viewer int // plays by the user
		others bool
	}
	var order []*titleUse
	byKey := map[string]*titleUse{}
	viewers := map[int]bool{}

	for _, day := range days {
		for _, entry := range day.Data {
			if int64(entry.Date) < from || int64(entry.Date) > to {
				continue
			}
			name, ratingKey := entry.Title, entry.RatingKey
			switch entry.MediaType {
			case "movie":
			case "episode":
				name, ratingKey = entry.GrandparentTitle, entry.GrandparentRatingKey
			default:
				continue
			}
			if ratingKey == 0 || name == "" {
				continue
			}
			viewers[entry.UserID] = true

			key := files.MetadataKey(entry.TautulliServerHash, ratingKey)
			use := byKey[key]
			if use == nil {
				use = &titleUse{name: name}
				byKey[key] = use
				order = append(order, use)
			}
			if entry.UserID == userID {
				use.viewer++
			} else {
				use.others = true
			}
		}
	}

	gem := models.WrapperrHiddenGem{}
	if len(viewers) < 2 {
		return gem
	}
	for _, use := range order {
		if !use.others && use.viewer > gem.Plays {
			gem = models.WrapperrHiddenGem{Title: use.name, Plays: use.viewer}
		}
	}
	return gem
}
