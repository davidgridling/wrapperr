package modules

import (
	"sort"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
)

const topGenreCount = 5

type metadataLookup func(serverKey string, ratingKey int) (files.TitleMetadata, bool)

// alterEgoStats works out the user's top genres (by time watched, a title
// counting for each of its genres) and the shows they watched every episode
// of, from the cached metadata. Titles missing from the cache are returned as
// wants, and the genres are then marked incomplete.
//
// Movies count by their own rating key and episodes by their show's.
func alterEgoStats(plays []activityPlay, lookup metadataLookup) (genres []models.WrapperrActivityGenre, complete bool, finished models.WrapperrActivityFinished, wants []metadataWant) {
	type title struct {
		serverKey string
		ratingKey int
		seconds   int
		movie     bool
		name      string
		episodes  map[int]bool
		lastSeen  int
	}
	var order []*title
	latest := 0
	byKey := map[string]*title{}

	for _, play := range plays {
		ratingKey := play.RatingKey
		movie := play.MediaType == "movie"
		if play.MediaType == "episode" {
			ratingKey = play.ShowKey
		} else if !movie {
			continue
		}
		if ratingKey == 0 || play.ServerKey == "" {
			continue
		}

		key := files.MetadataKey(play.ServerKey, ratingKey)
		entry := byKey[key]
		if entry == nil {
			entry = &title{serverKey: play.ServerKey, ratingKey: ratingKey, movie: movie, name: play.Show, episodes: map[int]bool{}}
			byKey[key] = entry
			order = append(order, entry)
		}
		entry.seconds += play.Duration
		if play.Date > entry.lastSeen {
			entry.lastSeen = play.Date
		}
		if play.Date > latest {
			latest = play.Date
		}
		if !movie && play.RatingKey != 0 {
			entry.episodes[play.RatingKey] = true
		}
	}

	seconds := map[string]int{}
	total := 0
	complete = true
	for _, entry := range order {
		meta, ok := lookup(entry.serverKey, entry.ratingKey)
		if !ok {
			complete = false
			wants = append(wants, metadataWant{serverKey: entry.serverKey, ratingKey: entry.ratingKey})
			continue
		}
		// A title counts once in the total and in each of its genres, so a share
		// is the part of the watch time spent on titles of that genre.
		total += entry.seconds
		for _, genre := range meta.Genres {
			seconds[genre] += entry.seconds
		}
		if !entry.movie && meta.Episodes > 0 && len(entry.episodes) >= meta.Episodes {
			finished.Count++
			if len(finished.Titles) < 3 {
				finished.Titles = append(finished.Titles, entry.name)
			}
		}
	}

	// Abandoned: a show with a known length, under a fifth of it watched and
	// untouched for the last 30 days of what the user played.
	for _, entry := range order {
		if entry.movie || latest-entry.lastSeen < 30*24*3600 {
			continue
		}
		meta, ok := lookup(entry.serverKey, entry.ratingKey)
		if !ok || meta.Episodes < 5 || len(entry.episodes) == 0 || len(entry.episodes)*5 >= meta.Episodes {
			continue
		}
		finished.Abandoned++
		if len(finished.AbandonedTitles) < 3 {
			finished.AbandonedTitles = append(finished.AbandonedTitles, entry.name)
		}
	}

	for genre, value := range seconds {
		if value <= 0 || total <= 0 {
			continue
		}
		genres = append(genres, models.WrapperrActivityGenre{Genre: genre, Seconds: value, Share: float64(value) / float64(total)})
	}
	// Biggest first; equal times by name so the order is stable.
	sort.Slice(genres, func(i, j int) bool {
		if genres[i].Seconds != genres[j].Seconds {
			return genres[i].Seconds > genres[j].Seconds
		}
		return genres[i].Genre < genres[j].Genre
	})
	if len(genres) > topGenreCount {
		genres = genres[:topGenreCount]
	}
	return genres, complete, finished, wants
}
