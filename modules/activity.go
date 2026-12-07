package modules

import (
	"sort"
	"strconv"
	"time"

	"github.com/aunefyren/wrapperr/models"
)

// Personalities, named after the key in WrapperrStatisticsReply.User.UserActivity.
const (
	personalityNightOwl       = "night_owl"
	personalityEarlyBird      = "early_bird"
	personalityDaytime        = "daytime"
	personalityPrimeTime      = "prime_time"
	personalityWeekendWarrior = "weekend_warrior"
)

// A user is called a weekend warrior when at least this share of their
// watching falls on a Saturday or Sunday (an even week would be 2/7, 29%), and
// they watched on enough days for that to mean something.
const (
	weekendWarriorShare   = 0.5
	weekendWarriorMinDays = 4
)

// Plays closer together than this (from the end of one to the start of the
// next) belong to the same sitting. A sitting needs at least two plays to be
// worth showing.
const (
	sittingMaxGap   = 30 * 60
	sittingMinPlays = 2
)

// A title is called rewatched when the user played it at least this often.
const rewatchedMinPlays = 2

// activityPlay is the part of a play the activity stats need.
type activityPlay struct {
	Date      int    // Unix time the play started
	Duration  int    // seconds watched
	Title     string // what to call the play, e.g. "Show - Episode"
	MediaType string // movie, episode or track
	RatingKey int    // identifies the title; 0 when unknown
	Show      string // the show an episode belongs to; empty for other media
	ShowKey   int    // rating key of that show
	ServerKey string // hash of the Tautulli server the play came from
}

// calculateActivityStats works out when and how often a user watched: their
// watching personality, busiest day, favourite weekday, longest streak, the
// month-by-month totals, longest sitting, first and last play and most
// rewatched title.
//
// Days, hours and weekdays are read in the given location (the configured
// time zone), so a play at 23:30 local time counts for that evening even when
// it is the next day in UTC. The months run from the month of start to the
// month of end, so quiet months show up as zero.
func calculateActivityStats(plays []activityPlay, start, end time.Time, location *time.Location) models.WrapperrActivityStats {
	stats := models.WrapperrActivityStats{
		HourDuration:      make([]int, 24),
		MovieHourDuration: make([]int, 24),
		ShowHourDuration:  make([]int, 24),
		WeekdayDuration:   make([]int, 7),
	}

	type dayTotal struct {
		duration int
		plays    int
	}
	days := map[int]*dayTotal{} // keyed by days since 1970-01-01, local calendar
	months := map[string]*models.WrapperrActivityMonth{}
	weekendDuration := 0
	counted := make([]activityPlay, 0, len(plays))

	for _, play := range plays {
		// Zero-length plays (a stream that never started) say nothing about
		// when the user watched.
		if play.Duration <= 0 {
			continue
		}
		counted = append(counted, play)

		started := time.Unix(int64(play.Date), 0).In(location)
		year, month, day := started.Date()
		dayKey := civilDayNumber(year, month, day)

		total := days[dayKey]
		if total == nil {
			total = &dayTotal{}
			days[dayKey] = total
		}
		total.duration += play.Duration
		total.plays++

		monthKey := started.Format("2006-01")
		monthTotal := months[monthKey]
		if monthTotal == nil {
			monthTotal = &models.WrapperrActivityMonth{Month: monthKey}
			months[monthKey] = monthTotal
		}
		monthTotal.Duration += play.Duration
		monthTotal.Plays++

		stats.HourDuration[started.Hour()] += play.Duration
		switch play.MediaType {
		case "movie":
			stats.MovieDuration += play.Duration
			stats.MovieHourDuration[started.Hour()] += play.Duration
		case "episode":
			stats.ShowDuration += play.Duration
			stats.ShowHourDuration[started.Hour()] += play.Duration
		case "track":
			stats.MusicDuration += play.Duration
		}
		stats.WeekdayDuration[mondayFirst(started.Weekday())] += play.Duration
		if started.Weekday() == time.Saturday || started.Weekday() == time.Sunday {
			weekendDuration += play.Duration
		}

		stats.TotalPlays++
		stats.TotalDuration += play.Duration
	}

	stats.ActiveDays = len(days)
	if stats.TotalPlays == 0 {
		return stats
	}

	// In play order, ties by title so the result does not depend on the
	// order of the input.
	sort.SliceStable(counted, func(i, j int) bool {
		if counted[i].Date != counted[j].Date {
			return counted[i].Date < counted[j].Date
		}
		return counted[i].Title < counted[j].Title
	})
	stats.FirstPlay = activityPlayReply(counted[0], location)
	stats.LastPlay = activityPlayReply(counted[len(counted)-1], location)
	stats.LongestSitting = longestSitting(counted, location)
	stats.MostRewatched = mostRewatched(counted)
	stats.TopBinge, stats.ComfortShow, stats.LongestPause = showHabits(counted, location)

	stats.WeekendShare = float64(weekendDuration) / float64(stats.TotalDuration)

	// Peak hour, and the favourite weekday. The earliest wins a tie, so the
	// result does not depend on map order.
	stats.PeakHour = indexOfMax(stats.HourDuration)
	stats.FavouriteWeekday = indexOfMax(stats.WeekdayDuration)
	stats.Personality = watchingPersonality(stats)

	// Busiest day and longest streak, walking the days in order.
	dayKeys := make([]int, 0, len(days))
	for key := range days {
		dayKeys = append(dayKeys, key)
	}
	sort.Ints(dayKeys)

	busiestKey := dayKeys[0]
	streakStart, streakLength := dayKeys[0], 1
	runStart, runLength := dayKeys[0], 1
	for i, key := range dayKeys {
		if days[key].duration > days[busiestKey].duration {
			busiestKey = key
		}
		if i == 0 {
			continue
		}
		if key == dayKeys[i-1]+1 {
			runLength++
		} else {
			runStart, runLength = key, 1
		}
		if runLength > streakLength {
			streakStart, streakLength = runStart, runLength
		}
	}

	stats.BusiestDay = models.WrapperrActivityDay{
		Date:     civilDayString(busiestKey),
		Duration: days[busiestKey].duration,
		Plays:    days[busiestKey].plays,
	}
	stats.LongestStreak = models.WrapperrActivityStreak{
		Days:  streakLength,
		Start: civilDayString(streakStart),
		End:   civilDayString(streakStart + streakLength - 1),
	}

	// Every month of the period, oldest first. A play outside the period
	// (the caller filters, so this only guards a wrong range) still gets its
	// own month rather than being dropped.
	first := time.Date(start.In(location).Year(), start.In(location).Month(), 1, 0, 0, 0, 0, location)
	last := time.Date(end.In(location).Year(), end.In(location).Month(), 1, 0, 0, 0, 0, location)
	for cursor := first; !cursor.After(last); cursor = cursor.AddDate(0, 1, 0) {
		key := cursor.Format("2006-01")
		if total, found := months[key]; found {
			stats.Months = append(stats.Months, *total)
			delete(months, key)
		} else {
			stats.Months = append(stats.Months, models.WrapperrActivityMonth{Month: key})
		}
	}
	for _, total := range months {
		stats.Months = append(stats.Months, *total)
	}
	sort.Slice(stats.Months, func(i, j int) bool { return stats.Months[i].Month < stats.Months[j].Month })

	busiest := stats.Months[0]
	for _, month := range stats.Months {
		if month.Duration > busiest.Duration {
			busiest = month
		}
	}
	stats.BusiestMonth = busiest.Month

	return stats
}

// activityTitle is the name shown for a play: Tautulli's full title (for an
// episode that is "Show - Episode"), or the plain title without one.
func activityTitle(entry models.TautulliEntry) string {
	if entry.FullTitle != "" {
		return entry.FullTitle
	}
	return entry.Title
}

func activityPlayReply(play activityPlay, location *time.Location) models.WrapperrActivityPlay {
	return models.WrapperrActivityPlay{
		Title: play.Title,
		Date:  time.Unix(int64(play.Date), 0).In(location).Format("2006-01-02"),
	}
}

// longestSitting finds the run of plays with the most watching in it, where
// each play starts within sittingMaxGap of the end of the one before. The
// plays must be in play order. It is empty when no run has enough plays.
func longestSitting(plays []activityPlay, location *time.Location) models.WrapperrActivitySitting {
	best := models.WrapperrActivitySitting{}

	duration, count, runStart, runEnd := 0, 0, 0, 0
	finish := func() {
		if count >= sittingMinPlays && duration > best.Duration {
			best = models.WrapperrActivitySitting{
				Duration: duration,
				Plays:    count,
				Date:     time.Unix(int64(runStart), 0).In(location).Format("2006-01-02"),
			}
		}
	}

	for _, play := range plays {
		if count > 0 && play.Date-runEnd > sittingMaxGap {
			finish()
			duration, count = 0, 0
		}
		if count == 0 {
			runStart, runEnd = play.Date, play.Date
		}
		duration += play.Duration
		count++
		// A play can end before an earlier, longer one does.
		if end := play.Date + play.Duration; end > runEnd {
			runEnd = end
		}
	}
	finish()

	return best
}

// mostRewatched finds the movie or episode the user played the most times.
// Music is left out: playing a song again is not rewatching. The title that
// reached the count first wins a tie.
func mostRewatched(plays []activityPlay) models.WrapperrActivityRewatch {
	type counter struct {
		title string
		plays int
	}
	var order []*counter
	byKey := map[string]*counter{}

	for _, play := range plays {
		if play.MediaType == "track" {
			continue
		}
		key := play.MediaType + ":" + strconv.Itoa(play.RatingKey)
		if play.RatingKey == 0 {
			key = play.MediaType + ":" + play.Title
		}
		entry := byKey[key]
		if entry == nil {
			entry = &counter{title: play.Title}
			byKey[key] = entry
			order = append(order, entry)
		}
		entry.plays++
	}

	best := models.WrapperrActivityRewatch{}
	for _, entry := range order {
		if entry.plays >= rewatchedMinPlays && entry.plays > best.Plays {
			best = models.WrapperrActivityRewatch{Title: entry.title, Plays: entry.plays}
		}
	}
	return best
}

// watchingPersonality picks the label for when the user watches. Heavy
// weekend watching wins; otherwise it is the part of the day with the most
// watching.
func watchingPersonality(stats models.WrapperrActivityStats) string {
	if stats.WeekendShare >= weekendWarriorShare && stats.ActiveDays >= weekendWarriorMinDays {
		return personalityWeekendWarrior
	}

	// Night wraps around midnight, so it is the 22-24 and 00-04 hours.
	night, early, daytime, primeTime := 0, 0, 0, 0
	for hour, seconds := range stats.HourDuration {
		switch {
		case hour >= 22 || hour < 4:
			night += seconds
		case hour < 10:
			early += seconds
		case hour < 17:
			daytime += seconds
		default:
			primeTime += seconds
		}
	}

	// Prime time comes first in a tie, as the most common answer.
	best, personality := primeTime, personalityPrimeTime
	if night > best {
		best, personality = night, personalityNightOwl
	}
	if early > best {
		best, personality = early, personalityEarlyBird
	}
	if daytime > best {
		personality = personalityDaytime
	}
	return personality
}

// mondayFirst maps Go's weekdays (Sunday is 0) to 0-6 starting on Monday.
func mondayFirst(day time.Weekday) int {
	return (int(day) + 6) % 7
}

// indexOfMax returns the first index of the largest value.
func indexOfMax(values []int) int {
	best := 0
	for i, value := range values {
		if value > values[best] {
			best = i
		}
	}
	return best
}

// civilDayNumber counts calendar days since 1970-01-01. Going through UTC
// midnights keeps neighbouring days exactly one apart, also across a
// daylight saving change (a local day can be 23 or 25 hours long).
func civilDayNumber(year int, month time.Month, day int) int {
	return int(time.Date(year, month, day, 0, 0, 0, 0, time.UTC).Unix() / 86400)
}

func civilDayString(number int) string {
	return time.Unix(int64(number)*86400, 0).UTC().Format("2006-01-02")
}

// activityMediaEnabled tells whether plays of this kind of media are part of
// the wrapped page, so the activity section does not show watching that the
// rest of the page leaves out.
func activityMediaEnabled(customize models.WrapperrCustomize, mediaType string) bool {
	switch mediaType {
	case "movie":
		return customize.GetUserMovieStats
	case "episode":
		return customize.GetUserShowStats
	case "track":
		return customize.GetUserMusicStats
	}
	return false
}

// showHabits looks at the episodes only: the most episodes of one show in a
// calendar day (the earliest day wins a tie), the show watched on the most
// different days, and the longest gap between two days of one show. Ties go
// to the show that was played first, so the result does not depend on map
// order. The plays must be in play order.
func showHabits(plays []activityPlay, location *time.Location) (models.WrapperrActivityBinge, models.WrapperrActivityShow, models.WrapperrActivityPause) {
	type showDays struct {
		title    string
		perDay   map[int]int
		dayOrder []int
	}
	var order []*showDays
	byShow := map[string]*showDays{}

	for _, play := range plays {
		if play.MediaType != "episode" || play.Show == "" {
			continue
		}
		started := time.Unix(int64(play.Date), 0).In(location)
		year, month, day := started.Date()
		key := civilDayNumber(year, month, day)

		show := byShow[play.Show]
		if show == nil {
			show = &showDays{title: play.Show, perDay: map[int]int{}}
			byShow[play.Show] = show
			order = append(order, show)
		}
		if show.perDay[key] == 0 {
			show.dayOrder = append(show.dayOrder, key)
		}
		show.perDay[key]++
	}

	binge := models.WrapperrActivityBinge{}
	comfort := models.WrapperrActivityShow{}
	pause := models.WrapperrActivityPause{}
	for _, show := range order {
		if len(show.dayOrder) > comfort.Days {
			comfort = models.WrapperrActivityShow{Title: show.title, Days: len(show.dayOrder)}
		}
		for index, day := range show.dayOrder {
			if show.perDay[day] > binge.Episodes {
				binge = models.WrapperrActivityBinge{Title: show.title, Date: civilDayString(day), Episodes: show.perDay[day]}
			}
			if index > 0 {
				if gap := day - show.dayOrder[index-1]; gap > pause.Days {
					pause = models.WrapperrActivityPause{Title: show.title, Days: gap, From: civilDayString(show.dayOrder[index-1]), To: civilDayString(day)}
				}
			}
		}
	}

	// One episode a day is not a binge, and one day is not a comfort show.
	if binge.Episodes < 2 {
		binge = models.WrapperrActivityBinge{}
	}
	if comfort.Days < 2 {
		comfort = models.WrapperrActivityShow{}
	}
	return binge, comfort, pause
}
