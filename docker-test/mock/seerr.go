package main

import (
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"
)

// Seerr mock. Requests refer to the same fictional movies and shows as the
// Tautulli mock (TMDB IDs are 100+index for movies, 200+index for shows), so
// Wrapperr's title match finds plays. The API key picks the scenario like the
// Tautulli mock: "demo" is normal data, "xss" has HTML payloads in titles,
// "redirect" bounces every request, "malformed" answers 200 with HTML.
type seerrServer struct {
	loc *time.Location
}

type seerrSeed struct {
	userID    int
	mediaType string
	tmdbID    int
	daysAgo   int // before now; the hour comes from hour
	hour      int
	status    int
	is4k      bool
	seasons   int
}

func tmdbMovie(i int) int { return 100 + i }
func tmdbShow(i int) int  { return 200 + i }

// Mostly Kari (1002) and Ola (1003), so Plex Auth logins as them have data.
var seerrSeeds = []seerrSeed{
	{1002, "movie", tmdbMovie(9), 200, 22, 2, false, 0},  // The Last Cartographer
	{1002, "movie", tmdbMovie(15), 150, 23, 2, true, 0},  // The Ninth Lighthouse, 4K
	{1002, "tv", tmdbShow(0), 120, 22, 2, false, 3},      // The Lighthouse Keepers, 3 seasons
	{1002, "tv", tmdbShow(5), 90, 21, 2, false, 1},       // Cold Case Fjord
	{1002, "movie", 999, 100, 22, 2, false, 0},           // Not in anyone's history: the graveyard
	{1002, "movie", 998, 60, 10, 3, false, 0},            // declined
	{1002, "movie", 997, 40, 22, 1, false, 0},            // pending
	{1003, "movie", tmdbMovie(12), 180, 20, 2, false, 0}, // Northern Relay
	{1003, "tv", tmdbShow(2), 130, 19, 2, false, 6},      // Tundra Medical, 6 seasons
	{1001, "movie", tmdbMovie(18), 80, 12, 2, true, 0},   // Lumen, 4K
}

func (s *seerrServer) requests(scenario string) []map[string]any {
	now := time.Now().In(s.loc)
	var out []map[string]any
	for i, seed := range seerrSeeds {
		u := userByID(seed.userID)
		created := time.Date(now.Year(), now.Month(), now.Day(), seed.hour, 17, 0, 0, s.loc).AddDate(0, 0, -seed.daysAgo)
		displayName := u.FriendlyName
		if scenario == "xss" {
			displayName = xssFriendly
		}
		var seasons []map[string]any
		for n := 1; n <= seed.seasons; n++ {
			seasons = append(seasons, map[string]any{"seasonNumber": n})
		}
		out = append(out, map[string]any{
			"id": i + 1, "status": seed.status, "type": seed.mediaType, "is4k": seed.is4k,
			"createdAt": created.UTC().Format("2006-01-02T15:04:05.000Z"),
			"updatedAt": created.UTC().Format("2006-01-02T15:04:05.000Z"),
			"media": map[string]any{
				"tmdbId": seed.tmdbID, "mediaType": seed.mediaType, "status": 5,
			},
			"requestedBy": map[string]any{
				"id": seed.userID - 1000, "plexId": seed.userID, "email": u.Email, "displayName": displayName,
			},
			"seasons": seasons,
		})
	}
	return out
}

// details answers /movie/{id} and /tv/{id}.
func (s *seerrServer) details(mediaType string, id int, scenario string) (map[string]any, bool) {
	title, date := "", ""
	switch {
	case mediaType == "movie" && id >= 100 && id < 100+len(movies):
		m := movies[id-100]
		title, date = m.Title, fmt.Sprintf("%d-01-01", m.Year)
	case mediaType == "tv" && id >= 200 && id < 200+len(shows):
		sh := shows[id-200]
		title, date = sh.Title, fmt.Sprintf("%d-01-01", sh.Year)
	case mediaType == "movie" && id == 999:
		title, date = "An Obscure Documentary About Moss", "2020-01-01"
	case mediaType == "movie" && id == 998:
		title, date = "Declined Space Opera", "2023-01-01"
	case mediaType == "movie" && id == 997:
		title, date = "Still Waiting For This One", "2024-01-01"
	default:
		return nil, false
	}
	if scenario == "xss" {
		title = xssify(title)
	}
	if mediaType == "tv" {
		return map[string]any{"id": id, "name": title, "firstAirDate": date, "genres": []map[string]any{{"id": 1, "name": "Drama"}, {"id": id%5 + 2, "name": []string{"Comedy", "Crime", "Sci-Fi", "Thriller", "Documentary"}[id%5]}}}, true
	}
	return map[string]any{"id": id, "title": title, "releaseDate": date, "genres": []map[string]any{{"id": 1, "name": "Drama"}}}, true
}

func (s *seerrServer) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	scenario := r.Header.Get("X-Api-Key")
	if _, ok := scenarioFor(scenario); !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]any{"message": "Unauthorized"})
		return
	}

	switch scenario {
	case "redirect":
		http.Redirect(w, r, "http://"+r.Host+"/__mock/canary/redirect?from=seerr", http.StatusFound)
		return
	case "malformed":
		w.Header().Set("Content-Type", "text/html")
		fmt.Fprintf(w, "<html><body>key was %s</body></html>", scenario)
		return
	}

	path := strings.TrimPrefix(strings.TrimRight(r.URL.Path, "/"), "/api/v1")
	if path == r.URL.Path {
		http.NotFound(w, r)
		return
	}

	switch {
	case path == "/request":
		all := s.requests(scenario)
		take, _ := strconv.Atoi(r.URL.Query().Get("take"))
		skip, _ := strconv.Atoi(r.URL.Query().Get("skip"))
		if take <= 0 {
			take = 20
		}
		if skip > len(all) {
			skip = len(all)
		}
		end := skip + take
		if end > len(all) {
			end = len(all)
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"pageInfo": map[string]any{"pages": (len(all) + take - 1) / take, "pageSize": take, "results": len(all), "page": skip/take + 1},
			"results":  all[skip:end],
		})
	case strings.HasPrefix(path, "/movie/") || strings.HasPrefix(path, "/tv/"):
		parts := strings.Split(strings.TrimPrefix(path, "/"), "/")
		id, _ := strconv.Atoi(parts[1])
		if d, ok := s.details(parts[0], id, scenario); ok {
			writeJSON(w, http.StatusOK, d)
			return
		}
		writeJSON(w, http.StatusNotFound, map[string]any{"message": "Not found"})
	default:
		http.NotFound(w, r)
	}
}
