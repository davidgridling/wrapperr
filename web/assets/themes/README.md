# Themes

A theme is a look for the public pages (front page, wrapped page, share
links). The admin picks one under **Customization → Look of the wrapped pages** (a table with each theme's description).
The list is read from this folder, so adding a theme is adding a folder.
**Classic** is built in (it is `wrapped.css` alone); everything else is here.

## Make a theme

1. Copy `_template/` to `<id>/`. The id is lower case letters, digits and
   dashes (`ocean`, `night-mode`). Folders starting with `_` are ignored.
2. Edit `theme.json`.
3. In `theme.css` change `body.style-my-theme` to `body.style-<id>` and set the
   variables you want. Anything you leave out keeps the classic look.
4. Reload the Customization page and pick it. No build step, no restart.

## theme.json

| Key | Meaning |
|---|---|
| `name` | Shown in the picker. Defaults to the id. |
| `description` | One line shown under the picker. |
| `stylesheets` | Files in the theme folder, and/or `https://fonts.googleapis.com/...` font URLs. Loaded in order, after `wrapped.css` and `theme-base.css`. Anything else is ignored. |
| `backdrop` | `true` makes the page background blend between the section colours, using the `--theme-section-*` variables. |
| `snow` | `true` shows the falling snow. |
| `background_image` | An image in the theme folder, shown blurred behind the front page. |

## Variables

Set them on `body.style-<id>` (see `_template/theme.css` for the full list with
examples). They are used by `assets/css/theme-base.css`:

- **Type:** `--theme-font`, `--theme-h1-weight`, `--theme-h1-shadow`,
  `--theme-text-shadow`, `--theme-emphasis`
- **Backgrounds:** `--theme-section-red` (intro), `-orangered` (movies, habits),
  `-orangeyellow` (shows), `-mango` (music), `-pistach` (server-wide),
  `-charcoal` (outro), `--theme-front-background`
- **Cards:** `--theme-card-bg`, `-card-border`, `-card-radius`, `-card-shadow`,
  `-card-blur`, `--theme-row-radius`, `--theme-row-hover`
- **Buttons and fields:** `--theme-button-bg`, `-button-color`,
  `-control-radius`, `-button-shadow`, `-button-hover-transform`
- **Charts:** `--theme-chart-frame`, `--theme-bar`, `--theme-bar-peak`,
  `--theme-bar-radius`
- **Share card** (the picture from the "Save share card" button, drawn on a
  canvas, so these are plain colours and not CSS backgrounds):
  `--theme-share-bg` (one colour, or a comma-separated list for a diagonal
  gradient), `--theme-share-stripes` (colours of the band on top, or `none`),
  `--theme-share-accent`, `--theme-share-text`, `--theme-share-muted`,
  `--theme-share-font` (defaults to `--theme-font`)

For anything the variables can't do, add rules to `theme.css`. Every selector
must start with `body.style-<id>`; a test fails otherwise, since a theme must
not change other looks. Keep body text readable (STYLE_GUIDE.md §2.4) and the
page usable at 390px wide.
