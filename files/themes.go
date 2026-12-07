package files

import "path/filepath"

// themes_path is the folder for themes the admin adds (config/themes/<id>/).
// It sits in the config volume, so it survives container updates. The themes
// that ship with Wrapperr stay in web/assets/themes/.
var themes_path, _ = filepath.Abs("./config/themes")

// ThemesDir is the folder of user-managed themes. It may not exist.
func ThemesDir() string {
	return themes_path
}
