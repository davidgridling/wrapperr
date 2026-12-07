package routes

import (
	"net/http"
	"strings"
	"testing"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
)

// In "coming soon" mode the statistics are not served to visitors, whatever
// the front page does. The reply carries the page text for the message.
func TestStatisticsRefusedInComingSoonMode(t *testing.T) {
	router := setupAdminLogin(t, false, "")
	router.POST("/api/get/statistics", ApiWrapperGetStatistics)

	if _, err := files.UpdateConfig(func(config *models.WrapperrConfig) error {
		config.ComingSoon = true
		config.WrapperrCustomize.WrapperrComingSoon = "Still cooking"
		return nil
	}); err != nil {
		t.Fatalf("UpdateConfig: %v", err)
	}

	recorder := postWithBearer(router, "/api/get/statistics", "", `{"plex_identity":"someone"}`)
	if recorder.Code != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, expected %d (body %s)", recorder.Code, http.StatusServiceUnavailable, recorder.Body.String())
	}
	if !strings.Contains(recorder.Body.String(), "Still cooking") {
		t.Errorf("body = %s, expected the coming soon text", recorder.Body.String())
	}
}
