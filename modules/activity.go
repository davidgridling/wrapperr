package modules

import (
	"sort"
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

// activityPlay is the part of a play the activity stats need.
type activityPlay struct {
	Date     int // Unix time the play started
	Duration int // seconds watched
}

// calculateActivityStats works out when and how often a user watched: their
// watching personality, busiest day, favourite weekday, longest streak and
// the month-by-month totals.
//
// Days, hours and weekdays are read in the given location (the configured
// time zone), so a play at 23:30 local time counts for that evening even when
// it is the next day in UTC. The months run from the month of start to the
// month of end, so quiet months show up as zero.
func calculateActivityStats(plays []activityPlay, start, end time.Time, location *time.Location) models.WrapperrActivityStats {
	stats := models.WrapperrActivityStats{
		HourDuration:    make([]int, 24),
		WeekdayDuration: make([]int, 7),
	}

	type dayTotal struct {
		duration int
		plays    int
	}
	days := map[int]*dayTotal{} // keyed by days since 1970-01-01, local calendar
	months := map[string]*models.WrapperrActivityMonth{}
	weekendDuration := 0

	for _, play := range plays {
		// Zero-length plays (a stream that never started) say nothing about
		// when the user watched.
		if play.Duration <= 0 {
			continue
		}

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
