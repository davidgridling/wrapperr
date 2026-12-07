package modules

import (
	"context"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/models"
)

func seerrTestConfig(t *testing.T, server *httptest.Server, key string) models.SeerrConfig {
	t.Helper()
	u, err := url.Parse(server.URL)
	if err != nil {
		t.Fatal(err)
	}
	port, _ := strconv.Atoi(u.Port())
	return models.SeerrConfig{SeerrEnabled: true, SeerrApiKey: key, SeerrIP: u.Hostname(), SeerrPort: port}
}

func TestSeerrKeyIsSentInHeaderNotURL(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-Api-Key") != "secret key&" {
			t.Errorf("missing API key header")
		}
		if strings.Contains(r.URL.RawQuery, "secret") {
			t.Errorf("API key leaked into the URL: %s", r.URL.RawQuery)
		}
		w.Write([]byte(`{"pageInfo":{},"results":[]}`))
	}))
	defer server.Close()

	if err := SeerrTestConnection(seerrTestConfig(t, server, "secret key&")); err != nil {
		t.Fatal(err)
	}
}

func TestSeerrDoesNotFollowRedirects(t *testing.T) {
	canaryHit := false
	canary := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		canaryHit = true
	}))
	defer canary.Close()

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, canary.URL, http.StatusFound)
	}))
	defer server.Close()

	if err := SeerrTestConnection(seerrTestConfig(t, server, "k")); err == nil {
		t.Fatal("expected an error for a redirect")
	}
	if canaryHit {
		t.Fatal("redirect was followed")
	}
}

func TestSeerrGetRequestsPages(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		skip, _ := strconv.Atoi(r.URL.Query().Get("skip"))
		// 150 requests in total: a full page, then a short one.
		count := 100
		if skip >= 100 {
			count = 50
		}
		items := make([]string, count)
		for i := range items {
			items[i] = `{"id":` + strconv.Itoa(skip+i) + `,"requestedBy":{"plexId":7}}`
		}
		w.Write([]byte(`{"results":[` + strings.Join(items, ",") + `]}`))
	}))
	defer server.Close()

	requests, err := SeerrGetRequests(context.Background(), seerrTestConfig(t, server, "k"))
	if err != nil {
		t.Fatal(err)
	}
	if len(requests) != 150 {
		t.Fatalf("got %d requests, want 150", len(requests))
	}
	if requests[0].RequestedBy.PlexID != 7 {
		t.Fatalf("plexId not parsed")
	}
}

func TestSeerrErrorDoesNotReflectBody(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
		w.Write([]byte("internal-only-detail"))
	}))
	defer server.Close()

	err := SeerrTestConnection(seerrTestConfig(t, server, "k"))
	if err == nil || strings.Contains(err.Error(), "internal-only-detail") {
		t.Fatalf("unexpected error: %v", err)
	}
}

func resetSeerrCache() {
	seerrCache.Lock()
	defer seerrCache.Unlock()
	seerrCache.key = ""
	seerrCache.fetched = time.Time{}
	seerrCache.requests = nil
	seerrCache.inflight = nil
	seerrCache.failedAt = time.Time{}
	seerrCache.failErr = nil
	seerrCache.titles = map[string]seerrTitle{}
}

func TestSeerrBurstSharesOneFetch(t *testing.T) {
	resetSeerrCache()
	var hits int32
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		atomic.AddInt32(&hits, 1)
		time.Sleep(100 * time.Millisecond)
		w.Write([]byte(`{"results":[{"id":1}]}`))
	}))
	defer server.Close()
	config := seerrTestConfig(t, server, "k")

	var wg sync.WaitGroup
	for i := 0; i < 20; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			requests, err := SeerrGetRequestsCached(context.Background(), config)
			if err != nil || len(requests) != 1 {
				t.Errorf("got %v, %v", requests, err)
			}
		}()
	}
	wg.Wait()

	if got := atomic.LoadInt32(&hits); got != 1 {
		t.Fatalf("upstream was called %d times, want 1", got)
	}
}

func TestSeerrCallerDeadlineDoesNotBlockOnSlowServer(t *testing.T) {
	resetSeerrCache()
	release := make(chan struct{})
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		<-release
		w.Write([]byte(`{"results":[]}`))
	}))
	defer server.Close()
	defer close(release)

	ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer cancel()
	start := time.Now()
	if _, err := SeerrGetRequestsCached(ctx, seerrTestConfig(t, server, "k")); err == nil {
		t.Fatal("expected a timeout error")
	}
	if time.Since(start) > 2*time.Second {
		t.Fatalf("waited %v", time.Since(start))
	}
}

func TestSeerrFailureIsRememberedAndStaleDataServed(t *testing.T) {
	resetSeerrCache()
	var hits int32
	var fail atomic.Bool
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		atomic.AddInt32(&hits, 1)
		if fail.Load() {
			w.WriteHeader(http.StatusBadGateway)
			return
		}
		w.Write([]byte(`{"results":[{"id":1}]}`))
	}))
	defer server.Close()
	config := seerrTestConfig(t, server, "k")

	// Failure with nothing cached: the error is served from memory the second time.
	fail.Store(true)
	for i := 0; i < 3; i++ {
		if _, err := SeerrGetRequestsCached(context.Background(), config); err == nil {
			t.Fatal("expected an error")
		}
	}
	if got := atomic.LoadInt32(&hits); got != 1 {
		t.Fatalf("failing server called %d times, want 1", got)
	}

	// Recovery after the backoff, then an expired cache and a new failure: the
	// last good list is served.
	seerrCache.Lock()
	seerrCache.failedAt = time.Now().Add(-2 * seerrFailureBackoff)
	seerrCache.Unlock()
	fail.Store(false)
	if requests, err := SeerrGetRequestsCached(context.Background(), config); err != nil || len(requests) != 1 {
		t.Fatalf("recovery: %v %v", requests, err)
	}
	seerrCache.Lock()
	seerrCache.fetched = time.Now().Add(-2 * seerrCacheTTL)
	seerrCache.Unlock()
	fail.Store(true)
	if requests, err := SeerrGetRequestsCached(context.Background(), config); err != nil || len(requests) != 1 {
		t.Fatalf("stale: %v %v", requests, err)
	}
}

func TestSeerrCacheIsDroppedWhenTheConnectionChanges(t *testing.T) {
	resetSeerrCache()
	var hits int32
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		atomic.AddInt32(&hits, 1)
		w.Write([]byte(`{"results":[]}`))
	}))
	defer server.Close()

	SeerrGetRequestsCached(context.Background(), seerrTestConfig(t, server, "one"))
	SeerrGetRequestsCached(context.Background(), seerrTestConfig(t, server, "one"))
	SeerrGetRequestsCached(context.Background(), seerrTestConfig(t, server, "two"))
	if got := atomic.LoadInt32(&hits); got != 2 {
		t.Fatalf("called %d times, want 2 (cached, then new key)", got)
	}
}

func TestSeerrGetTitleCachesAndRemembersFailures(t *testing.T) {
	resetSeerrCache()
	var hits int32
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		atomic.AddInt32(&hits, 1)
		switch r.URL.Path {
		case "/api/v1/movie/1":
			w.Write([]byte(`{"title":"Dune","releaseDate":"2021-10-22"}`))
		case "/api/v1/tv/2":
			w.Write([]byte(`{"name":"Severance","firstAirDate":"2022-02-18"}`))
		default:
			w.WriteHeader(http.StatusNotFound)
		}
	}))
	defer server.Close()
	config := seerrTestConfig(t, server, "k")
	ctx := context.Background()

	for i := 0; i < 2; i++ {
		if title, year, err := seerrGetTitle(ctx, config, "movie", 1); err != nil || title != "Dune" || year != 2021 {
			t.Fatalf("movie: %q %d %v", title, year, err)
		}
	}
	if title, year, _ := seerrGetTitle(ctx, config, "tv", 2); title != "Severance" || year != 2022 {
		t.Fatalf("show: %q %d", title, year)
	}
	if atomic.LoadInt32(&hits) != 2 {
		t.Fatalf("hits after successes: %d", hits)
	}

	for i := 0; i < 3; i++ {
		if _, _, err := seerrGetTitle(ctx, config, "movie", 404); err == nil {
			t.Fatal("expected an error")
		}
	}
	if atomic.LoadInt32(&hits) != 3 {
		t.Fatalf("a failed lookup was repeated: %d hits", hits)
	}
	if _, _, err := seerrGetTitle(ctx, config, "../admin", 1); err == nil || atomic.LoadInt32(&hits) != 3 {
		t.Fatal("a bad media type must be refused before any request")
	}
}

func TestSeerrTitleCacheIsBounded(t *testing.T) {
	resetSeerrCache()
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"title":"X"}`))
	}))
	defer server.Close()
	config := seerrTestConfig(t, server, "k")

	seerrCache.Lock()
	for i := 0; i < seerrMaxTitles; i++ {
		seerrCache.titles["movie/"+strconv.Itoa(100000+i)] = seerrTitle{title: "x"}
	}
	seerrCache.Unlock()

	seerrGetTitle(context.Background(), config, "movie", 1)
	seerrCache.Lock()
	size := len(seerrCache.titles)
	seerrCache.Unlock()
	if size > seerrMaxTitles {
		t.Fatalf("title cache grew to %d", size)
	}
}

func TestSeerrPrefetchLooksUpInParallelAndStopsAtTheDeadline(t *testing.T) {
	resetSeerrCache()
	var running, peak int32
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		now := atomic.AddInt32(&running, 1)
		for {
			old := atomic.LoadInt32(&peak)
			if now <= old || atomic.CompareAndSwapInt32(&peak, old, now) {
				break
			}
		}
		time.Sleep(50 * time.Millisecond)
		atomic.AddInt32(&running, -1)
		w.Write([]byte(`{"title":"T"}`))
	}))
	defer server.Close()
	config := seerrTestConfig(t, server, "k")

	requests := []models.SeerrRequest{}
	for i := 1; i <= 20; i++ {
		requests = append(requests, seerrReq(2, "movie", i, "2026-03-01T10:00:00Z", 7))
	}
	// Same media twice is looked up once.
	requests = append(requests, requests[0])

	start := time.Now()
	seerrPrefetchTitles(context.Background(), config, requests)
	if p := atomic.LoadInt32(&peak); p < 2 || p > seerrTitleWorkers {
		t.Fatalf("peak concurrency %d, want 2..%d", p, seerrTitleWorkers)
	}
	if time.Since(start) > 700*time.Millisecond {
		t.Fatalf("20 lookups took %v, they should run in parallel", time.Since(start))
	}

	// An ended context stops the loop quickly and caches nothing new.
	resetSeerrCache()
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	seerrPrefetchTitles(ctx, config, requests)
	seerrCache.Lock()
	defer seerrCache.Unlock()
	if len(seerrCache.titles) != 0 {
		t.Fatalf("a cancelled prefetch cached %d titles", len(seerrCache.titles))
	}
}

func TestSeerrGetStatsStaysWithinTheBudgetOnASlowServer(t *testing.T) {
	resetSeerrCache()
	release := make(chan struct{})
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		<-release
		w.Write([]byte(`{"results":[]}`))
	}))
	defer server.Close()
	defer close(release)

	old := seerrStatsBudget
	seerrStatsBudget = 150 * time.Millisecond
	defer func() { seerrStatsBudget = old }()

	config := models.WrapperrConfig{SeerrConfig: seerrTestConfig(t, server, "k"), PlexAuth: true}
	start := time.Now()
	if stats := SeerrGetStats(config, 7, "", nil, time.UTC); stats != nil {
		t.Fatalf("expected no section, got %+v", stats)
	}
	if time.Since(start) > 2*time.Second {
		t.Fatalf("took %v", time.Since(start))
	}
}
