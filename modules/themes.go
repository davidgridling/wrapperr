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

	"github.com/aunefyren/wrapperr/models"
)

// Themes are the looks of the public pages. Each one is a folder in
// web/assets/themes/<id>/ with a theme.json (see the README there) and the
// files it names. The classic look is built in: it is wrapped.css alone.
const (
	DefaultThemeID = "classic"
)

var (
	themeIDPattern    = regexp.MustCompile(`^[a-z][a-z0-9-]{0,31}$`)
	themeFilePattern  = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]*$`)
	themeFontPrefixes = []string{"https://fonts.googleapis.com/"}
)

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
		ID:          DefaultThemeID,
		Name:        "Classic",
		Description: "The flat, warm look.",
		Stylesheets: []string{},
	}
}

// LoadThemes lists the themes in webDir/assets/themes: classic first, then the
// others by name. Folders starting with "_" (the template) and folders with a
// broken manifest are skipped, with a line in the log.
func LoadThemes(webDir string) []models.WrapperrTheme {
	themes := []models.WrapperrTheme{classicTheme()}

	entries, err := os.ReadDir(filepath.Join(webDir, "assets", "themes"))
	if err != nil {
		return themes
	}

	var found []models.WrapperrTheme
	for _, entry := range entries {
		id := entry.Name()
		if !entry.IsDir() || strings.HasPrefix(id, "_") || id == DefaultThemeID {
			continue
		}
		theme, err := loadTheme(webDir, id)
		if err != nil {
			log.Println("Skipping theme '" + id + "': " + err.Error())
			continue
		}
		found = append(found, theme)
	}
	sort.Slice(found, func(i, j int) bool { return strings.ToLower(found[i].Name) < strings.ToLower(found[j].Name) })

	return append(themes, found...)
}

func loadTheme(webDir, id string) (models.WrapperrTheme, error) {
	var theme models.WrapperrTheme
	if !themeIDPattern.MatchString(id) {
		return theme, os.ErrInvalid
	}

	folder := filepath.Join(webDir, "assets", "themes", id)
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
			theme.Stylesheets = append(theme.Stylesheets, path.Join("assets", "themes", id, sheet))
		} else {
			log.Println("Theme '" + id + "': ignoring stylesheet '" + sheet + "'.")
		}
	}
	if manifest.BackgroundImage != "" {
		if themeFile(folder, manifest.BackgroundImage) {
			theme.BackgroundImage = path.Join("assets", "themes", id, manifest.BackgroundImage)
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

// FindTheme returns the theme with this id, or classic when there is none.
func FindTheme(id string) models.WrapperrTheme {
	for _, theme := range LoadThemes("web") {
		if theme.ID == id {
			return theme
		}
	}
	return classicTheme()
}

// ThemeOf is the theme the config asks for. Configs from before themes
// existed have no style but may have the winter switch on, which is now the
// winter theme.
func ThemeOf(config models.WrapperrConfig) models.WrapperrTheme {
	id := config.WrappedStyle
	if id == "" && config.WinterTheme {
		id = "winter"
	}
	return FindTheme(id)
}
