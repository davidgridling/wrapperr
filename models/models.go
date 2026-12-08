package models

// WrapperrDeckCard is one card of the wrapped page's deck: which card it is
// (an id from files.DeckCardIDs) and whether it is shown. The list is in
// the order the cards appear.
type WrapperrDeckCard struct {
	ID      string `json:"id"`
	Enabled bool   `json:"enabled"`
}

// DeckEnabled tells whether the card is shown. A deck that does not list the
// card (older configs, before the deck existed) shows it.
func (c WrapperrCustomize) DeckEnabled(id string) bool {
	for _, card := range c.Deck {
		if card.ID == id {
			return card.Enabled
		}
	}
	return true
}

// The server-wide statistics are left out of the reply (and not even worked
// out) when their card is off, so other people's data does not leave the
// server for a card nobody sees.
func (c WrapperrCustomize) YearStatsMovies() bool {
	return c.GetYearStatsMovies && c.DeckEnabled("server")
}
func (c WrapperrCustomize) YearStatsShows() bool {
	return c.GetYearStatsShows && c.DeckEnabled("server")
}
func (c WrapperrCustomize) YearStatsMusic() bool {
	return c.GetYearStatsMusic && c.DeckEnabled("server")
}

type WrapperrCustomize struct {
	// The cards of the wrapped page, in order (files.NormalizeDeck).
	Deck []WrapperrDeckCard `json:"deck"`

	WrapperrFrontPageTitle                      string `json:"wrapperr_front_page_title"`
	WrapperrFrontPageSubtitle                   string `json:"wrapperr_front_page_subtitle"`
	WrapperrFrontPageSearchTitle                string `json:"wrapperr_front_page_search_title"`
	StatsIntroTitle                             string `json:"stats_intro_title"`
	StatsIntroSubtitle                          string `json:"stats_intro_subtitle"`
	StatsOutroTitle                             string `json:"stats_outro_title"`
	StatsOutroSubtitle                          string `json:"stats_outro_subtitle"`
	StatsOrderByPlays                           bool   `json:"stats_order_by_plays"`
	StatsOrderByDuration                        bool   `json:"stats_order_by_duration"`
	StatsTopListLength                          int    `json:"stats_top_list_length"`
	EnablePosters                               bool   `json:"enable_posters"`
	PosterCacheMaxAgeDays                       int    `json:"poster_cache_max_age_days"`
	ObfuscateOtherUsers                         string `json:"obfuscate_other_users"`
	GetUserMovieStats                           bool   `json:"get_user_movie_stats"`
	GetUserMovieStatsTitle                      string `json:"get_user_movie_stats_title"`
	GetUserMovieStatsSubtitle                   string `json:"get_user_movie_stats_subtitle"`
	GetUserMovieStatsSubsubtitle                string `json:"get_user_movie_stats_subsubtitle"`
	GetUserMovieStatsSubtitleOne                string `json:"get_user_movie_stats_subtitle_one"`
	GetUserMovieStatsSubsubtitleOne             string `json:"get_user_movie_stats_subsubtitle_one"`
	GetUserMovieStatsSubtitleNone               string `json:"get_user_movie_stats_subtitle_none"`
	GetUserMovieStatsSubsubtitleNone            string `json:"get_user_movie_stats_subsubtitle_none"`
	GetUserMovieStatsTopMovie                   string `json:"get_user_movie_stats_top_movie"`
	GetUserMovieStatsTopMoviePlural             string `json:"get_user_movie_stats_top_movie_plural"`
	GetUserMovieStatsMovieCompletionTitle       string `json:"get_user_movie_stats_movie_completion_title"`
	GetUserMovieStatsMovieCompletionTitlePlural string `json:"get_user_movie_stats_movie_completion_title_plural"`
	GetUserMovieStatsMovieCompletionSubtitle    string `json:"get_user_movie_stats_movie_completion_subtitle"`
	GetUserMovieStatsPauseTitle                 string `json:"get_user_movie_stats_pause_title"`
	GetUserMovieStatsPauseSubtitle              string `json:"get_user_movie_stats_pause_subtitle"`
	GetUserMovieStatsPauseTitleOne              string `json:"get_user_movie_stats_pause_title_one"`
	GetUserMovieStatsPauseSubtitleOne           string `json:"get_user_movie_stats_pause_subtitle_one"`
	GetUserMovieStatsPauseTitleNone             string `json:"get_user_movie_stats_pause_title_none"`
	GetUserMovieStatsPauseSubtitleNone          string `json:"get_user_movie_stats_pause_subtitle_none"`
	GetUserMovieStatsOldestTitle                string `json:"get_user_movie_stats_oldest_title"`
	GetUserMovieStatsOldestSubtitle             string `json:"get_user_movie_stats_oldest_subtitle"`
	GetUserMovieStatsOldestSubtitlePre1950      string `json:"get_user_movie_stats_oldest_subtitle_pre_1950"`
	GetUserMovieStatsOldestSubtitlePre1975      string `json:"get_user_movie_stats_oldest_subtitle_pre_1975"`
	GetUserMovieStatsOldestSubtitlePre2000      string `json:"get_user_movie_stats_oldest_subtitle_pre_2000"`
	GetUserMovieStatsSpentTitle                 string `json:"get_user_movie_stats_spent_title"`
	GetUserMovieStatsBirthDecade                bool   `json:"get_user_movie_stats_birth_decade"`
	GetUserMovieStatsBirthDecadeTitle           string `json:"get_user_movie_stats_birth_decade_title"`
	GetUserMovieStatsBirthDecadeSubtitle        string `json:"get_user_movie_stats_birth_decade_subtitle"`
	GetUserMovieStatsBirthDecadeTitleRecent     string `json:"get_user_movie_stats_birth_decade_title_recent"`
	GetUserMovieStatsBirthDecadeSubtitleRecent  string `json:"get_user_movie_stats_birth_decade_subtitle_recent"`
	GetUserMovieStatsBirthDecadeTitleAncient    string `json:"get_user_movie_stats_birth_decade_title_ancient"`
	GetUserMovieStatsBirthDecadeSubtitleAncient string `json:"get_user_movie_stats_birth_decade_subtitle_ancient"`
	GetUserMovieStatsBirthDecadeTitleError      string `json:"get_user_movie_stats_birth_decade_title_error"`
	GetUserMovieStatsBirthDecadeSubtitleError   string `json:"get_user_movie_stats_birth_decade_subtitle_error"`
	GetUserMovieStatsBirthDecadeChartTitle      string `json:"get_user_movie_stats_birth_decade_chart_title"`
	GetUserMovieStatsBirthDecadeChartLegend     string `json:"get_user_movie_stats_birth_decade_chart_legend"`
	GetUserShowStats                            bool   `json:"get_user_show_stats"`
	GetUserShowBuddy                            bool   `json:"get_user_show_stats_buddy"`
	GetUserShowStatsTitle                       string `json:"get_user_show_stats_title"`
	GetUserShowStatsSubtitle                    string `json:"get_user_show_stats_subtitle"`
	GetUserShowStatsSubsubtitle                 string `json:"get_user_show_stats_subsubtitle"`
	GetUserShowStatsSubtitleOne                 string `json:"get_user_show_stats_subtitle_one"`
	GetUserShowStatsSubsubtitleOne              string `json:"get_user_show_stats_subsubtitle_one"`
	GetUserShowStatsSubtitleNone                string `json:"get_user_show_stats_subtitle_none"`
	GetUserShowStatsSubsubtitleNone             string `json:"get_user_show_stats_subsubtitle_none"`
	GetUserShowStatsTopShow                     string `json:"get_user_show_stats_top_show"`
	GetUserShowStatsTopShowPlural               string `json:"get_user_show_stats_top_show_plural"`
	GetUserShowStatsSpentTitle                  string `json:"get_user_show_stats_spent_title"`
	GetUserShowStatsMostPlayedTitle             string `json:"get_user_show_stats_most_played_title"`
	GetUserShowStatsMostPlayedSubtitle          string `json:"get_user_show_stats_most_played_subtitle"`
	GetUserShowStatsBuddyTitle                  string `json:"get_user_show_stats_buddy_title"`
	GetUserShowStatsBuddySubtitle               string `json:"get_user_show_stats_buddy_subtitle"`
	GetUserShowStatsBuddyTitleNone              string `json:"get_user_show_stats_buddy_title_none"`
	GetUserShowStatsBuddySubtitleNone           string `json:"get_user_show_stats_buddy_subtitle_none"`
	GetUserShowStatsBirthDecade                 bool   `json:"get_user_show_stats_birth_decade"`
	GetUserShowStatsBirthDecadeTitle            string `json:"get_user_show_stats_birth_decade_title"`
	GetUserShowStatsBirthDecadeSubtitle         string `json:"get_user_show_stats_birth_decade_subtitle"`
	GetUserShowStatsBirthDecadeTitleRecent      string `json:"get_user_show_stats_birth_decade_title_recent"`
	GetUserShowStatsBirthDecadeSubtitleRecent   string `json:"get_user_show_stats_birth_decade_subtitle_recent"`
	GetUserShowStatsBirthDecadeTitleAncient     string `json:"get_user_show_stats_birth_decade_title_ancient"`
	GetUserShowStatsBirthDecadeSubtitleAncient  string `json:"get_user_show_stats_birth_decade_subtitle_ancient"`
	GetUserShowStatsBirthDecadeTitleError       string `json:"get_user_show_stats_birth_decade_title_error"`
	GetUserShowStatsBirthDecadeSubtitleError    string `json:"get_user_show_stats_birth_decade_subtitle_error"`
	GetUserShowStatsBirthDecadeChartTitle       string `json:"get_user_show_stats_birth_decade_chart_title"`
	GetUserShowStatsBirthDecadeChartLegend      string `json:"get_user_show_stats_birth_decade_chart_legend"`
	GetUserMusicStats                           bool   `json:"get_user_music_stats"`
	GetUserMusicStatsTitle                      string `json:"get_user_music_stats_title"`
	GetUserMusicStatsSubtitle                   string `json:"get_user_music_stats_subtitle"`
	GetUserMusicStatsSubsubtitle                string `json:"get_user_music_stats_subsubtitle"`
	GetUserMusicStatsSubtitleOne                string `json:"get_user_music_stats_subtitle_one"`
	GetUserMusicStatsSubsubtitleOne             string `json:"get_user_music_stats_subsubtitle_one"`
	GetUserMusicStatsSubtitleNone               string `json:"get_user_music_stats_subtitle_none"`
	GetUserMusicStatsSubsubtitleNone            string `json:"get_user_music_stats_subsubtitle_none"`
	GetUserMusicStatsTopTrack                   string `json:"get_user_music_stats_top_track"`
	GetUserMusicStatsTopTrackPlural             string `json:"get_user_music_stats_top_track_plural"`
	GetUserMusicStatsTopAlbumPlural             string `json:"get_user_music_stats_top_album_plural"`
	GetUserMusicStatsTopArtistPlural            string `json:"get_user_music_stats_top_artist_plural"`
	GetUserMusicStatsSpentTitle                 string `json:"get_user_music_stats_spent_title"`
	GetUserMusicStatsSpentSubtitle              string `json:"get_user_music_stats_spent_subtitle"`
	GetUserMusicStatsOldestAlbumTitle           string `json:"get_user_music_stats_oldest_album_title"`
	GetUserMusicStatsOldestAlbumSubtitle        string `json:"get_user_music_stats_oldest_album_subtitle"`
	GetYearStatsTitle                           string `json:"get_year_stats_title"`
	GetYearStatsSubtitle                        string `json:"get_year_stats_subtitle"`
	GetYearStatsSubsubtitle                     string `json:"get_year_stats_subsubtitle"`
	GetYearStatsMovies                          bool   `json:"get_year_stats_movies"`
	GetYearStatsMoviesTitle                     string `json:"get_year_stats_movies_title"`
	GetYearStatsShows                           bool   `json:"get_year_stats_shows"`
	GetYearStatsShowsTitle                      string `json:"get_year_stats_shows_title"`
	GetYearStatsMusic                           bool   `json:"get_year_stats_music"`
	GetYearStatsMusicTitle                      string `json:"get_year_stats_music_title"`
	GetYearStatsLeaderboard                     bool   `json:"get_year_stats_leaderboard"`
	GetYearStatsLeaderboardNumbers              bool   `json:"get_year_stats_leaderboard_numbers"`
	GetYearStatsLeaderboardTitle                string `json:"get_year_stats_leaderboard_title"`
	GetYearStatsMoviesDurationTitle             string `json:"get_year_stats_movies_duration_title"`
	GetYearStatsShowsDurationTitle              string `json:"get_year_stats_shows_duration_title"`
	GetYearStatsMusicDurationTitle              string `json:"get_year_stats_music_duration_title"`
	GetYearStatsDurationSumTitle                string `json:"get_year_stats_duration_sum_title"`
	WrapperrAnd                                 string `json:"wrapperr_and"`
	WrapperrPlay                                string `json:"wrapperr_play"`
	WrapperrPlayPlural                          string `json:"wrapperr_play_plural"`
	WrapperrDay                                 string `json:"wrapperr_day"`
	WrapperrDayPlural                           string `json:"wrapperr_day_plural"`
	WrapperrHour                                string `json:"wrapperr_hour"`
	WrapperrHourPlural                          string `json:"wrapperr_hour_plural"`
	WrapperrMinute                              string `json:"wrapperr_minute"`
	WrapperrMinutePlural                        string `json:"wrapperr_minute_plural"`
	WrapperrSecond                              string `json:"wrapperr_second"`
	WrapperrSecondPlural                        string `json:"wrapperr_second_plural"`
	WrapperrSortPlays                           string `json:"wrapperr_sort_plays"`
	WrapperrSortDuration                        string `json:"wrapperr_sort_duration"`

	// Wording of the front page, the share-link box and the wrapped page's
	// buttons and errors (STYLE_GUIDE.md §6). Listed in pageTextFields.
	WrapperrPlexSignIn               string `json:"wrapperr_plex_sign_in"`
	WrapperrLoading                  string `json:"wrapperr_loading"`
	WrapperrUnwrap                   string `json:"wrapperr_unwrap"`
	WrapperrSignOut                  string `json:"wrapperr_sign_out"`
	WrapperrSearchEmpty              string `json:"wrapperr_search_empty"`
	WrapperrNotConfigured            string `json:"wrapperr_not_configured"`
	WrapperrComingSoon               string `json:"wrapperr_coming_soon"`
	WrapperrPopupBlocked             string `json:"wrapperr_popup_blocked"`
	WrapperrPlexError                string `json:"wrapperr_plex_error"`
	WrapperrApiError                 string `json:"wrapperr_api_error"`
	WrapperrShareButton              string `json:"wrapperr_share_button"`
	WrapperrReturn                   string `json:"wrapperr_return"`
	WrapperrStoryNext                string `json:"wrapperr_story_next"`
	WrapperrStoryPrevious            string `json:"wrapperr_story_previous"`
	WrapperrCardShareBrand           string `json:"wrapperr_card_share_brand"`
	WrapperrCardShareTopDay          string `json:"wrapperr_card_share_top_day"`
	WrapperrCardShareBingeValue      string `json:"wrapperr_card_share_binge_value"`
	WrapperrCardKickerIntro          string `json:"wrapperr_card_kicker_intro"`
	WrapperrCardKickerTime           string `json:"wrapperr_card_kicker_time"`
	WrapperrCardKickerMovies         string `json:"wrapperr_card_kicker_movies"`
	WrapperrCardKickerShows          string `json:"wrapperr_card_kicker_shows"`
	WrapperrCardKickerMusic          string `json:"wrapperr_card_kicker_music"`
	WrapperrCardKickerClock          string `json:"wrapperr_card_kicker_clock"`
	WrapperrCardKickerHabits         string `json:"wrapperr_card_kicker_habits"`
	WrapperrCardKickerEgo            string `json:"wrapperr_card_kicker_ego"`
	WrapperrCardKickerRequests       string `json:"wrapperr_card_kicker_requests"`
	WrapperrCardKickerServer         string `json:"wrapperr_card_kicker_server"`
	WrapperrCardKickerOutro          string `json:"wrapperr_card_kicker_outro"`
	WrapperrCardTimeLead             string `json:"wrapperr_card_time_lead"`
	WrapperrCardTimeCaption          string `json:"wrapperr_card_time_caption"`
	WrapperrCardTimeQuip             string `json:"wrapperr_card_time_quip"`
	WrapperrCardTimeMovies           string `json:"wrapperr_card_time_movies"`
	WrapperrCardTimeShows            string `json:"wrapperr_card_time_shows"`
	WrapperrCardTimeActive           string `json:"wrapperr_card_time_active"`
	WrapperrCardTimeActiveValue      string `json:"wrapperr_card_time_active_value"`
	WrapperrCardTimeMarathon         string `json:"wrapperr_card_time_marathon"`
	WrapperrCardTimeMarathonValue    string `json:"wrapperr_card_time_marathon_value"`
	WrapperrCardMoviesCaption        string `json:"wrapperr_card_movies_caption"`
	WrapperrCardMoviesFeature        string `json:"wrapperr_card_movies_feature"`
	WrapperrCardMoviesFeatureText    string `json:"wrapperr_card_movies_feature_text"`
	WrapperrCardMoviesFinish         string `json:"wrapperr_card_movies_finish"`
	WrapperrCardMoviesAge            string `json:"wrapperr_card_movies_age"`
	WrapperrCardMoviesAgeValue       string `json:"wrapperr_card_movies_age_value"`
	WrapperrCardMoviesOldest         string `json:"wrapperr_card_movies_oldest"`
	WrapperrCardMoviesPaused         string `json:"wrapperr_card_movies_paused"`
	WrapperrCardShowsCaption         string `json:"wrapperr_card_shows_caption"`
	WrapperrCardShowsFeature         string `json:"wrapperr_card_shows_feature"`
	WrapperrCardShowsFeatureText     string `json:"wrapperr_card_shows_feature_text"`
	WrapperrCardShowsUnit            string `json:"wrapperr_card_shows_unit"`
	WrapperrCardShowsFinished        string `json:"wrapperr_card_shows_finished"`
	WrapperrCardShowsFinishedValue   string `json:"wrapperr_card_shows_finished_value"`
	WrapperrCardShowsBinge           string `json:"wrapperr_card_shows_binge"`
	WrapperrCardShowsBingeValue      string `json:"wrapperr_card_shows_binge_value"`
	WrapperrCardShowsComfort         string `json:"wrapperr_card_shows_comfort"`
	WrapperrCardShowsPause           string `json:"wrapperr_card_shows_pause"`
	WrapperrCardShowsPauseValue      string `json:"wrapperr_card_shows_pause_value"`
	WrapperrCardMusicCaption         string `json:"wrapperr_card_music_caption"`
	WrapperrCardMusicFeature         string `json:"wrapperr_card_music_feature"`
	WrapperrCardMusicFeatureText     string `json:"wrapperr_card_music_feature_text"`
	WrapperrCardMusicTrack           string `json:"wrapperr_card_music_track"`
	WrapperrCardMusicAlbum           string `json:"wrapperr_card_music_album"`
	WrapperrCardMusicTime            string `json:"wrapperr_card_music_time"`
	WrapperrCardClockLead            string `json:"wrapperr_card_clock_lead"`
	WrapperrCardClockCaption         string `json:"wrapperr_card_clock_caption"`
	WrapperrCardClockWindow          string `json:"wrapperr_card_clock_window"`
	WrapperrCardClockBlock           string `json:"wrapperr_card_clock_block"`
	WrapperrCardClockLegendWindow    string `json:"wrapperr_card_clock_legend_window"`
	WrapperrCardClockLegendPeak      string `json:"wrapperr_card_clock_legend_peak"`
	WrapperrCardHabitsBig            string `json:"wrapperr_card_habits_big"`
	WrapperrCardHabitsCaption        string `json:"wrapperr_card_habits_caption"`
	WrapperrCardHabitsSplit          string `json:"wrapperr_card_habits_split"`
	WrapperrCardHabitsWeekdays       string `json:"wrapperr_card_habits_weekdays"`
	WrapperrCardHabitsWeekend        string `json:"wrapperr_card_habits_weekend"`
	WrapperrCardHabitsMonths         string `json:"wrapperr_card_habits_months"`
	WrapperrCardHabitsTopday         string `json:"wrapperr_card_habits_topday"`
	WrapperrCardHabitsTopdayValue    string `json:"wrapperr_card_habits_topday_value"`
	WrapperrCardHabitsStreak         string `json:"wrapperr_card_habits_streak"`
	WrapperrCardHabitsStreakValue    string `json:"wrapperr_card_habits_streak_value"`
	WrapperrCardHabitsQuiet          string `json:"wrapperr_card_habits_quiet"`
	WrapperrCardEgoLead              string `json:"wrapperr_card_ego_lead"`
	WrapperrCardEgoName              string `json:"wrapperr_card_ego_name"`
	WrapperrCardEgoCaption           string `json:"wrapperr_card_ego_caption"`
	WrapperrCardEgoQuip              string `json:"wrapperr_card_ego_quip"`
	WrapperrCardEgoRewatcher         string `json:"wrapperr_card_ego_rewatcher"`
	WrapperrCardEgoRewatcherValue    string `json:"wrapperr_card_ego_rewatcher_value"`
	WrapperrCardEgoFinished          string `json:"wrapperr_card_ego_finished"`
	WrapperrCardEgoFinishedValue     string `json:"wrapperr_card_ego_finished_value"`
	WrapperrCardRequestsCaption      string `json:"wrapperr_card_requests_caption"`
	WrapperrCardRequestsMovies       string `json:"wrapperr_card_requests_movies"`
	WrapperrCardRequestsShows        string `json:"wrapperr_card_requests_shows"`
	WrapperrCardRequestsPending      string `json:"wrapperr_card_requests_pending"`
	WrapperrCardRequestsReality      string `json:"wrapperr_card_requests_reality"`
	WrapperrCardRequestsRealityValue string `json:"wrapperr_card_requests_reality_value"`
	WrapperrCardRequestsFastest      string `json:"wrapperr_card_requests_fastest"`
	WrapperrCardRequestsSlowest      string `json:"wrapperr_card_requests_slowest"`
	WrapperrCardRequestsCrowd        string `json:"wrapperr_card_requests_crowd"`
	WrapperrCardRequestsCrowdValue   string `json:"wrapperr_card_requests_crowd_value"`
	WrapperrCardServerCaption        string `json:"wrapperr_card_server_caption"`
	WrapperrCardServerDetail         string `json:"wrapperr_card_server_detail"`
	WrapperrCardServerMovies         string `json:"wrapperr_card_server_movies"`
	WrapperrCardServerShows          string `json:"wrapperr_card_server_shows"`
	WrapperrCardServerGem            string `json:"wrapperr_card_server_gem"`
	WrapperrCardServerGemValue       string `json:"wrapperr_card_server_gem_value"`
	WrapperrCardServerRank           string `json:"wrapperr_card_server_rank"`
	WrapperrCardServerRankValue      string `json:"wrapperr_card_server_rank_value"`
	WrapperrShareLinkTitle           string `json:"wrapperr_share_link_title"`
	WrapperrShareLinkCopy            string `json:"wrapperr_share_link_copy"`
	WrapperrShareLinkOpen            string `json:"wrapperr_share_link_open"`
	WrapperrShareLinkDelete          string `json:"wrapperr_share_link_delete"`
	WrapperrShareLinkDeleteConfirm   string `json:"wrapperr_share_link_delete_confirm"`
	WrapperrShareLinkCopied          string `json:"wrapperr_share_link_copied"`
	WrapperrShareLinkCopyFailed      string `json:"wrapperr_share_link_copy_failed"`
	WrapperrShareCard                string `json:"wrapperr_share_card"`
	WrapperrShareCardFailed          string `json:"wrapperr_share_card_failed"`
	WrapperrShareCardTitle           string `json:"wrapperr_share_card_title"`
	WrapperrShareCardTime            string `json:"wrapperr_share_card_time"`
	WrapperrShareCardMovie           string `json:"wrapperr_share_card_movie"`
	WrapperrShareCardShow            string `json:"wrapperr_share_card_show"`
	WrapperrShareCardMovies          string `json:"wrapperr_share_card_movies"`
	WrapperrShareCardShows           string `json:"wrapperr_share_card_shows"`
	WrapperrShareCardArtist          string `json:"wrapperr_share_card_artist"`
	WrapperrShareCardHabit           string `json:"wrapperr_share_card_habit"`
	WrapperrShareCardStreak          string `json:"wrapperr_share_card_streak"`
	WrapperrShareCardStreakValue     string `json:"wrapperr_share_card_streak_value"`

	WrapperrCustomizeActivity
	WrapperrCustomizeSeerr
}

// pageTextFields maps the JSON name of each page-text field to the field.
func (c *WrapperrCustomize) pageTextFields() map[string]*string {
	return map[string]*string{
		"wrapperr_plex_sign_in":                &c.WrapperrPlexSignIn,
		"wrapperr_loading":                     &c.WrapperrLoading,
		"wrapperr_unwrap":                      &c.WrapperrUnwrap,
		"wrapperr_sign_out":                    &c.WrapperrSignOut,
		"wrapperr_search_empty":                &c.WrapperrSearchEmpty,
		"wrapperr_not_configured":              &c.WrapperrNotConfigured,
		"wrapperr_coming_soon":                 &c.WrapperrComingSoon,
		"wrapperr_popup_blocked":               &c.WrapperrPopupBlocked,
		"wrapperr_plex_error":                  &c.WrapperrPlexError,
		"wrapperr_api_error":                   &c.WrapperrApiError,
		"wrapperr_share_button":                &c.WrapperrShareButton,
		"wrapperr_return":                      &c.WrapperrReturn,
		"wrapperr_story_next":                  &c.WrapperrStoryNext,
		"wrapperr_story_previous":              &c.WrapperrStoryPrevious,
		"wrapperr_card_share_brand":            &c.WrapperrCardShareBrand,
		"wrapperr_card_share_top_day":          &c.WrapperrCardShareTopDay,
		"wrapperr_card_share_binge_value":      &c.WrapperrCardShareBingeValue,
		"wrapperr_card_kicker_intro":           &c.WrapperrCardKickerIntro,
		"wrapperr_card_kicker_time":            &c.WrapperrCardKickerTime,
		"wrapperr_card_kicker_movies":          &c.WrapperrCardKickerMovies,
		"wrapperr_card_kicker_shows":           &c.WrapperrCardKickerShows,
		"wrapperr_card_kicker_music":           &c.WrapperrCardKickerMusic,
		"wrapperr_card_kicker_clock":           &c.WrapperrCardKickerClock,
		"wrapperr_card_kicker_habits":          &c.WrapperrCardKickerHabits,
		"wrapperr_card_kicker_ego":             &c.WrapperrCardKickerEgo,
		"wrapperr_card_kicker_requests":        &c.WrapperrCardKickerRequests,
		"wrapperr_card_kicker_server":          &c.WrapperrCardKickerServer,
		"wrapperr_card_kicker_outro":           &c.WrapperrCardKickerOutro,
		"wrapperr_card_time_lead":              &c.WrapperrCardTimeLead,
		"wrapperr_card_time_caption":           &c.WrapperrCardTimeCaption,
		"wrapperr_card_time_quip":              &c.WrapperrCardTimeQuip,
		"wrapperr_card_time_movies":            &c.WrapperrCardTimeMovies,
		"wrapperr_card_time_shows":             &c.WrapperrCardTimeShows,
		"wrapperr_card_time_active":            &c.WrapperrCardTimeActive,
		"wrapperr_card_time_active_value":      &c.WrapperrCardTimeActiveValue,
		"wrapperr_card_time_marathon":          &c.WrapperrCardTimeMarathon,
		"wrapperr_card_time_marathon_value":    &c.WrapperrCardTimeMarathonValue,
		"wrapperr_card_movies_caption":         &c.WrapperrCardMoviesCaption,
		"wrapperr_card_movies_feature":         &c.WrapperrCardMoviesFeature,
		"wrapperr_card_movies_feature_text":    &c.WrapperrCardMoviesFeatureText,
		"wrapperr_card_movies_finish":          &c.WrapperrCardMoviesFinish,
		"wrapperr_card_movies_age":             &c.WrapperrCardMoviesAge,
		"wrapperr_card_movies_age_value":       &c.WrapperrCardMoviesAgeValue,
		"wrapperr_card_movies_oldest":          &c.WrapperrCardMoviesOldest,
		"wrapperr_card_movies_paused":          &c.WrapperrCardMoviesPaused,
		"wrapperr_card_shows_caption":          &c.WrapperrCardShowsCaption,
		"wrapperr_card_shows_feature":          &c.WrapperrCardShowsFeature,
		"wrapperr_card_shows_feature_text":     &c.WrapperrCardShowsFeatureText,
		"wrapperr_card_shows_unit":             &c.WrapperrCardShowsUnit,
		"wrapperr_card_shows_finished":         &c.WrapperrCardShowsFinished,
		"wrapperr_card_shows_finished_value":   &c.WrapperrCardShowsFinishedValue,
		"wrapperr_card_shows_binge":            &c.WrapperrCardShowsBinge,
		"wrapperr_card_shows_binge_value":      &c.WrapperrCardShowsBingeValue,
		"wrapperr_card_shows_comfort":          &c.WrapperrCardShowsComfort,
		"wrapperr_card_shows_pause":            &c.WrapperrCardShowsPause,
		"wrapperr_card_shows_pause_value":      &c.WrapperrCardShowsPauseValue,
		"wrapperr_card_music_caption":          &c.WrapperrCardMusicCaption,
		"wrapperr_card_music_feature":          &c.WrapperrCardMusicFeature,
		"wrapperr_card_music_feature_text":     &c.WrapperrCardMusicFeatureText,
		"wrapperr_card_music_track":            &c.WrapperrCardMusicTrack,
		"wrapperr_card_music_album":            &c.WrapperrCardMusicAlbum,
		"wrapperr_card_music_time":             &c.WrapperrCardMusicTime,
		"wrapperr_card_clock_lead":             &c.WrapperrCardClockLead,
		"wrapperr_card_clock_caption":          &c.WrapperrCardClockCaption,
		"wrapperr_card_clock_window":           &c.WrapperrCardClockWindow,
		"wrapperr_card_clock_block":            &c.WrapperrCardClockBlock,
		"wrapperr_card_clock_legend_window":    &c.WrapperrCardClockLegendWindow,
		"wrapperr_card_clock_legend_peak":      &c.WrapperrCardClockLegendPeak,
		"wrapperr_card_habits_big":             &c.WrapperrCardHabitsBig,
		"wrapperr_card_habits_caption":         &c.WrapperrCardHabitsCaption,
		"wrapperr_card_habits_split":           &c.WrapperrCardHabitsSplit,
		"wrapperr_card_habits_weekdays":        &c.WrapperrCardHabitsWeekdays,
		"wrapperr_card_habits_weekend":         &c.WrapperrCardHabitsWeekend,
		"wrapperr_card_habits_months":          &c.WrapperrCardHabitsMonths,
		"wrapperr_card_habits_topday":          &c.WrapperrCardHabitsTopday,
		"wrapperr_card_habits_topday_value":    &c.WrapperrCardHabitsTopdayValue,
		"wrapperr_card_habits_streak":          &c.WrapperrCardHabitsStreak,
		"wrapperr_card_habits_streak_value":    &c.WrapperrCardHabitsStreakValue,
		"wrapperr_card_habits_quiet":           &c.WrapperrCardHabitsQuiet,
		"wrapperr_card_ego_lead":               &c.WrapperrCardEgoLead,
		"wrapperr_card_ego_name":               &c.WrapperrCardEgoName,
		"wrapperr_card_ego_caption":            &c.WrapperrCardEgoCaption,
		"wrapperr_card_ego_quip":               &c.WrapperrCardEgoQuip,
		"wrapperr_card_ego_rewatcher":          &c.WrapperrCardEgoRewatcher,
		"wrapperr_card_ego_rewatcher_value":    &c.WrapperrCardEgoRewatcherValue,
		"wrapperr_card_ego_finished":           &c.WrapperrCardEgoFinished,
		"wrapperr_card_ego_finished_value":     &c.WrapperrCardEgoFinishedValue,
		"wrapperr_card_requests_caption":       &c.WrapperrCardRequestsCaption,
		"wrapperr_card_requests_movies":        &c.WrapperrCardRequestsMovies,
		"wrapperr_card_requests_shows":         &c.WrapperrCardRequestsShows,
		"wrapperr_card_requests_pending":       &c.WrapperrCardRequestsPending,
		"wrapperr_card_requests_reality":       &c.WrapperrCardRequestsReality,
		"wrapperr_card_requests_reality_value": &c.WrapperrCardRequestsRealityValue,
		"wrapperr_card_requests_fastest":       &c.WrapperrCardRequestsFastest,
		"wrapperr_card_requests_slowest":       &c.WrapperrCardRequestsSlowest,
		"wrapperr_card_requests_crowd":         &c.WrapperrCardRequestsCrowd,
		"wrapperr_card_requests_crowd_value":   &c.WrapperrCardRequestsCrowdValue,
		"wrapperr_card_server_caption":         &c.WrapperrCardServerCaption,
		"wrapperr_card_server_detail":          &c.WrapperrCardServerDetail,
		"wrapperr_card_server_movies":          &c.WrapperrCardServerMovies,
		"wrapperr_card_server_shows":           &c.WrapperrCardServerShows,
		"wrapperr_card_server_gem":             &c.WrapperrCardServerGem,
		"wrapperr_card_server_gem_value":       &c.WrapperrCardServerGemValue,
		"wrapperr_card_server_rank":            &c.WrapperrCardServerRank,
		"wrapperr_card_server_rank_value":      &c.WrapperrCardServerRankValue,
		"wrapperr_share_link_title":            &c.WrapperrShareLinkTitle,
		"wrapperr_share_link_copy":             &c.WrapperrShareLinkCopy,
		"wrapperr_share_link_open":             &c.WrapperrShareLinkOpen,
		"wrapperr_share_link_delete":           &c.WrapperrShareLinkDelete,
		"wrapperr_share_link_delete_confirm":   &c.WrapperrShareLinkDeleteConfirm,
		"wrapperr_share_link_copied":           &c.WrapperrShareLinkCopied,
		"wrapperr_share_link_copy_failed":      &c.WrapperrShareLinkCopyFailed,
		"wrapperr_share_card":                  &c.WrapperrShareCard,
		"wrapperr_share_card_failed":           &c.WrapperrShareCardFailed,
		"wrapperr_share_card_title":            &c.WrapperrShareCardTitle,
		"wrapperr_share_card_time":             &c.WrapperrShareCardTime,
		"wrapperr_share_card_movie":            &c.WrapperrShareCardMovie,
		"wrapperr_share_card_show":             &c.WrapperrShareCardShow,
		"wrapperr_share_card_movies":           &c.WrapperrShareCardMovies,
		"wrapperr_share_card_shows":            &c.WrapperrShareCardShows,
		"wrapperr_share_card_artist":           &c.WrapperrShareCardArtist,
		"wrapperr_share_card_habit":            &c.WrapperrShareCardHabit,
		"wrapperr_share_card_streak":           &c.WrapperrShareCardStreak,
		"wrapperr_share_card_streak_value":     &c.WrapperrShareCardStreakValue,
	}
}

// PageText returns the page-text fields keyed by JSON name. The front page
// gets them in the version reply, before any statistics are loaded; share
// links use them too, so links made before a field existed still get it.
func (c WrapperrCustomize) PageText() map[string]string {
	text := map[string]string{}
	for name, field := range c.pageTextFields() {
		text[name] = *field
	}
	return text
}

// FillEmptyPageText sets every empty page-text field to its default.
func (c *WrapperrCustomize) FillEmptyPageText(defaults WrapperrCustomize) {
	defaultFields := defaults.pageTextFields()
	for name, field := range c.pageTextFields() {
		if *field == "" {
			*field = *defaultFields[name]
		}
	}
}

type MovieBirthDecadeResult struct {
	NostalgiaPeakYear    int
	EstimatedBirthYear   int
	EstimatedAge         int
	EstimatedBirthDecade string
	TotalMoviesAnalyzed  int
	TotalWeightedMinutes int
	RawYearDistribution  map[string]float64 // Raw weights for visualization
	Error                bool
	ErrorMessage         string
}

type ShowBirthDecadeResult struct {
	NostalgiaPeakYear    int
	EstimatedBirthYear   int
	EstimatedAge         int
	EstimatedBirthDecade string
	TotalShowsAnalyzed   int
	TotalWeightedMinutes int
	RawYearDistribution  map[string]float64 // Raw weights for visualization
	Error                bool
	ErrorMessage         string
}

type WrapperrVersion struct {
	WrapperrVersion              string            `json:"wrapperr_version"`
	ApplicationName              string            `json:"application_name"`
	PlexAuth                     bool              `json:"plex_auth"`
	WrapperrFrontPageTitle       string            `json:"wrapperr_front_page_title"`
	WrapperrFrontPageSubtitle    string            `json:"wrapperr_front_page_subtitle"`
	WrapperrFrontPageSearchTitle string            `json:"wrapperr_front_page_search_title"`
	WrapperrText                 map[string]string `json:"wrapperr_text"`
	WrapperrRoot                 string            `json:"wrapperr_root"`
	ClientKey                    string            `json:"client_key"`
	WrapperrConfigured           bool              `json:"wrapperr_configured"`
	WrappedTheme                 WrapperrTheme     `json:"wrapped_theme"`
	BasicAuth                    bool              `json:"basic_auth"`
	PlexPublicURL                string            `json:"plex_public_url,omitempty"`
	UserSession                  bool              `json:"user_session"`
	ComingSoon                   bool              `json:"coming_soon"`
	Message                      string            `json:"message"`
	Error                        bool              `json:"error"`
}

// WrapperrCustomizeActivity holds the settings and page text of the activity
// section (when and how often the user watched). It is embedded in
// WrapperrCustomize, so its fields sit flat in the JSON like all the others.
type WrapperrCustomizeActivity struct {
	GetUserActivityStats                             bool   `json:"get_user_activity_stats"`
	GetUserActivityStatsShowPersonality              bool   `json:"get_user_activity_stats_show_personality"`
	GetUserActivityStatsShowBusiestDay               bool   `json:"get_user_activity_stats_show_busiest_day"`
	GetUserActivityStatsShowWeekday                  bool   `json:"get_user_activity_stats_show_weekday"`
	GetUserActivityStatsShowStreak                   bool   `json:"get_user_activity_stats_show_streak"`
	GetUserActivityStatsShowSitting                  bool   `json:"get_user_activity_stats_show_sitting"`
	GetUserActivityStatsShowRewatched                bool   `json:"get_user_activity_stats_show_rewatched"`
	GetUserActivityStatsShowFirstLast                bool   `json:"get_user_activity_stats_show_first_last"`
	GetUserActivityStatsShowMonths                   bool   `json:"get_user_activity_stats_show_months"`
	GetUserActivityStatsTitle                        string `json:"get_user_activity_stats_title"`
	GetUserActivityStatsSubtitle                     string `json:"get_user_activity_stats_subtitle"`
	GetUserActivityStatsSubsubtitle                  string `json:"get_user_activity_stats_subsubtitle"`
	GetUserActivityStatsPersonalityTitle             string `json:"get_user_activity_stats_personality_title"`
	GetUserActivityStatsPersonalityNightOwl          string `json:"get_user_activity_stats_personality_night_owl"`
	GetUserActivityStatsPersonalityNightOwlSubtitle  string `json:"get_user_activity_stats_personality_night_owl_subtitle"`
	GetUserActivityStatsPersonalityEarlyBird         string `json:"get_user_activity_stats_personality_early_bird"`
	GetUserActivityStatsPersonalityEarlyBirdSubtitle string `json:"get_user_activity_stats_personality_early_bird_subtitle"`
	GetUserActivityStatsPersonalityDaytime           string `json:"get_user_activity_stats_personality_daytime"`
	GetUserActivityStatsPersonalityDaytimeSubtitle   string `json:"get_user_activity_stats_personality_daytime_subtitle"`
	GetUserActivityStatsPersonalityPrimeTime         string `json:"get_user_activity_stats_personality_prime_time"`
	GetUserActivityStatsPersonalityPrimeTimeSubtitle string `json:"get_user_activity_stats_personality_prime_time_subtitle"`
	GetUserActivityStatsPersonalityWeekend           string `json:"get_user_activity_stats_personality_weekend"`
	GetUserActivityStatsPersonalityWeekendSubtitle   string `json:"get_user_activity_stats_personality_weekend_subtitle"`
	GetUserActivityStatsBusiestDayTitle              string `json:"get_user_activity_stats_busiest_day_title"`
	GetUserActivityStatsBusiestDaySubtitle           string `json:"get_user_activity_stats_busiest_day_subtitle"`
	GetUserActivityStatsWeekdayTitle                 string `json:"get_user_activity_stats_weekday_title"`
	GetUserActivityStatsWeekdaySubtitle              string `json:"get_user_activity_stats_weekday_subtitle"`
	GetUserActivityStatsStreakTitle                  string `json:"get_user_activity_stats_streak_title"`
	GetUserActivityStatsStreakSubtitle               string `json:"get_user_activity_stats_streak_subtitle"`
	GetUserActivityStatsStreakTitleOne               string `json:"get_user_activity_stats_streak_title_one"`
	GetUserActivityStatsStreakSubtitleOne            string `json:"get_user_activity_stats_streak_subtitle_one"`
	GetUserActivityStatsTimeTitle                    string `json:"get_user_activity_stats_time_title"`
	GetUserActivityStatsTimeSubtitle                 string `json:"get_user_activity_stats_time_subtitle"`
	GetUserActivityStatsTimeSubsubtitle              string `json:"get_user_activity_stats_time_subsubtitle"`
	GetUserActivityStatsTimeMovies                   string `json:"get_user_activity_stats_time_movies"`
	GetUserActivityStatsTimeShows                    string `json:"get_user_activity_stats_time_shows"`
	GetUserActivityStatsTimeMusic                    string `json:"get_user_activity_stats_time_music"`
	GetUserActivityStatsClockTitle                   string `json:"get_user_activity_stats_clock_title"`
	GetUserActivityStatsClockSubtitle                string `json:"get_user_activity_stats_clock_subtitle"`
	GetUserActivityStatsClockMovie                   string `json:"get_user_activity_stats_clock_movie"`
	GetUserActivityStatsClockShow                    string `json:"get_user_activity_stats_clock_show"`
	GetUserActivityStatsRank                         string `json:"get_user_activity_stats_rank"`
	GetUserActivityStatsEgoTitle                     string `json:"get_user_activity_stats_ego_title"`
	GetUserActivityStatsEgoSubtitle                  string `json:"get_user_activity_stats_ego_subtitle"`
	GetUserActivityStatsEgoGenres                    string `json:"get_user_activity_stats_ego_genres"`
	GetUserActivityStatsEgoFinished                  string `json:"get_user_activity_stats_ego_finished"`
	GetUserActivityStatsEgoPending                   string `json:"get_user_activity_stats_ego_pending"`
	GetUserActivityStatsHiddenGem                    string `json:"get_user_activity_stats_hidden_gem"`
	GetUserActivityStatsMonthsTitle                  string `json:"get_user_activity_stats_months_title"`
	GetUserActivityStatsSittingTitle                 string `json:"get_user_activity_stats_sitting_title"`
	GetUserActivityStatsSittingSubtitle              string `json:"get_user_activity_stats_sitting_subtitle"`
	GetUserActivityStatsFirstLastTitle               string `json:"get_user_activity_stats_first_last_title"`
	GetUserActivityStatsFirstLastSubtitle            string `json:"get_user_activity_stats_first_last_subtitle"`
	GetUserActivityStatsRewatchedTitle               string `json:"get_user_activity_stats_rewatched_title"`
	GetUserActivityStatsRewatchedSubtitle            string `json:"get_user_activity_stats_rewatched_subtitle"`
}

type WrapperrFunctions struct {
	WrapperrCustomize WrapperrCustomize `json:"wrapperr_customize"`
	WrapperrVersion   string            `json:"wrapperr_version"`
	PlexAuth          bool              `json:"plex_auth"`
	CreateShareLinks  bool              `json:"create_share_links"`
}

type GetLoginURL struct {
	HomeURL string `json:"home_url"`
}

type SearchWrapperrRequest struct {
	PlexIdentity string `json:"plex_identity"`
}

type CacheWrapperrRequest struct {
	CacheLimit int `json:"cache_limit"`
}

type WrapperrDay struct {
	Date            string          `json:"date"`
	Data            []TautulliEntry `json:"data"`
	DataComplete    bool            `json:"data_complete"`
	TautulliServers []string        `json:"tautulli_servers"`
}

type WrapperrYearUserEntry struct {
	FriendlyName     string `json:"friendly_name"`
	GrandparentTitle string `json:"grandparent_title"`
	OriginalTitle    string `json:"original_title"`
	ParentTitle      string `json:"parent_title"`
	PausedCounter    int    `json:"paused_counter"`
	Title            string `json:"title"`
	User             string `json:"user"`
	UserID           int    `json:"user_id"`
	Year             int    `json:"year"`
	Plays            int    `json:"plays"`
	DurationMovies   int    `json:"duration_movies"`
	DurationShows    int    `json:"duration_shows"`
	DurationArtists  int    `json:"duration_artists"`
	Duration         int    `json:"duration"`
}

type WrapperrStatisticsReply struct {
	Error     bool                   `json:"error"`
	Date      string                 `json:"date"`
	Message   string                 `json:"message"`
	User      WrapperrStatisticsUser `json:"user"`
	YearStats struct {
		YearMovies struct {
			Data struct {
				MoviesDuration []TautulliEntry `json:"movies_duration"`
				MoviesPlays    []TautulliEntry `json:"movies_plays"`
				MovieDuration  int             `json:"movie_duration"`
				MoviePlays     int             `json:"movie_plays"`
			} `json:"data"`
			Message string `json:"message"`
			Error   bool   `json:"error"`
		} `json:"year_movies"`
		YearShows struct {
			Data struct {
				ShowsDuration []TautulliEntry `json:"shows_duration"`
				ShowsPlays    []TautulliEntry `json:"shows_plays"`
				ShowDuration  int             `json:"show_duration"`
				ShowPlays     int             `json:"show_plays"`
			} `json:"data"`
			Message string `json:"message"`
			Error   bool   `json:"error"`
		} `json:"year_shows"`
		YearMusic struct {
			Data struct {
				ArtistsDuration []TautulliEntry `json:"artists_duration"`
				ArtistsPlays    []TautulliEntry `json:"artists_plays"`
				MusicDuration   int             `json:"music_duration"`
				MusicPlays      int             `json:"music_plays"`
			} `json:"data"`
			Message string `json:"message"`
			Error   bool   `json:"error"`
		} `json:"year_music"`
		YearUsers struct {
			Data struct {
				UsersDuration []WrapperrYearUserEntry `json:"users_duration"`
				UsersPlays    []WrapperrYearUserEntry `json:"users_plays"`

				// The viewer's place by time watched among everyone on the
				// server (1 is first), and how many people watched. Zero
				// when the viewer is not in the list.
				UserRank  int `json:"user_rank"`
				UserCount int `json:"user_count"`

				// The viewer's most played title that nobody else played.
				HiddenGem WrapperrHiddenGem `json:"hidden_gem"`
			} `json:"data"`
			Message string `json:"message"`
			Error   bool   `json:"error"`
		} `json:"year_users"`
	} `json:"year_stats"`
	// Request statistics from Seerr; absent when Seerr is off or the user has no requests.
	Seerr *SeerrStats `json:"seerr,omitempty"`
}

type WrapperrStatisticsUser struct {
	Name         string `json:"name"`
	FriendlyName string `json:"friendlyname"`
	ID           int    `json:"id"`
	UserMovies   struct {
		Data struct {
			MoviesDuration      []TautulliEntry `json:"movies_duration"`
			MoviesPlays         []TautulliEntry `json:"movies_plays"`
			UserMovieMostPaused struct {
				Title              string `json:"title"`
				Year               int    `json:"year"`
				Plays              int    `json:"plays"`
				Duration           int    `json:"duration"`
				PausedCounter      int    `json:"paused_counter"`
				Thumb              string `json:"thumb"`
				RatingKey          int    `json:"rating_key"`
				TautulliServerHash string `json:"tautulli_server_hash"`
			} `json:"user_movie_most_paused"`
			UserMovieFinishingPercent float64 `json:"user_movie_finishing_percent"`
			UserMovieOldest           struct {
				Title              string `json:"title"`
				Year               int    `json:"year"`
				Plays              int    `json:"plays"`
				Duration           int    `json:"duration"`
				PausedCounter      int    `json:"paused_counter"`
				Error              bool   `json:"error"`
				Thumb              string `json:"thumb"`
				RatingKey          int    `json:"rating_key"`
				TautulliServerHash string `json:"tautulli_server_hash"`
			} `json:"user_movie_oldest"`
			UserMovieBirthDecade struct {
				NostalgiaPeakYear    int                `json:"nostalgia_peak_year"`
				EstimatedBirthYear   int                `json:"estimated_birth_year"`
				EstimatedAge         int                `json:"estimated_age"`
				EstimatedBirthDecade string             `json:"estimated_birth_decade"`
				TotalMoviesAnalyzed  int                `json:"total_movies_analyzed"`
				TotalWeightedMinutes int                `json:"total_weighted_minutes"`
				RawYearDistribution  map[string]float64 `json:"raw_year_distribution"`
				Error                bool               `json:"error"`
				ErrorMessage         string             `json:"error_message"`
			} `json:"user_movie_birth_decade"`
			MovieDuration int `json:"movie_duration"`
			MoviePlays    int `json:"movie_plays"`
		} `json:"data"`
		Message string `json:"message"`
		Error   bool   `json:"error"`
	} `json:"user_movies"`
	UserShows struct {
		Data struct {
			ShowsDuration          []TautulliEntry `json:"shows_duration"`
			ShowsPlays             []TautulliEntry `json:"shows_plays"`
			EpisodeDurationLongest struct {
				Title              string `json:"title"`
				ParentTitle        string `json:"parent_title"`
				GrandparentTitle   string `json:"grandparent_title"`
				Duration           int    `json:"duration"`
				Plays              int    `json:"plays"`
				Error              bool   `json:"error"`
				Thumb              string `json:"thumb"`
				RatingKey          int    `json:"rating_key"`
				TautulliServerHash string `json:"tautulli_server_hash"`
			} `json:"episode_duration_longest"`
			UserShowBirthDecade struct {
				NostalgiaPeakYear    int                `json:"nostalgia_peak_year"`
				EstimatedBirthYear   int                `json:"estimated_birth_year"`
				EstimatedAge         int                `json:"estimated_age"`
				EstimatedBirthDecade string             `json:"estimated_birth_decade"`
				TotalShowsAnalyzed   int                `json:"total_shows_analyzed"`
				TotalWeightedMinutes int                `json:"total_weighted_minutes"`
				RawYearDistribution  map[string]float64 `json:"raw_year_distribution"`
				Error                bool               `json:"error"`
				ErrorMessage         string             `json:"error_message"`
			} `json:"user_show_birth_decade"`
			ShowDuration int               `json:"show_duration"`
			ShowPlays    int               `json:"show_plays"`
			EpisodeCount int               `json:"episode_count"`
			ShowBuddy    WrapperrShowBuddy `json:"show_buddy"`
		} `json:"data"`
		Message string `json:"message"`
		Error   bool   `json:"error"`
	} `json:"user_shows"`
	UserMusic struct {
		Data struct {
			TracksDuration  []TautulliEntry `json:"tracks_duration"`
			TracksPlays     []TautulliEntry `json:"tracks_plays"`
			AlbumsDuration  []TautulliEntry `json:"albums_duration"`
			AlbumsPlays     []TautulliEntry `json:"albums_plays"`
			UserAlbumOldest struct {
				ParentTitle      string `json:"parent_title"`
				GrandparentTitle string `json:"grandparent_title"`
				Year             int    `json:"year"`
				Plays            int    `json:"plays"`
				Duration         int    `json:"duration"`
				Error            bool   `json:"error"`
			} `json:"user_album_oldest"`
			ArtistsDuration []TautulliEntry `json:"artists_duration"`
			ArtistsPlays    []TautulliEntry `json:"artists_plays"`
			TrackDuration   int             `json:"track_duration"`
			TrackPlays      int             `json:"track_plays"`
		} `json:"data"`
		Message string `json:"message"`
		Error   bool   `json:"error"`
	} `json:"user_music"`
	UserActivity WrapperrActivityReply `json:"user_activity"`
}

type WrapperrShowBuddy struct {
	Message       string `json:"message"`
	Error         bool   `json:"error"`
	BuddyName     string `json:"buddy_name"`
	BuddyID       int    `json:"buddy_id"`
	BuddyDuration int    `json:"buddy_duration"`
	BuddyFound    bool   `json:"buddy_found"`
}

type WrapperrLogLine struct {
	Date    string `json:"date"`
	Time    string `json:"time"`
	Message string `json:"message"`
}

type WrapperrLogLineReply struct {
	Message string            `json:"message"`
	Error   bool              `json:"error"`
	Data    []WrapperrLogLine `json:"data"`
	Limit   int               `json:"limit"`
}

type Timezones struct {
	Timezones []string `json:"timezones"`
}

// WrapperrActivityReply holds when and how often a user watched, built from the
// start time of every play in the wrapped period (see modules/activity.go).
type WrapperrActivityReply struct {
	Data    WrapperrActivityStats `json:"data"`
	Message string                `json:"message"`
	Error   bool                  `json:"error"`
}

type WrapperrActivityStats struct {
	TotalPlays    int `json:"total_plays"`
	TotalDuration int `json:"total_duration"`
	ActiveDays    int `json:"active_days"`

	// Personality is one of night_owl, early_bird, daytime, prime_time or
	// weekend_warrior. PeakHour (0-23) is the hour with the most watching.
	Personality  string  `json:"personality"`
	PeakHour     int     `json:"peak_hour"`
	WeekendShare float64 `json:"weekend_share"`

	// Seconds watched per hour of the day (24 values) and per weekday
	// (7 values, Monday first), in the configured time zone.
	// Seconds per medium, and the hour-of-day split for movies and episodes,
	// so the page can tell "movie o'clock" from "show o'clock".
	MovieDuration     int   `json:"movie_duration"`
	ShowDuration      int   `json:"show_duration"`
	MusicDuration     int   `json:"music_duration"`
	MovieHourDuration []int `json:"movie_hour_duration"`
	ShowHourDuration  []int `json:"show_hour_duration"`

	HourDuration     []int `json:"hour_duration"`
	WeekdayDuration  []int `json:"weekday_duration"`
	FavouriteWeekday int   `json:"favourite_weekday"`

	BusiestDay    WrapperrActivityDay    `json:"busiest_day"`
	LongestStreak WrapperrActivityStreak `json:"longest_streak"`

	// One entry per calendar month of the period, oldest first. Month is
	// "YYYY-MM".
	Months       []WrapperrActivityMonth `json:"months"`
	BusiestMonth string                  `json:"busiest_month"`

	// The longest run of plays with at most half an hour between them, the
	// first and last play of the period, and the movie or episode played most
	// often. Empty (zero plays, empty title) when there is nothing to show.
	LongestSitting WrapperrActivitySitting `json:"longest_sitting"`
	FirstPlay      WrapperrActivityPlay    `json:"first_play"`
	LastPlay       WrapperrActivityPlay    `json:"last_play"`
	MostRewatched  WrapperrActivityRewatch `json:"most_rewatched"`

	// Episode habits, empty (no title) when there is nothing to show.
	TopBinge     WrapperrActivityBinge `json:"top_binge"`
	ComfortShow  WrapperrActivityShow  `json:"comfort_show"`
	LongestPause WrapperrActivityPause `json:"longest_pause"`

	// The "alter ego" card: top genres by time watched, and the shows watched
	// to the last episode. They come from Tautulli metadata that is fetched in
	// the background, so GenresComplete is false until every title is known.
	Genres         []WrapperrActivityGenre  `json:"genres"`
	GenresComplete bool                     `json:"genres_complete"`
	FinishedShows  WrapperrActivityFinished `json:"finished_shows"`
}

type WrapperrActivityGenre struct {
	Genre   string  `json:"genre"`
	Seconds int     `json:"seconds"`
	Share   float64 `json:"share"`
}

type WrapperrActivityFinished struct {
	Count  int      `json:"count"`
	Titles []string `json:"titles"`
}

// WrapperrActivityBinge is the most episodes of one show in one calendar day.
type WrapperrActivityBinge struct {
	Title    string `json:"title"`
	Date     string `json:"date"`
	Episodes int    `json:"episodes"`
}

// WrapperrActivityShow is the show watched on the most different days.
type WrapperrActivityShow struct {
	Title string `json:"title"`
	Days  int    `json:"days"`
}

// WrapperrActivityPause is the longest gap between two days of watching the
// same show: Days between From and To (both "YYYY-MM-DD").
type WrapperrActivityPause struct {
	Title string `json:"title"`
	Days  int    `json:"days"`
	From  string `json:"from"`
	To    string `json:"to"`
}

type WrapperrActivitySitting struct {
	Date     string `json:"date"`
	Duration int    `json:"duration"`
	Plays    int    `json:"plays"`
}

type WrapperrActivityPlay struct {
	Title string `json:"title"`
	Date  string `json:"date"`
}

type WrapperrActivityRewatch struct {
	Title string `json:"title"`
	Plays int    `json:"plays"`
}

type WrapperrActivityDay struct {
	Date     string `json:"date"`
	Duration int    `json:"duration"`
	Plays    int    `json:"plays"`
}

type WrapperrActivityStreak struct {
	Days  int    `json:"days"`
	Start string `json:"start"`
	End   string `json:"end"`
}

type WrapperrActivityMonth struct {
	Month    string `json:"month"`
	Duration int    `json:"duration"`
	Plays    int    `json:"plays"`
}

// WrapperrTheme is the look of the public pages, read from a theme folder in
// web/assets/themes/ (see the README there). Paths are relative to web/.
type WrapperrTheme struct {
	ID              string   `json:"id"`
	Name            string   `json:"name"`
	Description     string   `json:"description"`
	Stylesheets     []string `json:"stylesheets"`
	Backdrop        bool     `json:"backdrop"`
	Snow            bool     `json:"snow"`
	BackgroundImage string   `json:"background_image"`
}

type WrapperrHiddenGem struct {
	Title string `json:"title"`
	Plays int    `json:"plays"`
}
