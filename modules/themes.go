package modules

import (
	"encoding/json"
	"log"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"sort"
	"strings"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
)

// Themes are the looks of the public pages. Each one is a folder with a
// theme.json (see the README in web/assets/themes/) and the files it names.
// They come from two places: web/assets/themes/<id>/ ships with Wrapperr, and
// config/themes/<id>/ is managed by the admin and survives updates. A user
// theme with the id of a shipped one replaces it. The classic look is built in:
// it is wrapped.css alone. Colorful is the theme everyone gets until they pick
// another, and the one an unknown or removed theme id falls back to.
const (
	ClassicThemeID = "classic"
	DefaultThemeID = "colorful"
)

var (
	themeIDPattern    = regexp.MustCompile(`^[a-z][a-z0-9-]{0,31}$`)
	themeFilePattern  = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]*$`)
	themeFontPrefixes = []string{"https://fonts.googleapis.com/"}

	// Only these file types are served from a user theme folder, so notes or
	// other files left next to a theme are never exposed.
	themeServedTypes = map[string]bool{
		".css": true, ".svg": true, ".png": true, ".jpg": true, ".jpeg": true,
		".webp": true, ".gif": true, ".woff": true, ".woff2": true, ".ttf": true, ".otf": true,
	}
)

// themeMaxDepth is how many path segments a served theme file may have
// (theme.css, img/sticker.svg, fonts/a/b.woff2).
const themeMaxDepth = 3

// themeRoot is a folder holding theme folders, and the URL prefix (relative to
// the page, so it works under a sub-path) that serves it.
type themeRoot struct {
	dir       string
	urlPrefix string
}

// themeManifest is theme.json. Files are named relative to the theme folder.
type themeManifest struct {
	Name            string   `json:"name"`
	Description     string   `json:"description"`
	Stylesheets     []string `json:"stylesheets"`
	Backdrop        bool     `json:"backdrop"`
	Snow            bool     `json:"snow"`
	BackgroundImage string   `json:"background_image"`
}

func classicTheme() models.WrapperrTheme {
	return models.WrapperrTheme{
		ID:          ClassicThemeID,
		Name:        "Classic",
		Description: "The flat, warm look.",
		Stylesheets: []string{},
	}
}

// LoadThemes lists the themes in webDir/assets/themes (shipped) and userDir
// (added by the admin, may be empty or missing): classic first, then the others
// by name. Folders starting with "_" (the template) and folders with a broken
// manifest are skipped, with a line in the log.
func LoadThemes(webDir, userDir string) []models.WrapperrTheme {
	themes := []models.WrapperrTheme{classicTheme()}

	roots := []themeRoot{{filepath.Join(webDir, "assets", "themes"), "assets/themes"}}
	if userDir != "" {
		roots = append(roots, themeRoot{userDir, "themes"})
	}

	// A later root replaces an earlier theme with the same id.
	byID := map[string]models.WrapperrTheme{}
	for _, root := range roots {
		entries, err := os.ReadDir(root.dir)
		if err != nil {
			continue
		}
		for _, entry := range entries {
			id := entry.Name()
			if !entry.IsDir() || strings.HasPrefix(id, "_") || id == ClassicThemeID {
				continue
			}
			theme, err := loadTheme(root, id)
			if err != nil {
				log.Println("Skipping theme '" + id + "': " + err.Error())
				continue
			}
			if _, replaced := byID[id]; replaced {
				log.Println("Theme '" + id + "' in " + root.dir + " replaces the one that ships with Wrapperr.")
			}
			byID[id] = theme
		}
	}

	found := make([]models.WrapperrTheme, 0, len(byID))
	for _, theme := range byID {
		found = append(found, theme)
	}
	sort.Slice(found, func(i, j int) bool {
		a, b := strings.ToLower(found[i].Name), strings.ToLower(found[j].Name)
		if a != b {
			return a < b
		}
		return found[i].ID < found[j].ID
	})

	return append(themes, found...)
}

func loadTheme(root themeRoot, id string) (models.WrapperrTheme, error) {
	var theme models.WrapperrTheme
	if !themeIDPattern.MatchString(id) {
		return theme, os.ErrInvalid
	}

	folder := filepath.Join(root.dir, id)
	raw, err := os.ReadFile(filepath.Join(folder, "theme.json"))
	if err != nil {
		return theme, err
	}
	var manifest themeManifest
	if err := json.Unmarshal(raw, &manifest); err != nil {
		return theme, err
	}

	theme = models.WrapperrTheme{
		ID:          id,
		Name:        manifest.Name,
		Description: manifest.Description,
		Stylesheets: []string{},
		Backdrop:    manifest.Backdrop,
		Snow:        manifest.Snow,
	}
	if theme.Name == "" {
		theme.Name = id
	}

	// A stylesheet is a font URL from the allowed hosts or a file in the
	// theme folder. Anything else is dropped, so a manifest can't point the
	// page at another site.
	for _, sheet := range manifest.Stylesheets {
		if isAllowedFontURL(sheet) {
			theme.Stylesheets = append(theme.Stylesheets, sheet)
		} else if themeFile(folder, sheet) {
			theme.Stylesheets = append(theme.Stylesheets, path.Join(root.urlPrefix, id, sheet))
		} else {
			log.Println("Theme '" + id + "': ignoring stylesheet '" + sheet + "'.")
		}
	}
	if manifest.BackgroundImage != "" {
		if themeFile(folder, manifest.BackgroundImage) {
			theme.BackgroundImage = path.Join(root.urlPrefix, id, manifest.BackgroundImage)
		} else {
			log.Println("Theme '" + id + "': ignoring background image '" + manifest.BackgroundImage + "'.")
		}
	}

	return theme, nil
}

func isAllowedFontURL(value string) bool {
	for _, prefix := range themeFontPrefixes {
		if strings.HasPrefix(value, prefix) {
			return true
		}
	}
	return false
}

// themeFile tells whether name is a plain file name that exists in folder.
func themeFile(folder, name string) bool {
	if !themeFilePattern.MatchString(name) || strings.Contains(name, "..") {
		return false
	}
	info, err := os.Stat(filepath.Join(folder, name))
	return err == nil && info.Mode().IsRegular()
}

// ResolveUserThemeFile maps the id and file path of a request to a file in the
// user theme folder, or reports false. Every segment must be a plain name, the
// type must be one a theme needs, and the real path (after symlinks) must stay
// inside the theme's own folder, so a link in config/themes can't be used to
// read other files.
func ResolveUserThemeFile(userDir, id, requested string) (string, bool) {
	if !themeIDPattern.MatchString(id) || strings.HasPrefix(id, "_") || id == ClassicThemeID {
		return "", false
	}
	segments := strings.Split(strings.TrimPrefix(requested, "/"), "/")
	if len(segments) > themeMaxDepth {
		return "", false
	}
	for _, segment := range segments {
		if !themeFilePattern.MatchString(segment) || strings.Contains(segment, "..") {
			return "", false
		}
	}
	if !themeServedTypes[strings.ToLower(filepath.Ext(segments[len(segments)-1]))] {
		return "", false
	}

	base, err := filepath.EvalSymlinks(filepath.Join(userDir, id))
	if err != nil {
		return "", false
	}
	resolved, err := filepath.EvalSymlinks(filepath.Join(base, filepath.Join(segments...)))
	if err != nil || !strings.HasPrefix(resolved, base+string(filepath.Separator)) {
		return "", false
	}
	info, err := os.Stat(resolved)
	if err != nil || !info.Mode().IsRegular() {
		return "", false
	}
	return resolved, true
}

// FindTheme returns the theme with this id. An empty or unknown id (a theme
// that was removed, or never existed) gives the default theme.
func FindTheme(id string) models.WrapperrTheme {
	return pickTheme(LoadThemes("web", files.ThemesDir()), id)
}

func pickTheme(themes []models.WrapperrTheme, id string) models.WrapperrTheme {
	for _, wanted := range []string{id, DefaultThemeID} {
		for _, theme := range themes {
			if theme.ID == wanted {
				return theme
			}
		}
	}
	return classicTheme()
}

// ThemeOf is the theme the config asks for: the default one when none is set
// or the chosen one is gone.
func ThemeOf(config models.WrapperrConfig) models.WrapperrTheme {
	return FindTheme(config.WrappedStyle)
}
