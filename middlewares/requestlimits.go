package middlewares

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

// MaxRequestBodyBytes caps a request body. Every API body is small JSON; the
// largest is the config or a share link request, well under this. Without a
// cap one request could make the server buffer an unbounded body.
const MaxRequestBodyBytes = 4 << 20

// LimitRequestBody makes reads past MaxRequestBodyBytes fail, so JSON binding
// returns an error (the handlers answer 400) instead of buffering the rest.
func LimitRequestBody() gin.HandlerFunc {
	return func(context *gin.Context) {
		if context.Request.ContentLength > MaxRequestBodyBytes {
			context.JSON(http.StatusRequestEntityTooLarge, gin.H{"error": "Request body too large."})
			context.Abort()
			return
		}
		context.Request.Body = http.MaxBytesReader(context.Writer, context.Request.Body, MaxRequestBodyBytes)
		context.Next()
	}
}

// maxRateLimitClients bounds the table of a RequestRateLimit.
const maxRateLimitClients = 100000

type requestWindow struct {
	count int
	start time.Time
}

type requestLimiter struct {
	mu      sync.Mutex
	clients map[string]*requestWindow
	limit   int
	window  time.Duration
}

// allow counts one request for key and reports whether it is within the limit.
func (limiter *requestLimiter) allow(key string, now time.Time) bool {
	limiter.mu.Lock()
	defer limiter.mu.Unlock()

	entry, ok := limiter.clients[key]
	if ok && now.Sub(entry.start) < limiter.window {
		if entry.count >= limiter.limit {
			return false
		}
		entry.count++
		return true
	}

	if !ok && len(limiter.clients) >= maxRateLimitClients {
		// Full: drop expired windows first, and if that frees nothing, start
		// over. Refusing new clients instead would let anyone with enough
		// addresses lock everyone else out.
		for k, v := range limiter.clients {
			if now.Sub(v.start) >= limiter.window {
				delete(limiter.clients, k)
			}
		}
		if len(limiter.clients) >= maxRateLimitClients {
			limiter.clients = map[string]*requestWindow{}
		}
	}
	limiter.clients[key] = &requestWindow{count: 1, start: now}
	return true
}

// RequestRateLimit allows each client (IP, or /64 for IPv6) at most limit
// requests per window on the routes it is registered on; the rest get 429.
// Use one call per route group, as each call has its own counters. It guards
// public routes that cost something: Tautulli calls, disk writes.
//
// The client is ClientIP(), so behind a reverse proxy set trusted_proxies, or
// every visitor shares one counter.
func RequestRateLimit(limit int, window time.Duration) gin.HandlerFunc {
	limiter := &requestLimiter{clients: map[string]*requestWindow{}, limit: limit, window: window}
	return func(context *gin.Context) {
		if !limiter.allow(rateLimitKey(context.ClientIP()), time.Now()) {
			context.Header("Retry-After", "60")
			context.JSON(http.StatusTooManyRequests, gin.H{"error": "Too many requests. Try again in a minute."})
			context.Abort()
			return
		}
		context.Next()
	}
}
