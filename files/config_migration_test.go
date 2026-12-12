package files

import (
	"encoding/json"
	"testing"

	"github.com/aunefyren/wrapperr/models"
)

func migratedCustomize(t *testing.T, config string) (version string, customize map[string]json.RawMessage) {
	t.Helper()
	out, err := migrateConfig([]byte(config))
	if err != nil {
		t.Fatalf("migrateConfig: %v", err)
	}
	var raw struct {
		Version   string                     `json:"wrapperr_version"`
		Customize map[string]json.RawMessage `json:"wrapperr_customize"`
	}
	if err := json.Unmarshal(out, &raw); err != nil {
		t.Fatalf("migrated config is not valid JSON: %v", err)
	}
	return raw.Version, raw.Customize
}

// Existing installs have no get_user_activity_stats. Without the migration it
// would read as false and the new section would never appear.
func TestMigrationTurnsActivityStatsOn(t *testing.T) {
	version, customize := migratedCustomize(t, `{"wrapperr_version":"v3.3.1","wrapperr_customize":{"get_user_movie_stats":true}}`)

	if string(customize["get_user_activity_stats"]) != "true" {
		t.Errorf("get_user_activity_stats = %s, want true", customize["get_user_activity_stats"])
	}
	if string(customize["get_user_movie_stats"]) != "true" {
		t.Errorf("other settings must survive, get_user_movie_stats = %s", customize["get_user_movie_stats"])
	}
	if version != "v3.4.0" {
		t.Errorf("version = %q, want v3.4.0", version)
	}
}

// An admin who already switched the section off keeps it off.
func TestMigrationKeepsActivityChoice(t *testing.T) {
	_, customize := migratedCustomize(t, `{"wrapperr_version":"v3.3.1","wrapperr_customize":{"get_user_activity_stats":false}}`)
	if string(customize["get_user_activity_stats"]) != "false" {
		t.Errorf("get_user_activity_stats = %s, want false", customize["get_user_activity_stats"])
	}
}

func TestMigrationWithoutCustomizeSection(t *testing.T) {
	version, _ := migratedCustomize(t, `{"wrapperr_version":"v3.3.1"}`)
	if version != "v3.4.0" {
		t.Errorf("version = %q, want v3.4.0", version)
	}
}

func TestFillActivityDefaults(t *testing.T) {
	defaults := models.WrapperrCustomizeActivity{}
	if err := json.Unmarshal(defaultConfigJSON, &struct {
		Customize *models.WrapperrCustomizeActivity `json:"wrapperr_customize"`
	}{&defaults}); err != nil {
		t.Fatal(err)
	}
	if defaults.GetUserActivityStatsHiddenGem == "" || !defaults.GetUserActivityStats {
		t.Fatalf("configDefault.json must define the activity section, got %+v", defaults)
	}

	// Empty texts get the default, a text the admin wrote stays.
	custom := models.WrapperrCustomizeActivity{GetUserActivityStatsHiddenGem: "My own text"}
	FillActivityDefaults(&custom, &defaults)
	if custom.GetUserActivityStatsHiddenGem != "My own text" {
		t.Errorf("text = %q, the admin's text must stay", custom.GetUserActivityStatsHiddenGem)
	}
	if custom.GetUserActivityStatsEgoPending != defaults.GetUserActivityStatsEgoPending || custom.GetUserActivityStatsClockMovie == "" {
		t.Errorf("empty texts were not filled: %+v", custom)
	}
}
