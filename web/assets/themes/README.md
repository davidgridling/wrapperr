# Themes

A theme is a look for the public pages (front page, wrapped page, share
links). The admin picks one under **Customization → Look of the wrapped pages** (a table with each theme's description).
The list is read from two folders, so adding a theme is adding a folder:

- `web/assets/themes/` holds the themes that ship with Wrapperr: **Colorful**,
  the default, and the template.
- **`config/themes/`** holds your own. It is in the config volume, so it
  survives updates and needs no rebuild of the image (in Docker, put the
  folder in the directory you mount at `/app/config`). If one of your folders
  has the id of a shipped theme, yours replaces it.

**Classic** is built in (it is `wrapped.css` alone). A theme that is chosen
but no longer exists (deleted, renamed) falls back to Colorful.

More looks to start from (Winter, Pulse, Cinephile) are in
[`docs/themes-examples/`](../../../docs/themes-examples/README.md): copy one
into `config/themes/`.

## Make a theme

1. Copy `_template/` to `config/themes/<id>/`. The id is lower case letters,
   digits and dashes (`ocean`, `night-mode`). Folders starting with `_` are
   ignored. Only `.css`, `.svg`, `.png`, `.jpg`, `.webp`, `.gif` and font files
   are served from your folder, up to three levels deep (`img/sticker.svg`).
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

## Per-card colours

Every wrapped card is one `.boks.section.card` with `data-card="<id>"` (intro,
time, movies, shows, music, clock, habits, ego, requests, server, outro), and
`<body>` carries the same `data-card` while that card is shown. `cards.css`
styles the structure and reads these variables, each with a fallback to light
text on the section colour:

`--card-fg`, `--card-muted`, `--card-accent`, `--card-tile`, `--card-rule`
(plus the cell, split-bar and intro-stripe variables).

A theme that wants one colour per card sets them under
`body.style-<id>[data-card="movies"] { ... }`. See
`docs/themes-examples/wrapped-2026/theme.css`.
