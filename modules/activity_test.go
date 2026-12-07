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
