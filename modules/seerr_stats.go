package modules

import (
	"log"
	"strings"
	"time"
	"unicode"

	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/utilities"
)

// seerrTitleResolver returns the title and release year of a requested item.
type seerrTitleResolver func(mediaType string, tmdbID int) (title string, year int, err error)

// seerrPlay is one watch of a title, from the downloaded Tautulli days.
type seerrPlay struct {
	date   int64
	userID int
	year   int
}

// SeerrGetStats fetches the Seerr data and computes the user's request
// statistics. It returns nil when Seerr is off, the user has no Seerr account
// or no request in the period, so the section is left out. Errors are logged
// and also yield nil: a Seerr outage must not break the rest of the wrapped page.
func SeerrGetStats(config models.WrapperrConfig, userID int, userEmail string, days []models.WrapperrDay, location *time.Location) *models.SeerrStats {
	seerr := config.SeerrConfig
	if !seerr.SeerrEnabled || seerr.SeerrApiKey == "" {
		return nil
	}

	requests, err := SeerrGetRequestsCached(seerr)
	if err != nil {
		log.Println("Failed to get Seerr requests: " + utilities.SanitizeLogValue(err.Error()))
		return nil
	}

	from := time.Unix(int64(config.WrappedStart), 0)
	to := time.Unix(int64(config.WrappedEnd), 0)
	mine := seerrUserRequests(requests, userID, userEmail, config.PlexAuth, from, to)
	if len(mine) == 0 {
		return nil
	}

	resolver := func(mediaType string, tmdbID int) (string, int, error) {
		return seerrGetTitle(seerr, mediaType, tmdbID)
	}
	return seerrComputeStats(mine, days, userID, resolver, location, time.Now())
}

// seerrUserRequests keeps the requests made by the user inside the period.
// With Plex Auth the match is on the Plex account ID, which is also the
// Tautulli user ID. Without it only an email match is trustworthy, and an
// empty email never matches (it would match every Seerr user without one).
func seerrUserRequests(requests []models.SeerrRequest, userID int, userEmail string, plexAuth bool, from time.Time, to time.Time) []models.SeerrRequest {
	userEmail = strings.ToLower(strings.TrimSpace(userEmail))
	mine := []models.SeerrRequest{}

	for _, request := range requests {
		if plexAuth {
			if userID == 0 || request.RequestedBy.PlexID != userID {
				continue
			}
		} else {
			if userEmail == "" || strings.ToLower(strings.TrimSpace(request.RequestedBy.Email)) != userEmail {
				continue
			}
		}

		created, err := time.Parse(time.RFC3339, request.CreatedAt)
		if err != nil || created.Before(from) || created.After(to) {
			continue
		}
		mine = append(mine, request)
	}

	return mine
}

// seerrNormalizeTitle makes titles from Seerr (TMDB) and Plex comparable.
func seerrNormalizeTitle(title string) string {
	var builder strings.Builder
	for _, r := range strings.ToLower(title) {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			builder.WriteRune(r)
		}
	}
	return builder.String()
}

// seerrIndexPlays groups every play by title. Movies are keyed by their title,
// episodes by the show title, so a requested show matches all its episodes.
// This is a title match: Plex history carries no TMDB ID, and looking one up
// per item would cost a Tautulli call each.
func seerrIndexPlays(days []models.WrapperrDay) map[string][]seerrPlay {
	index := map[string][]seerrPlay{}

	for _, day := range days {
		for _, entry := range day.Data {
			var key string
			switch entry.MediaType {
			case "movie":
				key = "movie|" + seerrNormalizeTitle(entry.Title)
			case "episode":
				key = "tv|" + seerrNormalizeTitle(entry.GrandparentTitle)
			default:
				continue
			}
			index[key] = append(index[key], seerrPlay{date: int64(entry.Date), userID: entry.UserID, year: entry.Year})
		}
	}

	return index
}

func seerrComputeStats(mine []models.SeerrRequest, days []models.WrapperrDay, userID int, resolve seerrTitleResolver, location *time.Location, now time.Time) *models.SeerrStats {
	stats := &models.SeerrStats{Available: true, BusiestHour: -1, BusiestWeekday: -1}
	plays := seerrIndexPlays(days)

	hours := [24]int{}
	weekdays := [7]int{}
	viewers := map[int]bool{}
	fastest, slowest := int64(-1), int64(-1)

	for _, request := range mine {
		created, _ := time.Parse(time.RFC3339, request.CreatedAt)
		createdUnix := created.Unix()
		local := created.In(location)

		stats.Total++
		hours[local.Hour()]++
		weekdays[local.Weekday()]++
		if request.Is4K {
			stats.FourK++
		}

		mediaType := request.Media.MediaType
		if mediaType == "" {
			mediaType = request.Type
		}
		if mediaType == "tv" {
			stats.Shows++
		} else {
			stats.Movies++
		}

		switch request.Status {
		case models.SeerrRequestPending:
			stats.Pending++
		case models.SeerrRequestDeclined:
			stats.Declined++
		default:
			stats.Approved++
		}

		// Everything below needs the title.
		title, year, err := resolve(mediaType, request.Media.TmdbID)
		if err != nil || title == "" {
			continue
		}

		waitedDays := int(now.Sub(created).Hours() / 24)

		if request.Status == models.SeerrRequestPending && waitedDays > stats.LongestPending.Value {
			stats.LongestPending = models.SeerrTitleStat{Title: title, Value: waitedDays}
		}
		if mediaType == "tv" && len(request.Seasons) > stats.SeasonBinger.Value {
			stats.SeasonBinger = models.SeerrTitleStat{Title: title, Value: len(request.Seasons)}
		}

		if request.Status == models.SeerrRequestPending || request.Status == models.SeerrRequestDeclined {
			continue
		}

		var firstPlay int64 = -1
		othersPlays := 0
		for _, play := range plays[mediaType+"|"+seerrNormalizeTitle(title)] {
			// A remake with the same title is a different movie.
			if mediaType == "movie" && year != 0 && play.year != 0 && (play.year-year > 1 || year-play.year > 1) {
				continue
			}
			// Plays from before the request were not caused by it.
			if play.date < createdUnix {
				continue
			}
			if firstPlay == -1 || play.date < firstPlay {
				firstPlay = play.date
			}
			if play.userID != userID {
				othersPlays++
				viewers[play.userID] = true
			}
		}

		stats.OthersPlays += othersPlays
		if othersPlays > stats.TopRequest.Value {
			stats.TopRequest = models.SeerrTitleStat{Title: title, Value: othersPlays}
		}

		if firstPlay == -1 {
			stats.Unwatched++
			if waitedDays >= stats.LongestUnwatched.Value {
				stats.LongestUnwatched = models.SeerrTitleStat{Title: title, Value: waitedDays}
			}
			continue
		}

		delay := firstPlay - createdUnix
		if fastest == -1 || delay < fastest {
			fastest = delay
			stats.FastestWatch = models.SeerrTitleStat{Title: title, Value: int(delay / 3600)}
		}
		if delay > slowest {
			slowest = delay
			stats.SlowestWatch = models.SeerrTitleStat{Title: title, Value: int(delay / 3600)}
		}
	}

	stats.OthersViewers = len(viewers)
	stats.BusiestHour = seerrArgMax(hours[:])
	stats.BusiestWeekday = seerrArgMax(weekdays[:])

	return stats
}

// seerrArgMax returns the first index holding the largest value.
func seerrArgMax(values []int) int {
	best := 0
	for i, value := range values {
		if value > values[best] {
			best = i
		}
	}
	return best
}
