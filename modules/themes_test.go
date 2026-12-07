package modules

import (
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"

	"github.com/aunefyren/wrapperr/models"
)

func writeTheme(t *testing.T, web, id, manifest string, files ...string) {
	t.Helper()
	folder := filepath.Join(web, "assets", "themes", id)
	if err := os.MkdirAll(folder, 0o755); err != nil {
		t.Fatal(err)
	}
	if manifest != "" {
		if err := os.WriteFile(filepath.Join(folder, "theme.json"), []byte(manifest), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	for _, name := range files {
		if err := os.WriteFile(filepath.Join(folder, name), []byte("/* x */"), 0o644); err != nil {
			t.Fatal(err)
		}
	}
}

func themeIDs(themes []models.WrapperrTheme) []string {
	ids := []string{}
	for _, theme := range themes {
		ids = append(ids, theme.ID)
	}
	return ids
}

func TestLoadThemes(t *testing.T) {
	web := t.TempDir()
	writeTheme(t, web, "zebra", `{"name":"Zebra","stylesheets":["theme.css","https://fonts.googleapis.com/css2?family=X","https://evil.example/x.css","../../../etc/passwd","missing.css"],"backdrop":true,"snow":true,"background_image":"bg.webp"}`, "theme.css", "bg.webp")
	writeTheme(t, web, "apple", `{"description":"d"}`)
	writeTheme(t, web, "_template", `{"name":"Template"}`)
	writeTheme(t, web, "broken", `{not json`)
	writeTheme(t, web, "nomanifest", "")
	writeTheme(t, web, "Bad_ID", `{"name":"Bad"}`)
	writeTheme(t, web, "classic", `{"name":"Not the built-in"}`)

	themes := LoadThemes(web)

	if got := strings.Join(themeIDs(themes), ","); got != "classic,apple,zebra" {
		t.Fatalf("themes = %s, want classic,apple,zebra (classic first, then by name; broken, template and badly named folders skipped)", got)
	}
	if themes[0].Name != "Classic" {
		t.Errorf("built-in classic was replaced by a folder: %+v", themes[0])
	}
	if themes[1].Name != "apple" {
		t.Errorf("a theme without a name should use its id, got %q", themes[1].Name)
	}

	zebra := themes[2]
	wantSheets := "https://fonts.googleapis.com/css2?family=X,assets/themes/zebra/theme.css"
	if got := strings.Join(zebra.Stylesheets, ","); !(strings.Contains(got, "https://fonts.googleapis.com/css2?family=X") && strings.Contains(got, "assets/themes/zebra/theme.css")) || len(zebra.Stylesheets) != 2 {
		t.Errorf("stylesheets = %v, want the font URL and the theme file only (%s)", zebra.Stylesheets, wantSheets)
	}
	if zebra.BackgroundImage != "assets/themes/zebra/bg.webp" || !zebra.Backdrop || !zebra.Snow {
		t.Errorf("zebra = %+v", zebra)
	}
}

func TestLoadThemesWithoutThemeFolder(t *testing.T) {
	themes := LoadThemes(t.TempDir())
	if len(themes) != 1 || themes[0].ID != "classic" {
		t.Fatalf("themes = %v, want only classic", themeIDs(themes))
	}
}

func TestThemeOf(t *testing.T) {
	// The real themes folder is relative to the repository root.
	chdirRepoRoot(t)

	cases := []struct {
		name   string
		config models.WrapperrConfig
		want   string
	}{
		{"nothing set", models.WrapperrConfig{}, "classic"},
		{"old config with the winter switch", models.WrapperrConfig{WinterTheme: true}, "winter"},
		{"chosen look wins over the winter switch", models.WrapperrConfig{WinterTheme: true, WrappedStyle: "colorful"}, "colorful"},
		{"classic chosen with the winter switch left on", models.WrapperrConfig{WinterTheme: true, WrappedStyle: "classic"}, "classic"},
		{"unknown look", models.WrapperrConfig{WrappedStyle: "../evil"}, "classic"},
	}
	for _, c := range cases {
		if got := ThemeOf(c.config).ID; got != c.want {
			t.Errorf("%s: theme = %q, want %q", c.name, got, c.want)
		}
	}
}

// Every theme that ships must load, have its files, and keep its CSS under its
// own body class so it can't change another look.
func TestShippedThemes(t *testing.T) {
	chdirRepoRoot(t)

	themes := LoadThemes("web")
	if len(themes) < 3 {
		t.Fatalf("expected classic, colorful and winter, got %v", themeIDs(themes))
	}

	selector := regexp.MustCompile(`([^{}]+)\{`)
	comment := regexp.MustCompile(`(?s)/\*.*?\*/`)
	for _, theme := range themes[1:] {
		for _, sheet := range theme.Stylesheets {
			if strings.HasPrefix(sheet, "https://") {
				continue
			}
			css, err := os.ReadFile(filepath.Join("web", sheet))
			if err != nil {
				t.Errorf("%s: %v", theme.ID, err)
				continue
			}
			for _, match := range selector.FindAllStringSubmatch(comment.ReplaceAllString(string(css), ""), -1) {
				rule := strings.TrimSpace(match[1])
				if strings.HasPrefix(rule, "@") {
					continue
				}
				for _, part := range strings.Split(rule, ",") {
					if !strings.Contains(part, "body.style-"+theme.ID) {
						t.Errorf("%s: selector %q is not under body.style-%s", sheet, strings.TrimSpace(part), theme.ID)
					}
				}
			}
		}
	}
}

func chdirRepoRoot(t *testing.T) {
	t.Helper()
	original, _ := os.Getwd()
	if err := os.Chdir(".."); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.Chdir(original) })
}
