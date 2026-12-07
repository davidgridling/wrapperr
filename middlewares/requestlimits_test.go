package middlewares

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

func TestRequestRateLimitBlocksAfterLimitPerClient(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	router.POST("/x", RequestRateLimit(3, time.Minute), func(c *gin.Context) { c.Status(http.StatusOK) })

	send := func(addr string) int {
		req := httptest.NewRequest(http.MethodPost, "/x", nil)
		req.RemoteAddr = addr
		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, req)
		return rec.Code
	}

	for i := 0; i < 3; i++ {
		if code := send("203.0.113.5:1000"); code != http.StatusOK {
			t.Fatalf("request %d: got %d, want 200", i, code)
		}
	}
	if code := send("203.0.113.5:1001"); code != http.StatusTooManyRequests {
		t.Fatalf("over the limit: got %d, want 429", code)
	}
	if code := send("203.0.113.6:1000"); code != http.StatusOK {
		t.Fatalf("other client: got %d, want 200", code)
	}
}

func TestRequestLimiterWindowResets(t *testing.T) {
	limiter := &requestLimiter{clients: map[string]*requestWindow{}, limit: 1, window: time.Minute}
	now := time.Now()
	if !limiter.allow("a", now) || limiter.allow("a", now.Add(time.Second)) {
		t.Fatal("expected one request allowed per window")
	}
	if !limiter.allow("a", now.Add(2*time.Minute)) {
		t.Fatal("expected the window to reset")
	}
}

func TestLimitRequestBodyRejectsOversizedBody(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	router.Use(LimitRequestBody())
	router.POST("/x", func(c *gin.Context) {
		var v map[string]string
		if err := c.ShouldBindJSON(&v); err != nil {
			c.Status(http.StatusBadRequest)
			return
		}
		c.Status(http.StatusOK)
	})

	small := httptest.NewRecorder()
	router.ServeHTTP(small, httptest.NewRequest(http.MethodPost, "/x", strings.NewReader(`{"a":"b"}`)))
	if small.Code != http.StatusOK {
		t.Fatalf("small body: got %d, want 200", small.Code)
	}

	// Unknown length (chunked): the reader must cut it off.
	big := `{"a":"` + strings.Repeat("x", MaxRequestBodyBytes+10) + `"}`
	req := httptest.NewRequest(http.MethodPost, "/x", strings.NewReader(big))
	req.ContentLength = -1
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("oversized chunked body: got %d, want 400", rec.Code)
	}

	// Declared length: refused up front.
	req = httptest.NewRequest(http.MethodPost, "/x", strings.NewReader(big))
	rec = httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusRequestEntityTooLarge {
		t.Fatalf("oversized declared body: got %d, want 413", rec.Code)
	}
}
