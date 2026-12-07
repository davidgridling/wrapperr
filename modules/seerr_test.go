package modules

import (
	"net/http"
	"net/http/httptest"
	"net/url"
	"strconv"
	"strings"
	"testing"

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

	requests, err := SeerrGetRequests(seerrTestConfig(t, server, "k"))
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
