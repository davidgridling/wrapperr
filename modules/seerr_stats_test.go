package modules

import (
	"errors"
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/models"
)

func seerrReq(status int, mediaType string, tmdb int, created string, plexID int) models.SeerrRequest {
	r := models.SeerrRequest{Status: status, CreatedAt: created, Type: mediaType}
	r.Media.MediaType = mediaType
	r.Media.TmdbID = tmdb
	r.RequestedBy.PlexID = plexID
	return r
}

func TestSeerrUserRequestsMatching(t *testing.T) {
	from := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
	to := time.Date(2026, 12, 31, 0, 0, 0, 0, time.UTC)
	a := seerrReq(2, "movie", 1, "2026-03-01T10:00:00.000Z", 7)
	b := seerrReq(2, "movie", 2, "2026-03-01T10:00:00.000Z", 8)
	old := seerrReq(2, "movie", 3, "2025-03-01T10:00:00.000Z", 7)
	a.RequestedBy.Email = "me@example.com"
	b.RequestedBy.Email = ""
	reqs := []models.SeerrRequest{a, b, old}

	if got := seerrUserRequests(reqs, 7, "", true, from, to); len(got) != 1 || got[0].Media.TmdbID != 1 {
		t.Fatalf("plex id match + window: %+v", got)
	}
	if got := seerrUserRequests(reqs, 0, "", true, from, to); len(got) != 0 {
		t.Fatal("user id 0 must not match")
	}
	if got := seerrUserRequests(reqs, 7, " ME@example.com ", false, from, to); len(got) != 1 {
		t.Fatalf("email match: %+v", got)
	}
	// An empty email must not match Seerr users that have none.
	if got := seerrUserRequests(reqs, 7, "", false, from, to); len(got) != 0 {
		t.Fatal("empty email matched")
	}
}

func TestSeerrComputeStats(t *testing.T) {
	now := time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)
	created := time.Date(2026, 3, 1, 22, 0, 0, 0, time.UTC) // a Sunday, 22:00
	cu := int(created.Unix())

	titles := map[int]struct {
		title string
		year  int
	}{1: {"Dune", 2021}, 2: {"Severance", 2022}, 3: {"Nobody Watched", 2020}, 4: {"Waiting", 2020}}
	resolve := func(mediaType string, id int) (string, int, error) {
		if tt, ok := titles[id]; ok {
			return tt.title, tt.year, nil
		}
		return "", 0, errors.New("no")
	}

	movie := seerrReq(2, "movie", 1, created.Format(time.RFC3339), 7)
	movie.Is4K = true
	show := seerrReq(2, "tv", 2, created.Format(time.RFC3339), 7)
	show.Seasons = make([]struct {
		SeasonNumber int `json:"seasonNumber"`
	}, 3)
	unwatched := seerrReq(2, "movie", 3, created.Format(time.RFC3339), 7)
	pending := seerrReq(1, "movie", 4, created.Format(time.RFC3339), 7)
	declined := seerrReq(3, "movie", 5, created.Format(time.RFC3339), 7)
	mine := []models.SeerrRequest{movie, show, unwatched, pending, declined}

	days := []models.WrapperrDay{{Data: []models.TautulliEntry{
		// Own play before the request: ignored. Remake from 1984: ignored.
		{MediaType: "movie", Title: "Dune", Year: 2021, UserID: 7, Date: cu - 100},
		{MediaType: "movie", Title: "Dune", Year: 1984, UserID: 9, Date: cu + 10},
		// Others watch it two hours later, one of them twice.
		{MediaType: "movie", Title: "Dune", Year: 2021, UserID: 9, Date: cu + 7200},
		{MediaType: "movie", Title: "Dune", Year: 2021, UserID: 9, Date: cu + 8000},
		{MediaType: "movie", Title: "dune!", Year: 2021, UserID: 10, Date: cu + 9000},
		// Episodes count for the requested show.
		{MediaType: "episode", GrandparentTitle: "Severance", UserID: 7, Date: cu + 3*24*3600},
	}}}

	stats := seerrComputeStats(mine, days, 7, resolve, time.UTC, now)

	if stats.Total != 5 || stats.Movies != 4 || stats.Shows != 1 || stats.FourK != 1 {
		t.Fatalf("counts: %+v", stats)
	}
	if stats.Pending != 1 || stats.Declined != 1 || stats.Approved != 3 {
		t.Fatalf("status counts: %+v", stats)
	}
	if stats.BusiestHour != 22 || stats.BusiestWeekday != int(time.Sunday) {
		t.Fatalf("busiest: %d %d", stats.BusiestHour, stats.BusiestWeekday)
	}
	if stats.OthersPlays != 3 || stats.OthersViewers != 2 || stats.TopRequest.Title != "Dune" {
		t.Fatalf("others: %+v", stats)
	}
	if stats.FastestWatch.Title != "Dune" || stats.FastestWatch.Value != 2 {
		t.Fatalf("fastest: %+v", stats.FastestWatch)
	}
	if stats.SlowestWatch.Title != "Severance" || stats.SlowestWatch.Value != 72 {
		t.Fatalf("slowest: %+v", stats.SlowestWatch)
	}
	if stats.Unwatched != 1 || stats.LongestUnwatched.Title != "Nobody Watched" {
		t.Fatalf("unwatched: %+v", stats)
	}
	if stats.LongestPending.Title != "Waiting" || stats.LongestPending.Value != 274 {
		t.Fatalf("pending: %+v", stats.LongestPending)
	}
	if stats.SeasonBinger.Title != "Severance" || stats.SeasonBinger.Value != 3 {
		t.Fatalf("seasons: %+v", stats.SeasonBinger)
	}
}

func TestSeerrYearFits(t *testing.T) {
	cases := []struct {
		mediaType string
		requested int
		play      int
		want      bool
	}{
		{"movie", 2021, 2021, true},
		{"movie", 2021, 2022, true},
		{"movie", 2021, 1984, false},
		{"movie", 2021, 2024, false},
		{"movie", 0, 1984, true}, // unknown year: no information
		{"movie", 2021, 0, true},
		// Episodes cannot predate the show; later years are normal.
		{"tv", 2005, 2012, true},
		{"tv", 2005, 2004, true}, // slack for the year the show started
		{"tv", 2005, 2001, false},
		{"tv", 0, 2001, true},
	}
	for _, c := range cases {
		if got := seerrYearFits(c.mediaType, c.requested, c.play); got != c.want {
			t.Errorf("%s requested %d play %d: got %v, want %v", c.mediaType, c.requested, c.play, got, c.want)
		}
	}
}

func TestSeerrPlaysWithEmptyTitlesAreNotMatched(t *testing.T) {
	days := []models.WrapperrDay{{Data: []models.TautulliEntry{
		{MediaType: "movie", Title: "!!!", UserID: 9, Date: 100},
		{MediaType: "episode", GrandparentTitle: "...", UserID: 9, Date: 100},
		{MediaType: "movie", Title: "Amélie", UserID: 9, Date: 100},
		{MediaType: "movie", Title: "千と千尋の神隠し", UserID: 9, Date: 100},
	}}}
	index := seerrIndexPlays(days)
	if len(index) != 2 {
		t.Fatalf("index: %v", index)
	}
	if len(index["movie|"]) != 0 || len(index["tv|"]) != 0 {
		t.Fatal("empty keys were indexed")
	}
	// Titles in other scripts still match.
	if len(index["movie|"+seerrNormalizeTitle("千と千尋の神隠し")]) != 1 {
		t.Fatal("non-Latin title lost")
	}
}

func TestSeerrComputeStatsDoesNotCallAPunctuationTitleUnwatched(t *testing.T) {
	now := time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)
	req := seerrReq(2, "movie", 1, "2026-03-01T10:00:00Z", 7)
	resolve := func(string, int) (string, int, error) { return "!!!", 2020, nil }

	stats := seerrComputeStats([]models.SeerrRequest{req}, nil, 7, resolve, time.UTC, now)
	if stats.Total != 1 || stats.Unwatched != 0 {
		t.Fatalf("%+v", stats)
	}
}

func TestSeerrComputeStatsSkipsPlaysFromAnOlderShowWithTheSameTitle(t *testing.T) {
	now := time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC)
	created := time.Date(2026, 3, 1, 10, 0, 0, 0, time.UTC)
	cu := int(created.Unix())
	req := seerrReq(2, "tv", 1, created.Format(time.RFC3339), 7)
	resolve := func(string, int) (string, int, error) { return "The Office", 2005, nil }

	days := []models.WrapperrDay{{Data: []models.TautulliEntry{
		{MediaType: "episode", GrandparentTitle: "The Office", Year: 2001, UserID: 9, Date: cu + 10},
	}}}
	stats := seerrComputeStats([]models.SeerrRequest{req}, days, 7, resolve, time.UTC, now)
	if stats.OthersPlays != 0 || stats.Unwatched != 1 {
		t.Fatalf("older show counted: %+v", stats)
	}
}

func TestSeerrTopGenre(t *testing.T) {
	old := seerrGenreLookup
	defer func() { seerrGenreLookup = old }()
	seerrGenreLookup = func(mediaType string, tmdbID int) []string {
		if tmdbID == 3 {
			return []string{"Comedy"}
		}
		return []string{"Drama", "Comedy"}
	}
	reqs := []models.SeerrRequest{
		seerrReq(models.SeerrRequestPending, "movie", 1, "2024-02-01T10:00:00Z", 7),
		seerrReq(models.SeerrRequestPending, "movie", 2, "2024-02-02T10:00:00Z", 7),
		seerrReq(models.SeerrRequestPending, "movie", 3, "2024-02-03T10:00:00Z", 7),
	}
	resolve := func(mediaType string, tmdbID int) (string, int, error) { return "Title", 2020, nil }
	stats := seerrComputeStats(reqs, nil, 7, resolve, time.UTC, time.Date(2024, 3, 1, 0, 0, 0, 0, time.UTC))
	if stats.TopGenre.Title != "Comedy" || stats.TopGenre.Value != 3 {
		t.Fatalf("top genre = %+v, want Comedy x3", stats.TopGenre)
	}
}
