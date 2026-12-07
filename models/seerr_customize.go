package models

// WrapperrCustomizeSeerr holds the page text of the Seerr request section. It is
// embedded in WrapperrCustomize, so its fields sit flat in the JSON. The
// section itself is switched on with the Seerr connection (SeerrConfig), and
// each card has its own switch.
type WrapperrCustomizeSeerr struct {
	SeerrStatsShowOverview  bool `json:"seerr_stats_show_overview"`
	SeerrStatsShowOthers    bool `json:"seerr_stats_show_others"`
	SeerrStatsShowSpeed     bool `json:"seerr_stats_show_speed"`
	SeerrStatsShowUnwatched bool `json:"seerr_stats_show_unwatched"`
	SeerrStatsShowReality   bool `json:"seerr_stats_show_reality"`
	SeerrStatsShowHabit     bool `json:"seerr_stats_show_habit"`
	SeerrStatsShowStatus    bool `json:"seerr_stats_show_status"`
	SeerrStatsShowBinger    bool `json:"seerr_stats_show_binger"`

	SeerrStatsTitle             string `json:"seerr_stats_title"`
	SeerrStatsSubtitle          string `json:"seerr_stats_subtitle"`
	SeerrStatsSubsubtitle       string `json:"seerr_stats_subsubtitle"`
	SeerrStatsOverviewTitle     string `json:"seerr_stats_overview_title"`
	SeerrStatsOverviewSubtitle  string `json:"seerr_stats_overview_subtitle"`
	SeerrStatsOthersTitle       string `json:"seerr_stats_others_title"`
	SeerrStatsOthersSubtitle    string `json:"seerr_stats_others_subtitle"`
	SeerrStatsSpeedTitle        string `json:"seerr_stats_speed_title"`
	SeerrStatsSpeedFastest      string `json:"seerr_stats_speed_fastest"`
	SeerrStatsSpeedSlowest      string `json:"seerr_stats_speed_slowest"`
	SeerrStatsUnwatchedTitle    string `json:"seerr_stats_unwatched_title"`
	SeerrStatsUnwatchedSubtitle string `json:"seerr_stats_unwatched_subtitle"`
	SeerrStatsRealityTitle      string `json:"seerr_stats_reality_title"`
	SeerrStatsRealitySubtitle   string `json:"seerr_stats_reality_subtitle"`
	SeerrStatsHabitTitle        string `json:"seerr_stats_habit_title"`
	SeerrStatsHabitSubtitle     string `json:"seerr_stats_habit_subtitle"`
	SeerrStatsStatusTitle       string `json:"seerr_stats_status_title"`
	SeerrStatsStatusSubtitle    string `json:"seerr_stats_status_subtitle"`
	SeerrStatsStatusPending     string `json:"seerr_stats_status_pending"`
	SeerrStatsBingerTitle       string `json:"seerr_stats_binger_title"`
	SeerrStatsBingerSubtitle    string `json:"seerr_stats_binger_subtitle"`
}

// EnableAllCards switches every Seerr card on.
func (c *WrapperrCustomizeSeerr) EnableAllCards() {
	c.SeerrStatsShowOverview = true
	c.SeerrStatsShowOthers = true
	c.SeerrStatsShowSpeed = true
	c.SeerrStatsShowUnwatched = true
	c.SeerrStatsShowHabit = true
	c.SeerrStatsShowStatus = true
	c.SeerrStatsShowBinger = true
}

// EnableAllCards switches every habits card on.
func (c *WrapperrCustomizeActivity) EnableAllCards() {
	c.GetUserActivityStatsShowPersonality = true
	c.GetUserActivityStatsShowBusiestDay = true
	c.GetUserActivityStatsShowWeekday = true
	c.GetUserActivityStatsShowStreak = true
	c.GetUserActivityStatsShowSitting = true
	c.GetUserActivityStatsShowRewatched = true
	c.GetUserActivityStatsShowFirstLast = true
	c.GetUserActivityStatsShowMonths = true
}
