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

	themes := LoadThemes(web, "")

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

func writeUserTheme(t *testing.T, userDir, id, manifest string, files map[string]string) {
	t.Helper()
	folder := filepath.Join(userDir, id)
	if err := os.MkdirAll(folder, 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(folder, "theme.json"), []byte(manifest), 0o644); err != nil {
		t.Fatal(err)
	}
	for name, body := range files {
		full := filepath.Join(folder, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(full), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(full, []byte(body), 0o644); err != nil {
			t.Fatal(err)
		}
	}
}

func TestLoadThemesMergesUserThemes(t *testing.T) {
	web, user := t.TempDir(), t.TempDir()
	writeTheme(t, web, "shipped", `{"name":"Shipped","stylesheets":["theme.css"]}`, "theme.css")
	writeTheme(t, web, "both", `{"name":"Both (shipped)","stylesheets":["theme.css"]}`, "theme.css")
	writeUserTheme(t, user, "both", `{"name":"Both (user)","stylesheets":["theme.css"],"background_image":"bg.webp"}`, map[string]string{"theme.css": "/* x */", "bg.webp": "x"})
	writeUserTheme(t, user, "mine", `{"name":"Mine","stylesheets":["theme.css","https://fonts.googleapis.com/css2?family=Y"]}`, map[string]string{"theme.css": "/* x */"})
	writeUserTheme(t, user, "_draft", `{"name":"Draft"}`, nil)

	themes := LoadThemes(web, user)

	if got := strings.Join(themeIDs(themes), ","); got != "classic,both,mine,shipped" {
		t.Fatalf("themes = %s, want classic,both,mine,shipped (the user's 'both' replaces the shipped one, '_draft' is skipped)", got)
	}
	both := themes[1]
	if both.Name != "Both (user)" || both.BackgroundImage != "themes/both/bg.webp" || both.Stylesheets[0] != "themes/both/theme.css" {
		t.Errorf("user theme should win and be served from themes/: %+v", both)
	}
	if themes[3].Stylesheets[0] != "assets/themes/shipped/theme.css" {
		t.Errorf("shipped theme keeps its assets/ path: %v", themes[3].Stylesheets)
	}
}

func TestLoadThemesMissingUserFolder(t *testing.T) {
	themes := LoadThemes(t.TempDir(), filepath.Join(t.TempDir(), "does-not-exist"))
	if len(themes) != 1 || themes[0].ID != "classic" {
		t.Fatalf("themes = %v, want only classic", themeIDs(themes))
	}
}

func TestResolveUserThemeFile(t *testing.T) {
	user := t.TempDir()
	writeUserTheme(t, user, "mine", `{}`, map[string]string{
		"theme.css":       "a",
		"img/sticker.svg": "b",
		"notes.txt":       "c",
		"theme.json":      "{}",
	})
	secret := filepath.Join(t.TempDir(), "secret.css")
	if err := os.WriteFile(secret, []byte("secret"), 0o644); err != nil {
		t.Fatal(err)
	}
	// A link inside the theme to a file outside it. Skipped where links need privileges.
	linked := os.Symlink(secret, filepath.Join(user, "mine", "leak.css")) == nil

	cases := []struct {
		name, id, file string
		ok             bool
	}{
		{"stylesheet", "mine", "/theme.css", true},
		{"file in a subfolder", "mine", "/img/sticker.svg", true},
		{"without leading slash", "mine", "theme.css", true},
		{"type that is not served", "mine", "/notes.txt", false},
		{"manifest is not served", "mine", "/theme.json", false},
		{"missing file", "mine", "/nope.css", false},
		{"parent segment", "mine", "/../mine/theme.css", false},
		{"encoded parent segment", "mine", "/..%2ftheme.css", false},
		{"backslash", "mine", `/img\sticker.svg`, false},
		{"too deep", "mine", "/a/b/c/d.css", false},
		{"directory", "mine", "/img", false},
		{"unknown theme", "other", "/theme.css", false},
		{"bad id", "../mine", "/theme.css", false},
		{"template id", "_template", "/theme.css", false},
		{"classic id", "classic", "/theme.css", false},
	}
	if linked {
		cases = append(cases, struct {
			name, id, file string
			ok             bool
		}{"symlink out of the theme folder", "mine", "/leak.css", false})
	}
	for _, c := range cases {
		path, ok := ResolveUserThemeFile(user, c.id, c.file)
		if ok != c.ok {
			t.Errorf("%s: ok = %v (%s), want %v", c.name, ok, path, c.ok)
		}
	}
}

func TestLoadThemesWithoutThemeFolder(t *testing.T) {
	themes := LoadThemes(t.TempDir(), "")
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
		{"nothing set gives the default", models.WrapperrConfig{}, "colorful"},
		{"classic chosen", models.WrapperrConfig{WrappedStyle: "classic"}, "classic"},
		{"colorful chosen", models.WrapperrConfig{WrappedStyle: "colorful"}, "colorful"},
		{"removed theme falls back to the default", models.WrapperrConfig{WrappedStyle: "pulse"}, "colorful"},
		{"unknown look", models.WrapperrConfig{WrappedStyle: "../evil"}, "colorful"},
	}
	for _, c := range cases {
		if got := ThemeOf(c.config).ID; got != c.want {
			t.Errorf("%s: theme = %q, want %q", c.name, got, c.want)
		}
	}
}

func TestPickTheme(t *testing.T) {
	classic := classicTheme()
	colorful := models.WrapperrTheme{ID: "colorful"}
	other := models.WrapperrTheme{ID: "other"}

	if got := pickTheme([]models.WrapperrTheme{classic, colorful, other}, "other").ID; got != "other" {
		t.Errorf("a listed id should be found, got %q", got)
	}
	if got := pickTheme([]models.WrapperrTheme{classic, colorful, other}, "gone").ID; got != "colorful" {
		t.Errorf("an unknown id should give the default, got %q", got)
	}
	if got := pickTheme([]models.WrapperrTheme{classic, other}, "gone").ID; got != "classic" {
		t.Errorf("without the default theme the built-in classic is used, got %q", got)
	}
}

// Every theme that ships, and every example in docs/themes-examples, must load,
// have its files, and keep its CSS under its own body class so it can't change
// another look.
func TestShippedThemes(t *testing.T) {
	chdirRepoRoot(t)

	themes := LoadThemes("web", "docs/themes-examples")
	if got := strings.Join(themeIDs(themes), ","); got != "classic,cinephile,colorful,pulse,winter,wrapped-2026" {
		t.Fatalf("themes = %s, want classic and the shipped and example themes", got)
	}

	selector := regexp.MustCompile(`([^{}]+)\{`)
	comment := regexp.MustCompile(`(?s)/\*.*?\*/`)
	for _, theme := range themes[1:] {
		for _, sheet := range theme.Stylesheets {
			if strings.HasPrefix(sheet, "https://") {
				continue
			}
			// Shipped themes are served from web/assets/themes, examples
			// stand in for a user's config/themes.
			file := filepath.Join("web", sheet)
			if strings.HasPrefix(sheet, "themes/") {
				file = filepath.Join("docs", "themes-examples", strings.TrimPrefix(sheet, "themes/"))
			}
			css, err := os.ReadFile(file)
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
