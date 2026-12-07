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
	if defaults.GetUserActivityStatsTitle == "" || !defaults.GetUserActivityStats {
		t.Fatalf("configDefault.json must define the activity section, got %+v", defaults)
	}

	// Empty texts get the default, a text the admin wrote stays.
	custom := models.WrapperrCustomizeActivity{GetUserActivityStatsTitle: "My own title"}
	FillActivityDefaults(&custom, &defaults)
	if custom.GetUserActivityStatsTitle != "My own title" {
		t.Errorf("title = %q, the admin's text must stay", custom.GetUserActivityStatsTitle)
	}
	if custom.GetUserActivityStatsStreakSubtitle != defaults.GetUserActivityStatsStreakSubtitle || custom.GetUserActivityStatsMonthsTitle == "" {
		t.Errorf("empty texts were not filled: %+v", custom)
	}
}

func TestSeerrDefaultsFillEmptyTexts(t *testing.T) {
	defaults, err := DefaultCustomize()
	if err != nil {
		t.Fatal(err)
	}
	if defaults.SeerrStatsTitle == "" || defaults.SeerrStatsBingerSubtitle == "" {
		t.Fatal("configDefault.json is missing Seerr texts")
	}

	custom := models.WrapperrCustomizeSeerr{SeerrStatsTitle: "Mine"}
	FillSeerrDefaults(&custom, &defaults.WrapperrCustomizeSeerr)
	if custom.SeerrStatsTitle != "Mine" {
		t.Fatalf("custom text overwritten: %q", custom.SeerrStatsTitle)
	}
	if custom.SeerrStatsSubtitle != defaults.SeerrStatsSubtitle || custom.SeerrStatsHabitSubtitle == "" {
		t.Fatalf("empty texts not filled: %+v", custom)
	}
}

func TestSeerrTogglesDefaultToOnForOlderConfigs(t *testing.T) {
	if cardTogglesSaved([]byte(`{"wrapperr_customize":{"seerr_stats_title":"x"}}`), "seerr_stats_show_overview") {
		t.Fatal("a config without the switches counted as saved")
	}
	if !cardTogglesSaved([]byte(`{"wrapperr_customize":{"seerr_stats_show_overview":false}}`), "seerr_stats_show_overview") {
		t.Fatal("a config with the switches counted as missing")
	}

	var texts models.WrapperrCustomizeSeerr
	texts.EnableAllCards()
	if !texts.SeerrStatsShowBinger || !texts.SeerrStatsShowOverview {
		t.Fatal("EnableAllCards left a card off")
	}
}
