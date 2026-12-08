# Brief: design a theme for Wrapperr

## What Wrapperr is
Wrapperr is a "Spotify Wrapped" for Plex. It shows a user their year of watching movies, shows and music as a scroll through full-screen sections. The tone is festive, playful and a little cheeky. The page is vanilla HTML and CSS with no build step.

A theme changes colour, type and shape only. Layout, markup, copy and behaviour are the same in every theme. The admin pages have no themes.

## Pages the theme covers
1. **Front page:** a centred 30em column with a gift illustration, an intro line, a panel with the app name and a search field or "Sign in with Plex" button, then results and a share link.
2. **Wrapped page:** the sections below, in this order. The body background blends from one section colour to the next as you scroll.
3. **Share card:** a 1080x1350 PNG of the user's highlights, drawn on a canvas.

| Section | Colour slot | Content |
|---|---|---|
| Intro | `red` | Illustration on the left, h1 and h2 on the right |
| Movies | `orangered` | Top lists, facts, posters |
| Shows | `orangeyellow` | Same as Movies |
| Music | `mango` | Same as Movies |
| Habits | `orangered` | Bar charts by hour, weekday and month |
| Server-wide | `pistach` | Stats for everyone on the server |
| Outro | `charcoal` | Buttons: share link, save share card |

The slot names are historical. `red`, `orangered` and the rest are only IDs. A theme can paint them any colour or gradient.

## Components to style
- **Section heading block:** `h1` (section title), `h2` (subtitle), `p` (quip). This is the only text allowed straight on the section background.
- **Panel (`.status`):** a card holding a title and body text. `.fact-panel` is a single fact with a sentence, then an image, then a follow-up line.
- **Top list (`.stats-list` > `.item`):** a rank number, an optional poster thumbnail (60x90), a bold title, then duration and play count. Rows have a hover state. The top three rows in people leaderboards use fixed gold, silver and bronze with black text.
- **Charts:** a decade chart and habit bar charts. They have a frame, bars and a highlighted peak bar.
- **Buttons (`.btn`) and fields (`.form-control`)**, plus a form message.
- **Posters and illustrations:** posters are `.special-poster`, up to 200x300. Illustrations are flat SVG scenes, and each has a fixed meaning: `bored` = nothing to show, `old-man` = oldest item, `champion` = completion, `awards` = most played.
- **Share link bar:** a white bar with the URL and icon buttons for copy, open and delete.
- **Loading:** a spinning film-reel spinner on a white rounded square, over a full-screen charcoal overlay.

## How a theme is built
A theme is a folder, `web/assets/themes/<id>/`. The id is lower case letters, digits and dashes.

**theme.json**
```json
{
  "name": "My theme",
  "description": "One line shown in the admin picker.",
  "stylesheets": ["https://fonts.googleapis.com/css2?family=...", "theme.css"],
  "backdrop": true,
  "snow": false,
  "background_image": "optional-image-in-folder.webp"
}
```
- `stylesheets` accepts only files in the theme folder and Google Fonts URLs.
- `backdrop: true` makes the page background blend between the section colours. Without it, only the classic colours show.

**theme.css:** every selector must start with `body.style-<id>`. A test fails otherwise. Anything left unset keeps the classic look. Variables:

| Group | Variables |
|---|---|
| Type | `--theme-font`, `--theme-h1-weight`, `--theme-h1-shadow`, `--theme-text-shadow`, `--theme-emphasis` (colour of the bold data in sentences) |
| Section backgrounds (any CSS background, including gradients) | `--theme-section-red`, `-orangered`, `-orangeyellow`, `-mango`, `-pistach`, `-charcoal`, `--theme-front-background` |
| Cards | `--theme-card-bg`, `-card-border`, `-card-radius`, `-card-shadow`, `-card-blur`, `--theme-row-radius`, `--theme-row-hover` |
| Buttons and fields | `--theme-button-bg`, `-button-color`, `-control-radius`, `-button-shadow`, `-button-hover-transform` |
| Charts | `--theme-chart-frame`, `--theme-bar`, `--theme-bar-peak`, `--theme-bar-radius` |
| Share card (plain colours, drawn on a canvas) | `--theme-share-bg` (one colour, or comma list for a diagonal gradient), `--theme-share-stripes` (band on top, or `none`), `--theme-share-accent`, `--theme-share-text`, `--theme-share-muted`, `--theme-share-font` |

Extra rules are allowed when variables are not enough. Useful class hooks:
- `.section`, `.section-bookend`, `.boks3`, `.boks2`
- `.status`, `.status-title`, `.fact-panel`, `.stat-emphasis`
- `.stats-list .item .number`, `.movie_name`
- `.poster-thumbnail`, `.illustration`, `.special-poster`
- `.btn`, `.form-control`, `.decade-chart-*`, `.habit-bar`
- `body.color-charcoal` (the outro state)

Optional sticker pictures: a theme can swap the stock illustrations by shipping SVGs with the same file names in `img/` (matched with `content: url()`). Colorful and Cinephile do this. Decorative doodles can use `::before` and `::after`, so no markup changes are needed.

## Hard constraints
- **Contrast:** body text about 4.5:1 or better. White on a bright section colour is only acceptable for large headings with a text shadow. Body text, numbers and lists should sit inside a panel. Medal rows need black text.
- **Mobile:** usable at 390px wide.
- **No new markup or copy:** only CSS and assets. Keep the order and meaning of sections.
- **Fonts:** load from Google Fonts via `stylesheets`. The CSP allows only `'self'` and Google Fonts. Inline styles and scripts do not run.
- **Scoping:** every selector under `body.style-<id>`.
- **Default look:** classic is a flat warm palette with yellow actions, see-through dark panels framed in yellow, and Roboto. A new theme should be clearly different.

## Existing themes (do not duplicate)
| Theme | Look |
|---|---|
| `winter` | Classic plus falling snow and a snowy photo |
| `colorful` | Blending gradients, frosted cards, round buttons, Outfit font, snap-scroll slides, movie-night stickers |
| `pulse` | Flat neon blocks, huge Inter type, dark sticker cards with a hard shadow, giant rank numbers |
| `cinephile` | Curtain gradients, gold frames, Bebas Neue headings, film strips at the sides, doodles at the edges, gold and crimson |

## Please deliver
1. A theme concept: mood, palette, font pairing and shape language.
2. Mockups of the front page, one list section, one fact panel, the habit chart, the outro and the share card, at desktop and 390px.
3. A concrete values table for every `--theme-*` variable above.
4. Any extra CSS rules needed (with the `body.style-<id>` prefix), plus any SVG or image assets.

---

# Reference files

Below: the empty template (theme.json and theme.css), then the complete Pulse theme as a worked example.


## themes/_template/theme.json

```json
{
    "name": "My theme",
    "description": "One line that shows under the theme's name on the Settings page.",
    "stylesheets": [
        "theme.css"
    ],
    "backdrop": false,
    "snow": false
}

```

## themes/_template/theme.css

```css
/*
 * Template for a theme. Copy this folder to web/assets/themes/<id>/ (id: lower
 * case letters, digits and dashes, no leading underscore), change the selector
 * below to body.style-<id>, and uncomment what you want to change. Every
 * variable you leave out keeps the classic look.
 */

body.style-my-theme {
    /* Type */
    /* --theme-font: 'Outfit', sans-serif;      (add a font URL to "stylesheets" in theme.json) */
    /* --theme-h1-weight: 800; */
    /* --theme-h1-shadow: 0 2px 12px rgba(0, 0, 0, 0.3); */
    /* --theme-text-shadow: 0 1px 8px rgba(0, 0, 0, 0.3); */
    /* --theme-emphasis: #ffe14d;               colour of the bold data in sentences */

    /* Section backgrounds, any CSS background. Need "backdrop": true in theme.json
       to blend between sections; without it only the colours of wrapped.css show. */
    /* --theme-section-red: linear-gradient(...);          intro */
    /* --theme-section-orangered: ...;                      movies, habits */
    /* --theme-section-orangeyellow: ...;                   shows */
    /* --theme-section-mango: ...;                          music */
    /* --theme-section-pistach: ...;                        server-wide stats */
    /* --theme-section-charcoal: ...;                       outro */
    /* --theme-front-background: ...;                       front page */

    /* Cards */
    /* --theme-card-bg: rgba(255, 255, 255, 0.14); */
    /* --theme-card-border: 1px solid rgba(255, 255, 255, 0.3); */
    /* --theme-card-radius: 1.5em; */
    /* --theme-card-shadow: 0 20px 50px -20px rgba(0, 0, 0, 0.5); */
    /* --theme-card-blur: blur(18px); */
    /* --theme-row-radius: 1em;                  list rows, chart frames, notes */
    /* --theme-row-hover: rgba(0, 0, 0, 0.45); */

    /* Buttons and fields */
    /* --theme-button-bg: #f9c74f; */
    /* --theme-button-color: #181818; */
    /* --theme-control-radius: 999px; */
    /* --theme-button-shadow: 0 8px 20px -8px rgba(0, 0, 0, 0.5); */
    /* --theme-button-hover-transform: translateY(-2px); */

    /* Charts */
    /* --theme-chart-frame: rgba(0, 0, 0, 0.3); */
    /* --theme-bar: #577590; */
    /* --theme-bar-peak: #71d2fc; */
    /* --theme-bar-radius: 6px 6px 0 0; */

    /* The share card, a picture drawn in the browser. Lists of colours use
       commas as in CSS. Anything left out keeps the classic card. */
    /* --theme-share-bg: #4a12c9, #9d1fe0, #ff4fb3;   one colour, or several for a diagonal gradient */
    /* --theme-share-stripes: #ff2e63, #ffb238, #ffe14d;   band along the top, or "none" */
    /* --theme-share-accent: #ffe14d;            the marks beside each line */
    /* --theme-share-text: #ffffff; */
    /* --theme-share-muted: rgba(255, 255, 255, 0.78);   labels and the address at the bottom */
    /* --theme-share-font: 'Outfit', sans-serif;   defaults to --theme-font */
}

/* Anything the variables can't do goes here, every selector under
   body.style-<id> so it can't touch other themes. */

```

## themes/pulse/theme.json

```json
{
    "name": "Pulse",
    "description": "Big bold type, flat neon colour blocks, dark sticker cards and giant rank numbers, in the style of a music year-in-review.",
    "stylesheets": [
        "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800;900&display=swap",
        "theme.css"
    ],
    "backdrop": true
}

```

## themes/pulse/theme.css

```css
/* Pulse: flat neon blocks, huge left-aligned type, dark sticker cards and
   giant rank numbers. Variables first, then the layout rules the variables
   can't express. Text outside a card is black on the bright blocks; text
   inside a card is white on its dark slab. */

body.style-pulse {
    --theme-font: 'Inter', 'Roboto', sans-serif;
    --theme-h1-weight: 900;
    --theme-h1-shadow: none;
    --theme-text-shadow: none;
    --theme-emphasis: #1ed760;

    --theme-section-red: #ff4fa3;
    --theme-section-orangered: #1ed760;
    --theme-section-orangeyellow: #509bf5;
    --theme-section-mango: #ff6437;
    --theme-section-pistach: #b49bc8;
    --theme-section-charcoal: #121212;
    --theme-front-background: #1ed760;

    --theme-card-bg: #121212;
    --theme-card-border: none;
    --theme-card-radius: 28px;
    --theme-card-shadow: 6px 6px 0 rgba(0, 0, 0, 0.9);
    --theme-card-blur: none;
    --theme-row-radius: 14px;
    --theme-row-hover: #242424;

    --theme-button-bg: #ffffff;
    --theme-button-color: #121212;
    --theme-control-radius: 999px;
    --theme-button-shadow: 4px 4px 0 #121212;
    --theme-button-hover-transform: scale(1.04);

    --theme-chart-frame: rgba(255, 255, 255, 0.06);
    --theme-bar: #3a3a3a;
    --theme-bar-peak: #1ed760;
    --theme-bar-radius: 999px 999px 0 0;

    --theme-share-bg: #1ed760;
    --theme-share-stripes: none;
    --theme-share-accent: #121212;
    --theme-share-text: #121212;
    --theme-share-muted: rgba(18, 18, 18, 0.72);
}

/* --- Type: huge, tight, left-aligned outside the cards --------------------- */

body.style-pulse h1,
body.style-pulse h2,
body.style-pulse h3,
body.style-pulse h4,
body.style-pulse p {
    color: #121212;
    text-align: left;
}

body.style-pulse h1 {
    font-size: clamp(2.5rem, 8vw, 5.5rem);
    line-height: 0.95;
    letter-spacing: -0.04em;
}

body.style-pulse h2 {
    font-weight: 900;
    letter-spacing: -0.03em;
    line-height: 1;
}

body.style-pulse p,
body.style-pulse h3 {
    font-weight: 600;
}

/* The outro is a dark block: light text. */
body.style-pulse.color-charcoal h1,
body.style-pulse.color-charcoal h2,
body.style-pulse.color-charcoal h3,
body.style-pulse.color-charcoal h4,
body.style-pulse.color-charcoal p {
    color: #ffffff;
}

/* --- Cards: dark slabs, white text ----------------------------------------- */

body.style-pulse .status,
body.style-pulse .status h1,
body.style-pulse .status h2,
body.style-pulse .status h3,
body.style-pulse .status h4,
body.style-pulse .status p {
    color: #ffffff;
}

body.style-pulse .status {
    padding: 1.25em 1.5em;
    text-align: left;
}

body.style-pulse .status-title {
    font-size: 1.6em;
    font-weight: 900;
    letter-spacing: -0.03em;
    padding: 0.25em 0 0.5em;
    text-align: left;
}

body.style-pulse .fact-panel {
    text-align: left;
}

body.style-pulse .fact-panel .stat-emphasis {
    font-size: 2.6em;
    font-weight: 900;
    letter-spacing: -0.04em;
    line-height: 1;
    color: var(--theme-emphasis);
}

body.style-pulse .fact-panel .special-poster,
body.style-pulse .fact-panel .illustration {
    border-radius: 18px;
}

/* --- Sections: full-height blocks, content in a grid ----------------------- */

body.style-pulse .section {
    min-height: 100vh;
    padding: 6em 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

body.style-pulse .section-bookend {
    padding: 6em 0;
}

body.style-pulse .boks3 {
    max-width: 1200px;
    padding: 0 1.5em;
    justify-content: flex-start;
    align-items: stretch;
    gap: 1.5em;
    text-align: left;
}

body.style-pulse .boks2 {
    width: auto;
    flex: 1 1 22em;
    max-width: 100%;
    padding: 0.75em 0;
    display: block;
    text-align: left;
}

body.style-pulse .boks2-flush {
    flex-basis: 100%;
}

/* --- Lists: giant rank numbers, rules instead of boxes --------------------- */

body.style-pulse .stats-list .item {
    align-items: center;
    gap: 0.75em;
    padding: 0.6em 0.25em;
    border-bottom: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 0;
    max-height: none;
    overflow: visible;
}

body.style-pulse .stats-list .item:last-child {
    border-bottom: none;
}

body.style-pulse .stats-list .item:hover {
    border-radius: var(--theme-row-radius);
}

body.style-pulse .stats-list .item .number {
    min-width: 1.4em;
    margin: 0;
    font-size: 2.4em;
    font-weight: 900;
    line-height: 1;
    letter-spacing: -0.06em;
    color: var(--theme-emphasis);
}

body.style-pulse .stats-list .item .movie_name,
body.style-pulse .stats-list .item .name {
    text-align: left;
    font-weight: 600;
}

body.style-pulse .stats-list .item:first-child {
    padding: 1em 0.25em;
}

body.style-pulse .stats-list .item:first-child .number {
    font-size: 3.6em;
}

body.style-pulse .stats-list .item:first-child .movie_name {
    font-size: 1.1em;
    font-weight: 900;
}

body.style-pulse .poster-thumbnail,
body.style-pulse .poster-thumbnail img {
    border-radius: 10px;
}

/* Medal rows of people keep dark text on their medal colour. */
body.style-pulse .gold .number,
body.style-pulse .silver .number,
body.style-pulse .bronze .number,
body.style-pulse .gold .name,
body.style-pulse .silver .name,
body.style-pulse .bronze .name {
    color: #121212;
}

/* --- Charts ------------------------------------------------------------------ */

body.style-pulse .decade-chart-title {
    font-weight: 800;
    text-align: left;
}

/* --- Share link, form, buttons -------------------------------------------------- */

body.style-pulse .btn {
    font-weight: 800;
    border: 2px solid #121212;
}

body.style-pulse .form-control {
    border: 2px solid #121212;
    font-weight: 600;
}

body.style-pulse .boks:not(.section) h1,
body.style-pulse .front-column h1 {
    text-align: center;
}

/* --- Small screens --------------------------------------------------------------- */

@media (max-width: 768px) {
    body.style-pulse .section,
    body.style-pulse .section-bookend {
        padding: 4em 0;
    }

    body.style-pulse .boks3 {
        padding: 0 1em;
        gap: 0.75em;
    }

    body.style-pulse .boks2 {
        flex-basis: 100%;
    }

    body.style-pulse .stats-list .item .number {
        font-size: 2em;
    }

    body.style-pulse .stats-list .item:first-child .number {
        font-size: 2.8em;
    }
}

```
