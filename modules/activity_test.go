package modules

import (
	"testing"
	"time"
)

func testPlay(t *testing.T, location *time.Location, localTime string, minutes int) activityPlay {
	t.Helper()
	started, err := time.ParseInLocation("2006-01-02 15:04", localTime, location)
	if err != nil {
		t.Fatal(err)
	}
	return activityPlay{Date: int(started.Unix()), Duration: minutes * 60}
}

func testLocation(t *testing.T, name string) *time.Location {
	t.Helper()
	location, err := time.LoadLocation(name)
	if err != nil {
		t.Skipf("time zone %s unavailable: %v", name, err)
	}
	return location
}

func yearOf(location *time.Location, year int) (time.Time, time.Time) {
	return time.Date(year, 1, 1, 0, 0, 0, 0, location), time.Date(year, 12, 31, 23, 59, 59, 0, location)
}

func TestActivityStatsNoPlays(t *testing.T) {
	start, end := yearOf(time.UTC, 2026)
	stats := calculateActivityStats(nil, start, end, time.UTC)
	if stats.TotalPlays != 0 || stats.ActiveDays != 0 || stats.Personality != "" || len(stats.Months) != 0 {
		t.Errorf("no plays should give empty stats, got %+v", stats)
	}

	// A zero-length play is not a play.
	stats = calculateActivityStats([]activityPlay{{Date: 1767225600, Duration: 0}}, start, end, time.UTC)
	if stats.TotalPlays != 0 {
		t.Errorf("zero-length play counted: %+v", stats)
	}
}

// Hours, weekdays and days are read in the configured time zone: 23:30 on a
// Friday in Oslo is Friday, hour 23, even though it is 22:30 UTC (also Friday)
// and 00:30 on Saturday in Tokyo.
func TestActivityStatsUsesTimeZone(t *testing.T) {
	oslo := testLocation(t, "Europe/Oslo")
	tokyo := testLocation(t, "Asia/Tokyo")
	plays := []activityPlay{testPlay(t, oslo, "2026-06-05 23:30", 60)} // a Friday
	start, end := yearOf(oslo, 2026)

	inOslo := calculateActivityStats(plays, start, end, oslo)
	if inOslo.PeakHour != 23 || inOslo.FavouriteWeekday != 4 || inOslo.BusiestDay.Date != "2026-06-05" {
		t.Errorf("Oslo: hour %d weekday %d day %s, want 23, 4 (Friday), 2026-06-05", inOslo.PeakHour, inOslo.FavouriteWeekday, inOslo.BusiestDay.Date)
	}

	inTokyo := calculateActivityStats(plays, start, end, tokyo)
	if inTokyo.PeakHour != 6 || inTokyo.FavouriteWeekday != 5 || inTokyo.BusiestDay.Date != "2026-06-06" {
		t.Errorf("Tokyo: hour %d weekday %d day %s, want 6, 5 (Saturday), 2026-06-06", inTokyo.PeakHour, inTokyo.FavouriteWeekday, inTokyo.BusiestDay.Date)
	}
}

func TestActivityStatsPersonality(t *testing.T) {
	location := testLocation(t, "Europe/Oslo")
	start, end := yearOf(location, 2026)

	// Mondays to Fridays 2026-01-05..09, so no weekend watching.
	cases := []struct {
		name string
		hour string
		want string
	}{
		{"night before midnight", "23:00", personalityNightOwl},
		{"night after midnight", "01:30", personalityNightOwl},
		{"early", "06:15", personalityEarlyBird},
		{"daytime", "13:00", personalityDaytime},
		{"prime time", "20:00", personalityPrimeTime},
	}
	for _, c := range cases {
		var plays []activityPlay
		for _, day := range []string{"05", "06", "07", "08", "09"} {
			plays = append(plays, testPlay(t, location, "2026-01-"+day+" "+c.hour, 90))
		}
		if got := calculateActivityStats(plays, start, end, location).Personality; got != c.want {
			t.Errorf("%s: personality %q, want %q", c.name, got, c.want)
		}
	}
}

func TestActivityStatsWeekendWarrior(t *testing.T) {
	location := testLocation(t, "Europe/Oslo")
	start, end := yearOf(location, 2026)

	// Four weekend days of watching against one short weekday evening.
	plays := []activityPlay{
		testPlay(t, location, "2026-01-03 14:00", 180), // Saturday
		testPlay(t, location, "2026-01-04 14:00", 180), // Sunday
		testPlay(t, location, "2026-01-10 14:00", 180),
		testPlay(t, location, "2026-01-11 14:00", 180),
		testPlay(t, location, "2026-01-07 20:00", 30),
	}
	stats := calculateActivityStats(plays, start, end, location)
	if stats.Personality != personalityWeekendWarrior {
		t.Errorf("personality %q, want weekend_warrior (share %.2f)", stats.Personality, stats.WeekendShare)
	}

	// The same weekend share on only two days is too little to say anything.
	few := calculateActivityStats(plays[:2], start, end, location)
	if few.Personality == personalityWeekendWarrior {
		t.Errorf("two active days must not make a weekend warrior")
	}
}

func TestActivityStatsStreakAndBusiestDay(t *testing.T) {
	location := testLocation(t, "Europe/Oslo")
	start, end := yearOf(location, 2026)

	// 28-30 March 2026 are three days in a row across the daylight saving
	// change on the 29th (that day is only 23 hours long). The 3rd of April
	// is on its own, the 1st and 2nd of April make a run of two.
	plays := []activityPlay{
		testPlay(t, location, "2026-03-28 12:00", 60),
		testPlay(t, location, "2026-03-29 12:00", 60),
		testPlay(t, location, "2026-03-30 12:00", 60),
		testPlay(t, location, "2026-04-01 22:00", 60),
		testPlay(t, location, "2026-04-02 22:00", 60),
		testPlay(t, location, "2026-04-10 09:00", 60),
		testPlay(t, location, "2026-04-10 21:00", 240), // makes the 10th the busiest day
	}
	stats := calculateActivityStats(plays, start, end, location)

	if stats.LongestStreak.Days != 3 || stats.LongestStreak.Start != "2026-03-28" || stats.LongestStreak.End != "2026-03-30" {
		t.Errorf("streak %+v, want 3 days 2026-03-28 to 2026-03-30", stats.LongestStreak)
	}
	if stats.ActiveDays != 6 {
		t.Errorf("active days %d, want 6", stats.ActiveDays)
	}
	if stats.BusiestDay.Date != "2026-04-10" || stats.BusiestDay.Plays != 2 || stats.BusiestDay.Duration != 300*60 {
		t.Errorf("busiest day %+v, want 2026-04-10 with 2 plays and 300 minutes", stats.BusiestDay)
	}
}

func TestActivityStatsSingleDayStreak(t *testing.T) {
	location := time.UTC
	start, end := yearOf(location, 2026)
	plays := []activityPlay{
		testPlay(t, location, "2026-02-01 20:00", 60),
		testPlay(t, location, "2026-02-03 20:00", 60),
	}
	stats := calculateActivityStats(plays, start, end, location)
	if stats.LongestStreak.Days != 1 || stats.LongestStreak.Start != "2026-02-01" {
		t.Errorf("streak %+v, want 1 day starting on the first", stats.LongestStreak)
	}
}

func TestActivityStatsMonths(t *testing.T) {
	location := time.UTC
	start, end := yearOf(location, 2026)
	plays := []activityPlay{
		testPlay(t, location, "2026-02-10 20:00", 60),
		testPlay(t, location, "2026-02-11 20:00", 60),
		testPlay(t, location, "2026-11-05 20:00", 60),
	}
	stats := calculateActivityStats(plays, start, end, location)

	if len(stats.Months) != 12 || stats.Months[0].Month != "2026-01" || stats.Months[11].Month != "2026-12" {
		t.Fatalf("want twelve months from 2026-01 to 2026-12, got %+v", stats.Months)
	}
	if stats.Months[0].Duration != 0 || stats.Months[1].Plays != 2 || stats.Months[10].Plays != 1 {
		t.Errorf("month totals wrong: %+v", stats.Months)
	}
	if stats.BusiestMonth != "2026-02" {
		t.Errorf("busiest month %q, want 2026-02", stats.BusiestMonth)
	}
}

// A period that does not start on the first (a rolling year) still gets a bar
// for every month it touches.
func TestActivityStatsMonthsOfRollingPeriod(t *testing.T) {
	location := time.UTC
	start := time.Date(2025, 12, 15, 0, 0, 0, 0, location)
	end := time.Date(2026, 3, 10, 0, 0, 0, 0, location)
	plays := []activityPlay{testPlay(t, location, "2026-01-20 20:00", 60)}

	stats := calculateActivityStats(plays, start, end, location)
	if len(stats.Months) != 4 || stats.Months[0].Month != "2025-12" || stats.Months[3].Month != "2026-03" {
		t.Errorf("want 2025-12 to 2026-03, got %+v", stats.Months)
	}
}

func titled(play activityPlay, title, mediaType string, key int) activityPlay {
	play.Title, play.MediaType, play.RatingKey = title, mediaType, key
	return play
}

func TestActivityStatsFirstAndLastPlay(t *testing.T) {
	utc := time.UTC
	start, end := yearOf(utc, 2026)
	// Given out of order: the stats sort them.
	plays := []activityPlay{
		titled(testPlay(t, utc, "2026-08-02 20:00", 40), "Middle", "episode", 2),
		titled(testPlay(t, utc, "2026-12-30 21:00", 40), "Last", "movie", 3),
		titled(testPlay(t, utc, "2026-01-03 19:00", 40), "First", "movie", 1),
	}
	stats := calculateActivityStats(plays, start, end, utc)
	if stats.FirstPlay.Title != "First" || stats.FirstPlay.Date != "2026-01-03" {
		t.Errorf("first play %+v", stats.FirstPlay)
	}
	if stats.LastPlay.Title != "Last" || stats.LastPlay.Date != "2026-12-30" {
		t.Errorf("last play %+v", stats.LastPlay)
	}
}

func TestActivityStatsLongestSitting(t *testing.T) {
	utc := time.UTC
	start, end := yearOf(utc, 2026)
	plays := []activityPlay{
		// Two plays, 20 minutes apart: one sitting of 100 minutes.
		testPlay(t, utc, "2026-03-01 20:00", 50),
		testPlay(t, utc, "2026-03-01 21:10", 50),
		// Three plays with 45 minutes between: not a sitting. The longest
		// of the pieces is the pair on the next day.
		testPlay(t, utc, "2026-03-02 20:00", 30),
		testPlay(t, utc, "2026-03-02 21:15", 30),
		testPlay(t, utc, "2026-03-02 22:30", 30),
		// A long play followed by one inside its own length.
		testPlay(t, utc, "2026-03-05 10:00", 60),
		testPlay(t, utc, "2026-03-05 10:30", 20),
	}
	stats := calculateActivityStats(plays, start, end, utc)
	if s := stats.LongestSitting; s.Plays != 2 || s.Duration != 100*60 || s.Date != "2026-03-01" {
		t.Errorf("longest sitting %+v, want 2 plays, 100 minutes on 2026-03-01", s)
	}

	// Only single plays: no sitting.
	single := calculateActivityStats([]activityPlay{
		testPlay(t, utc, "2026-03-01 20:00", 50),
		testPlay(t, utc, "2026-03-02 20:00", 50),
	}, start, end, utc)
	if single.LongestSitting.Plays != 0 {
		t.Errorf("single plays gave a sitting: %+v", single.LongestSitting)
	}
}

func TestActivityStatsMostRewatched(t *testing.T) {
	utc := time.UTC
	start, end := yearOf(utc, 2026)
	plays := []activityPlay{
		titled(testPlay(t, utc, "2026-01-01 20:00", 90), "Movie A", "movie", 10),
		titled(testPlay(t, utc, "2026-02-01 20:00", 90), "Movie A", "movie", 10),
		titled(testPlay(t, utc, "2026-03-01 20:00", 90), "Movie B", "movie", 11),
		titled(testPlay(t, utc, "2026-04-01 20:00", 90), "Movie B", "movie", 11),
		titled(testPlay(t, utc, "2026-05-01 20:00", 90), "Movie B", "movie", 11),
		// A song played often is not a rewatch.
		titled(testPlay(t, utc, "2026-06-01 20:00", 3), "Song", "track", 20),
		titled(testPlay(t, utc, "2026-06-02 20:00", 3), "Song", "track", 20),
		titled(testPlay(t, utc, "2026-06-03 20:00", 3), "Song", "track", 20),
		titled(testPlay(t, utc, "2026-06-04 20:00", 3), "Song", "track", 20),
	}
	stats := calculateActivityStats(plays, start, end, utc)
	if stats.MostRewatched.Title != "Movie B" || stats.MostRewatched.Plays != 3 {
		t.Errorf("most rewatched %+v, want Movie B x3", stats.MostRewatched)
	}

	once := calculateActivityStats(plays[:1], start, end, utc)
	if once.MostRewatched.Plays != 0 || once.MostRewatched.Title != "" {
		t.Errorf("a single play is not a rewatch: %+v", once.MostRewatched)
	}
}

// Seconds are split by medium, and movies and episodes get their own hour
// histogram (the "movie o'clock" and "show o'clock" of the clock card).
func TestActivityStatsMediumSplit(t *testing.T) {
	location := testLocation(t, "Europe/Oslo")
	movie := testPlay(t, location, "2026-03-01 21:00", 120)
	movie.MediaType = "movie"
	episode := testPlay(t, location, "2026-03-02 08:00", 45)
	episode.MediaType = "episode"
	track := testPlay(t, location, "2026-03-03 12:00", 10)
	track.MediaType = "track"
	start, end := yearOf(location, 2026)

	stats := calculateActivityStats([]activityPlay{movie, episode, track}, start, end, location)
	if stats.MovieDuration != 7200 || stats.ShowDuration != 2700 || stats.MusicDuration != 600 {
		t.Errorf("durations movie %d show %d music %d, want 7200 2700 600", stats.MovieDuration, stats.ShowDuration, stats.MusicDuration)
	}
	if stats.MovieHourDuration[21] != 7200 || stats.ShowHourDuration[8] != 2700 {
		t.Errorf("hour split movie[21]=%d show[8]=%d, want 7200 and 2700", stats.MovieHourDuration[21], stats.ShowHourDuration[8])
	}
	if stats.MovieHourDuration[8] != 0 || stats.ShowHourDuration[21] != 0 {
		t.Errorf("hours leaked between media: %v %v", stats.MovieHourDuration, stats.ShowHourDuration)
	}
}

func TestActivityStatsShowHabits(t *testing.T) {
	location := testLocation(t, "Europe/Oslo")
	episode := func(when, show string) activityPlay {
		play := testPlay(t, location, when, 40)
		play.MediaType = "episode"
		play.Show = show
		play.Title = show + " - episode"
		return play
	}
	plays := []activityPlay{
		episode("2026-02-01 20:00", "Alpha"),
		episode("2026-02-01 21:00", "Alpha"),
		episode("2026-02-01 22:00", "Alpha"),
		episode("2026-02-05 20:00", "Beta"),
		episode("2026-02-06 20:00", "Beta"),
		episode("2026-02-07 20:00", "Beta"),
		episode("2026-05-07 20:00", "Beta"),
	}
	start, end := yearOf(location, 2026)
	stats := calculateActivityStats(plays, start, end, location)

	if stats.TopBinge.Title != "Alpha" || stats.TopBinge.Episodes != 3 || stats.TopBinge.Date != "2026-02-01" {
		t.Errorf("binge %+v, want Alpha 3 on 2026-02-01", stats.TopBinge)
	}
	if stats.ComfortShow.Title != "Beta" || stats.ComfortShow.Days != 4 {
		t.Errorf("comfort %+v, want Beta on 4 days", stats.ComfortShow)
	}
	if stats.LongestPause.Title != "Beta" || stats.LongestPause.Days != 89 || stats.LongestPause.From != "2026-02-07" || stats.LongestPause.To != "2026-05-07" {
		t.Errorf("pause %+v, want Beta 89 days 2026-02-07 to 2026-05-07", stats.LongestPause)
	}

	// A single episode shows nothing.
	single := calculateActivityStats([]activityPlay{episode("2026-02-01 20:00", "Alpha")}, start, end, location)
	if single.TopBinge.Title != "" || single.ComfortShow.Title != "" {
		t.Errorf("single episode gave %+v %+v", single.TopBinge, single.ComfortShow)
	}
}
