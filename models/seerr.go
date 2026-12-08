package models

// SeerrConfig is the connection to a Seerr (Overseerr/Jellyseerr) server. It
// has the same address fields as TautulliConfig so both go through
// utilities.BuildURL.
type SeerrConfig struct {
	SeerrEnabled bool   `json:"seerr_enabled"`
	SeerrApiKey  string `json:"seerr_apikey"`
	SeerrIP      string `json:"seerr_ip"`
	SeerrPort    int    `json:"seerr_port"`
	SeerrRoot    string `json:"seerr_root"`
	SeerrHttps   bool   `json:"seerr_https"`
}

// Seerr request status values (MediaRequestStatus upstream).
const (
	SeerrRequestPending  = 1
	SeerrRequestApproved = 2
	SeerrRequestDeclined = 3
)

// SeerrRequestsReply is one page of GET /api/v1/request.
type SeerrRequestsReply struct {
	PageInfo struct {
		Pages    int `json:"pages"`
		PageSize int `json:"pageSize"`
		Results  int `json:"results"`
		Page     int `json:"page"`
	} `json:"pageInfo"`
	Results []SeerrRequest `json:"results"`
}

type SeerrRequest struct {
	ID        int    `json:"id"`
	Status    int    `json:"status"`
	CreatedAt string `json:"createdAt"`
	UpdatedAt string `json:"updatedAt"`
	Type      string `json:"type"` // "movie" or "tv"
	Is4K      bool   `json:"is4k"`
	Media     struct {
		TmdbID       int    `json:"tmdbId"`
		MediaType    string `json:"mediaType"`
		Status       int    `json:"status"`
		MediaAddedAt string `json:"mediaAddedAt"`
	} `json:"media"`
	RequestedBy struct {
		ID          int    `json:"id"`
		PlexID      int    `json:"plexId"`
		Email       string `json:"email"`
		DisplayName string `json:"displayName"`
	} `json:"requestedBy"`
	Seasons []struct {
		SeasonNumber int `json:"seasonNumber"`
	} `json:"seasons"`
}

// SeerrMediaDetails is the part of GET /movie/{id} and /tv/{id} that is used:
// requests only carry the TMDB ID, so titles come from here.
type SeerrMediaDetails struct {
	Title        string `json:"title"`        // movies
	Name         string `json:"name"`         // shows
	ReleaseDate  string `json:"releaseDate"`  // movies
	FirstAirDate string `json:"firstAirDate"` // shows
	Genres       []struct {
		Name string `json:"name"`
	} `json:"genres"`
}

// SeerrTitleStat is a title with one number attached (days, hours, seasons, plays).
type SeerrTitleStat struct {
	Title string `json:"title"`
	Value int    `json:"value"`
}

// SeerrStats are the request statistics of one user. They only contain counts
// and the user's own titles, never other users' names, so they need no
// obfuscation and are safe in share links.
type SeerrStats struct {
	Available   bool `json:"available"`
	Total       int  `json:"total"`
	Movies      int  `json:"movies"`
	Shows       int  `json:"shows"`
	FourK       int  `json:"four_k"`
	Approved    int  `json:"approved"`
	Declined    int  `json:"declined"`
	Pending     int  `json:"pending"`
	BusiestHour int  `json:"busiest_hour"` // -1 without requests
	// Weekday as time.Weekday (0 = Sunday), -1 without requests.
	BusiestWeekday int `json:"busiest_weekday"`

	// Value is days waiting.
	LongestPending SeerrTitleStat `json:"longest_pending"`
	// Value is the number of seasons requested at once.
	SeasonBinger SeerrTitleStat `json:"season_binger"`

	// Plays by other users of titles this user requested, after the request.
	OthersPlays   int            `json:"others_plays"`
	OthersViewers int            `json:"others_viewers"`
	TopRequest    SeerrTitleStat `json:"top_request"` // Value is plays by others

	// Hours from request to the first play by anyone.
	FastestWatch SeerrTitleStat `json:"fastest_watch"`
	SlowestWatch SeerrTitleStat `json:"slowest_watch"`

	// Approved requests nobody played. Value of LongestUnwatched is days waiting.
	Unwatched        int            `json:"unwatched"`

	// The genre the user requested most (Value is how many requests).
	TopGenre SeerrTitleStat `json:"top_genre"`

	LongestUnwatched SeerrTitleStat `json:"longest_unwatched"`
}
