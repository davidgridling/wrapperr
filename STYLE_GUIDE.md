# Wrapperr UI style guide

This is the reference for every change to the Wrapperr interface (`web/`).
It describes the current look and makes it binding.

**The rule:** a UI change either follows this guide or updates it in the same
pull request. If a change needs something the guide does not cover, add it
here. If it goes against the guide on purpose, change the guide and say why
in the PR. If you find code that goes against the guide, fix it (or the
guide) in the same PR, or open an issue for it.

When the guide and the code disagree, the guide wins for new code. Don't copy
an old pattern from a nearby file if the guide says otherwise.

---

## 1. Identity

Wrapperr is a festive, year-end gift: warm, playful and a little cheeky (the
default copy jokes about the user's habits). The look is a **flat, warm
palette with soft, see-through dark panels framed in yellow**, with yellow
action buttons and flat illustrations. Everything is **centred**.

There are two surfaces. They share the same palette, font and parts, but they
have different jobs:

| Surface | Pages | Stylesheet | Job |
|---|---|---|---|
| **Wrapped** (public) | front page `/`, wrapped page, share links | `web/assets/css/wrapped.css` | Show the user's year. Big type, lots of air, colour changes per section. |
| **Admin** | `/admin`, `/admin/tautulli`, `/admin/settings`, `/admin/customization`, `/admin/caching`, `/admin/logs`, `/admin/users` | `web/assets/css/admin.css` | Set up the server. A sidebar and cards on a light page (dark when the system is dark). |

A new page belongs to one of the two surfaces and uses that surface's
stylesheet. Don't add a third stylesheet or a CSS framework.

### 1.1 Themes of the wrapped surface

The public pages can have more than one **theme**, picked by the admin under
Customization ("Look of the wrapped pages" table, `wrapped_style`). A theme is a folder
with a `theme.json` and a stylesheet, either shipped in `web/assets/themes/<id>/`
or added by the admin in `config/themes/<id>/` (served at `/themes/<id>/<file>`;
a folder there with the id of a shipped theme replaces it). The server
lists them (`modules/themes.go`), sends the chosen one in the version reply
(`wrapped_theme`) and `applyWrappedTheme()` (`functions.js`) applies it.
`web/assets/themes/README.md` explains how to make one.

| Theme | What it is |
|---|---|
| `colorful` (shipped, **default**) | Gradient per card that blends into the next, frosted panels, round buttons, Outfit font; the stock illustrations are swapped for movie-night stickers (`themes/colorful/img/`, matched by file name with `content: url()`). The reference look of the card deck (4.1). An empty or unknown `wrapped_style` gives this theme. |
| `classic` (built in) | Everything else in this guide: `wrapped.css` alone. |
| `winter`, `pulse`, `cinephile` | Examples in `docs/themes-examples/`, not shipped. Copy one into `config/themes/` to use it. They were made for the scrolling page and are not yet adjusted to the card deck. Winter adds falling snow and a snowy photo (§5.14); Pulse is flat neon blocks with huge type; Cinephile is curtain gradients with gold frames and film strips. |

- **Classic is the baseline.** The rest of this guide describes it, and a theme's variables fall back to it. Layout,
  markup, copy and behaviour are the same in every theme. A theme only changes
  colour, type and shape.
- A theme sets `--theme-*` variables on `body.style-<id>`, which the shared
  `theme-base.css` turns into the look. A variable it doesn't set keeps the
  classic value. Extra rules are allowed, every selector under
  `body.style-<id>` (a test checks this), so a theme can't change another.
- A theme's files are loaded only when it is picked. A theme may use its own
  colours and font (that's the point), but must keep the contrast rules of 2.4
  for body text and stay readable at 390px.
- **New wrapped components must work in every theme.** If a component needs
  colours or shapes a theme may want to change, give it a `--theme-*` variable
  with the classic value as the fallback in `theme-base.css`, and list it in
  the themes README and in `_template/theme.css`.
- The admin surface has no themes. It has a light and a dark scheme that follow the system (2.5).

---

## 2. Colour

### 2.1 Tokens

The palette is defined as CSS custom properties in `:root` at the top of
**both** stylesheets. The two `:root` blocks must stay identical: a token added
to one goes into the other too.

| Token | Value | Role |
|---|---|---|
| `--yellow` | `#F9C74F` | **The accent.** Buttons, panel borders, table borders, badges. The only colour used for actions. |
| `--white` | `#f1f1f1` | Text on dark and coloured surfaces. Input backgrounds. |
| `--black` | `#181818` | Text on yellow, white, light blue and medal backgrounds. Also the wrapped page's base `body` colour. |
| `--charcoal` | `#414141` | Solid dark surface: tables, user list, modal, loading screen, wrapped outro section. |
| `--grey` | `#d3d3d3` | Neutral (idle) result button, modal close cross. |
| `--charcoal-accent-red/green/blue` | `65` each | Channels of `--charcoal` for `rgba(..., 0.75)`, the **panel** fill. |
| `--red` | `#F94144` | Error, inactive, failed. First wrapped section (intro). |
| `--orangered` | `#F3722C` | Wrapped movies section. |
| `--orangeyellow` | `#F8961E` | Wrapped shows section. |
| `--mango` | `#F9844A` | Wrapped music section. Front-page background (behind the optional winter photo). |
| `--pistach` | `#90BE6D` | Wrapped server-wide section. |
| `--green` | `#43AA8B` | Success, active, "test passed". |
| `--blue` | `#277DA1` | Wrapped chart colour. |
| `--lightblue` | `#71d2fc` | Wrapped chart peak. |
| `--queenblue` | `#577590` | Wrapped chart bars. |
| `--cadetblue` | `#4D908E` | Spare. |

The admin pages use the tokens of 2.5, not these (only `--yellow`, `--green`,
`--red`, `--blue` and `--black` are shared).

Two fixed colour sets are allowed outside the tokens because they mean one
specific thing:

- **Medals** for the top three rows of a leaderboard: gold `#d4af37`, silver
  `#C0C0C0`, bronze `#cd7f32` (`.gold`, `.silver`, `.bronze`).
- **Habit chart** bars: `--queenblue`, with the peak bar in `--lightblue`.
- **Decade chart** bars: `rgba(100,150,200,0.7)` normal,
  `rgba(255,200,50,0.8)` peak year, `rgba(80,80,80,0.3)` no data.

### 2.2 Rules

- Use `var(--token)` for every colour. No new hex, `rgb()` or named colours
  (`white`, `lightgrey`) in CSS or JS. If you need a new colour, add a token
  to both `:root` blocks and to the table above.
- **Yellow means "you can act here".** Don't use it for decoration or for
  headings.
- **Green/red mean success/failure.** Use them for state only (badges, button
  result, log lines). Don't use red for decoration. On wrapped pages, red is
  also the intro section colour. That's a section colour, not a state.
- Page background per surface: admin = `--bg` (2.5); front page = `--mango`
  under `#background_image` (blurred 8px, winter photo when the winter theme
  is on); wrapped page = the section colour (2.3).

### 2.3 Wrapped section sequence

The wrapped page's `body` background changes to match the card on screen
(`storyGoTo` in `storyCards.js`, `.color-*` classes, 1s transition). Each
`.boks` section (a card) declares `data-color`. The default order is fixed:

| Section | `data-color` |
|---|---|
| Intro | `red` |
| Movies | `orangered` |
| Shows | `orangeyellow` |
| Music | `mango` |
| Habits (when you watch) | `orangered` |
| Server-wide stats | `pistach` |
| Outro | `charcoal` |

A new section takes the colour of the group it belongs to. A new kind of
section gets a new token and a new `.color-*` class, inserted in order.

### 2.4 Contrast

Measured (WCAG ratio):

| Pairing | Ratio | Use |
|---|---|---|
| `--white` on panel over any section/page colour | 5.9–7.4 | ✅ Body text |
| `--white` on `--charcoal` | 9.0 | ✅ Body text |
| `--black` on `--yellow` | 11.3 | ✅ Buttons, badges |
| `--black` on `--lightblue` | 10.4 | ✅ Info box |
| `--white` on bare section colour (red 3.2, orangered 2.6, mango 2.2, orangeyellow 2.0, pistach 1.9) | ≤3.2 | ⚠️ Large headings **with** the text shadow only |
| `--white` on gold / silver / bronze | 1.9 / 1.6 / 2.8 | ❌ Use `--black` |
| Admin tokens (2.5), every text/background pair in light and dark | ≥ 5.4 | ✅ Checked; keep it when adding tokens |

So:

- Body text, numbers and lists always sit **inside a panel**. Text set
  straight on a section colour is limited to the section heading block
  (`h1`/`h2`/`h3`, plus the intro/outro lines), and keeps the shadow
  `1px 1px 2px #555`.
- Text on yellow, white, light blue or medal colours is `--black`.
- State text (errors) goes on a light surface or in a badge, not as red
  text on a dark panel.

### 2.5 Admin tokens

The admin surface has its own tokens in `admin.css`, set on `:root` with a
dark override in `@media (prefers-color-scheme: dark)`. Use the token, never a
hex value, so both schemes keep working.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#f3f4f6` | `#14171a` | Page background. |
| `--surface` | `#ffffff` | `#1d2125` | Cards, sidebar, inputs, tables. |
| `--surface-2` | `#f7f8fa` | `#252a2f` | Table header, nested groups, hover. |
| `--border` / `--border-strong` | `#dde1e6` / `#c3c9d0` | `#343a40` / `#4a525a` | Card and table lines / input borders. |
| `--text` / `--muted` | `#1b1f24` / `#59636e` | `#eceff2` / `#a3acb5` | Text / secondary text. |
| `--accent` (`--yellow`) | `#F9C74F` | same | Primary button, active page marker. Text on it is `--on-accent` (`--black`). |
| `--accent-soft` | 28% yellow | 20% yellow | Active sidebar link, server badge. |
| `--focus` | `#1a6f95` | `#71d2fc` | Focus ring, links, checkboxes. |
| `--danger` / `--danger-bg` | `#b3262b` / `#fdeceb` | `#ff8a8d` / `#3a2021` | Errors, inactive, needs setup. |
| `--success` / `--success-bg` | `#14694f` / `#e3f4ee` | `#6fd3b3` / `#17302a` | Success, active. |
| `--info-bg` | `#e7f2f7` | `#182a33` | Notices. |

Icons are black SVGs. On the dark scheme the ones outside a yellow button get
`filter: var(--icon-filter)` (invert).

---

## 3. Typography

- **One family: Roboto**, regular (400), from Google Fonts (`<link>` in each
  HTML page; allowed by the CSP in `middlewares/headers.go`). The fallback is
  `sans-serif`. Don't add other families. The only exception is the
  snowflake glyphs, which use Arial. The colorful theme (1.1) uses Outfit instead,
  loaded only with that theme.
- Only weight 400 is loaded. Bold is the browser's synthetic bold, used
  for headings and `<b>`. Don't use other weights.
- Everything is **centre-aligned** except inside list rows (see 5.9).
- Sizes are in `em`.

### Wrapped scale (`wrapped.css`)

| Element | Size | Weight | Notes |
|---|---|---|---|
| `h1` | 2.5em | bold | Section title, app name on front page. Line-height 110%. |
| `h2` | 2em | normal | Section subtitle. |
| `h3` | 1.5em | bold | Heading inside a panel, e.g. "Shareable link". |
| `p` | 1.25em | normal | Body text, and the third line (quip) under a section title. |
| `.status` panel text | 1.25em | normal | Panel body. |
| `.status-title` | 1.25em (of panel) | normal | Title inside a top-list panel. |
| Button label (`.btn-label`) | 1em | normal | `--black`. |
| `.warning` | 0.75em | normal | Small notes. |

### Admin scale (`admin.css`)

Roboto 400 / 500 / 700, sizes in `rem`, body 1rem on a 1.5 line height.

| Element | Size | Weight | Notes |
|---|---|---|---|
| Brand (`.admin-brand-name`) | 1.35rem | bold | Application name in the sidebar. |
| `h2` | 1.5rem | bold | Page title (`.admin-page-head`), and form titles: "Admin login", "Create admin". |
| Card title (`.admin-card-title`, an `h3`) | 1.05rem | 500 | Names a card. |
| `label` | 0.9rem | 500 | Above its field. |
| `.form-control` | 1rem | normal | Inputs, selects. |
| Button label (`.btn-label`) | 1rem | 500 | `--on-accent`. |
| `.form-note`, `.warning` | 0.9rem / 0.95rem | normal | A line of explanation; a notice. |
| Table header | 0.8rem | 500 | Capitals, `--muted`. |

### Emphasis in sentences

In generated sentences on the wrapped page, the **data** is bold and the
framing is plain: `<b>The Last Cartographer</b> (2011)`, `<b>51 days, 21
hours and 54 minutes</b>`. The year in brackets stays regular. Don't bold
framing words, and don't use italics, colour or capitals for emphasis.

---

## 4. Layout and spacing

### 4.1 Wrapped pages

The wrapped page is a deck of cards, one full-screen card at a time
(`web/js/storyCards.js`, `web/assets/css/story.css`). The viewer steps with
the Next and Back buttons, the progress bar, the arrow keys or a swipe; the
page itself does not scroll.

```
┌──────────────────────── body (card colour) ───────────────────────────┐
│ ▬▬▬▬ ▬▬▬▬ ▬▬▬▬ ▬▬▬▬ ▬▬▬▬ ▬▬▬▬ ▬▬▬▬ ▬▬▬▬   progress (one segment each) │
│ MOVIES!                                                      02 / 08   │
│                          h1  Movies!                                   │
│                  h2  You watched 21 movies...                          │
│                         h3  (quip)                                     │
│  ┌─ .boks3 (flex, wrap, centred) ─────────────────────────────────┐    │
│  │ ┌ .boks2 30em ┐   ┌ .boks2 30em ┐   ┌ .boks2 30em ┐            │    │
│  │ │ [Sort btn]  │   │ ┌─.status──┐ │   │             │            │    │
│  │ │ ┌.status──┐ │   │ │ text     │ │   │             │            │    │
│  │ │ │ list    │ │   │ │ poster / │ │   │             │            │    │
│  │ │ └─────────┘ │   │ │ illus.   │ │   │             │            │    │
│  │ └─────────────┘   │ └──────────┘ │   └─────────────┘            │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                       [ ← Back ]   [ Next → ]                          │
└────────────────────────────────────────────────────────────────────────┘
```

- **Cards.** Each card is an entry of `storyCards` (`storyCards.js`): an `id`,
  an `enabled()` test and a `build()` that returns its slide as one
  `.boks.section` with `data-color`. The admin chooses which cards show and
  in what order under Customization → Cards (`wrapperr_customize.deck`, a list
  of `{id, enabled}`; `files.NormalizeDeck` keeps it valid and `storyDeck()`
  applies it). A new card needs its id in `files.DeckCardIDs`, a row label in
  `deckCardLabels` (`customization.js`) and an entry in `storyCards`. A builder that finds nothing returns `""`
  and the card is skipped. A new card is a new entry and builder, in the
  position it should have in the deck.
- **Card anatomy** (`web/js/designCards.js`, `web/assets/css/cards.css`). Every
  card is built from the same parts, in this order: a *hero* (lead-in, one big
  number or word, caption, quip), a *feature* (the title of the year with its
  poster), a ranked *list*, labelled *blocks* (hour grid, month grid, weekday
  split bar), a *spacer* that pushes the rest down, and a grid of *tiles* (a
  small mono label over a value). A part with no data is left out. Builders
  return one `.boks.section.card` with `data-card="<id>"` (themes key off it),
  `data-color` (the colour slot) and `data-kicker` (the name in the top bar).
  Text is page text (`wrapperr_card_*`, §6).
- **Card colours.** `cards.css` colours a card with the `--card-*` variables
  (`--card-fg`, `-muted`, `-accent`, `-tile`, `-rule`, ...) and falls back to
  light text on the section colour. A theme gives every card its own colours
  by setting them under `body[data-card="movies"]` (the `wrapped-2026` example
  does, and also colours the progress bar, kicker and buttons).
- **Where the cards differ from the Plex Wrapped 2026 design.** The design is
  the target; these are the differences, and why.
  - *Colours:* the shipped Colorful theme uses its six gradient slots; only the
    `wrapped-2026` theme has one flat colour per card. The design has no Music card, so
    Music takes the blue of the design's accent options (`#5B78FF`) there.
  - *Navigation:* Back and Next sit in the bottom bar and the progress bar
    jumps; the design has only a full-width Next that changes its label
    ("Let's go", "See your card"). The label does not change per card.
  - *Intro:* the headline is the editable intro title ("Hey there, ...") and
    not the fixed "Plex Wrapped"; the stripes are the design's.
  - *Counts:* "movies", "episodes", "shows" and "tracks" are distinct titles the user
    played in the period (the design does not say which); the lists are cut at the top-list limit.
  - *Time:* the flights joke keeps the design's wording (Vienna to Sydney, 20 h).
    The "marathon" tile says how long the longest sitting was, with no title (the data
    has none).
  - *Movies:* the fourth tile is "Most paused" (the design's "Longest sit" is
    not per movie). *TV:* "Finished" needs the Tautulli metadata cache and shows
    nothing until it is filled.
  - *Clock:* the percentage is of watching time, not of plays, and the weekend
    warrior has no hour window. The "vampire" persona does not exist.
  - *Habits:* the weekday caption gives the hours on those days (the design: plays).
  - *Alter ego:* the persona name comes from the editable genre list
    (`wrapperr_card_ego_names`, "Genre=Name|..."), else "The {genre} Gremlin".
    "The abandoner" needs the Tautulli metadata cache and a show with at least 5
    episodes; "Prediction for next year" is this year's top genre, hours and
    weekday carried forward (no trend).
  - *Requests:* "Average wait" is left out (the data has no request-to-available time).
    "Slowest delivery" replaces it, "Crowd pleaser" counts plays, and "Top genre asked
    for" reads the genres Seerr returns for each request.
  - *Server:* "Busiest night" is "Busiest day here" (a weekday, not a night). "Library
    growth" counts titles Tautulli lists as recently added during the period; it is
    fetched in the background, so the tile appears on a later visit, and it counts
    at most 4 000 movies and 4 000 shows per server.
  - *Server card and the leaderboard setting:* rank, hidden gem, busiest day and library
    growth are only worked out while "leaderboard" is on (Customization, server-wide
    statistics). With it off the card shows the totals and top lists only.
  - *Library growth* counts every library of every server, not only the ones in
    `tautulli_libraries`.
  - *Summary:* the preview and the saved PNG (`shareCard.js`) show the same data
    (`shareCardData()`) in the design's summary layout.
  - *Posters:* the Music feature has no poster (the server does not offer
    artist pictures).
  - *Binge* is not a card of its own any more: its tiles are on the TV card.
- **Chrome** (`#story_chrome`): a segmented progress bar (each segment is a
  button that jumps to its card), the card's `h1` as a small uppercase kicker,
  a `NN / MM` counter, and Back / Next buttons at the bottom (`.btn`, so they
  follow the theme). Their words are the page texts `wrapperr_story_previous`
  and `wrapperr_story_next`. Back is disabled on the first card, Next on the
  last. Arrow keys and a sideways swipe do the same; nothing steps on a plain
  tap, so the sort buttons and links inside a card keep working.
- **One screen.** A card fills the screen (`100%`, padded clear of the chrome).
  A card taller than the screen scrolls inside itself; its content starts at
  the top, and a short card is centred. Themes must not size a card for page
  scrolling (no `min-height: 100vh`, no scroll snap): `story.css` overrides
  those, but a theme should not set them.
- **Accessibility.** A card is `role="group"` with
  `aria-roledescription="slide"`. Moving by button, segment or key puts focus
  on the new card so a screen reader starts reading there; the first card is
  shown without taking focus. Inactive cards are `display: none`.
- Inside a card: heading block first (`h1`, `h2`, optional `p` quip), then a `.boks3` row of
  `.boks2` columns (30em, max 100%, padding 2em) that wraps on narrow screens.
- Each column holds one `.status` panel (`.status.fact-panel` for a single
  fact), optionally with its sort button above it. A column that stacks
  several panels is `.boks2.boks2-flush`.
- A section with **nothing to show** (0 movies, shows or tracks) keeps the
  same shape: heading block, then one fact panel with `bored.svg`
  (`empty_section_html()` in `get_stats.js`).
- **Intro and outro** are two columns: illustration on the left
  (`.illustration-full`), `h1` + `h2` on the right (`.bookend-text`). The
  outro's buttons sit below in `.section-actions`.
- Front page: a single centred 30em column (`.front-column`): gift
  illustration (12.5em, a link home, `.front-gift`), intro text, one `.status` panel with the app name as `h1`,
  the field or Plex button, then results.

### 4.2 Admin pages

```
┌─ sidebar 16rem ─┐ ┌─ main (max 62rem) ────────────────────────────────┐
│ Wrapperr        │ │ Settings                      ← .admin-page-head  │
│ ADMIN           │ │ The wrapped period, time zone…                    │
│ ▸ Overview      │ │ ┌─ .admin-card ────────────────────────────────┐ │
│   Tautulli      │ │ │ Wrapped period                ← card title   │ │
│   Settings  ◂   │ │ │ label        label        label              │ │
│   Customization │ │ │ [ input ]    [ input ]    [ input ]          │ │
│   Caching       │ │ └──────────────────────────────────────────────┘ │
│   Log           │ │ ┌─ card ───────────────────────────────────────┐ │
│   Users         │ │ │ …                          [ ✓ Save ]        │ │
│   Account       │ │ └──────────────────────────────────────────────┘ │
│ ─────────────── │ │            ( Wrapperr | Admin | GitHub )          │
│ ✕ Sign out      │ └───────────────────────────────────────────────────┘
└─────────────────┘
```

- Every page has the shell: the **sidebar** (`#admin_sidebar`, built by
  `adminShowShell()`: brand, one link per page of `ADMIN_PAGES`, Sign out) and
  `main` with the page in `#setup`. The current page's link is
  `.is-active`. Before sign-in (login, first-time setup) the body has
  `.admin-bare`: no sidebar, a centred card. Pages add a page by adding it to
  `ADMIN_PAGES` and to the `/admin/...` routes.
- On screens up to 768px the sidebar is a bar on top: brand and Sign out on one
  row, the page links scrolling sideways under them.
- A page starts with `adminPageHeaderHtml()`: its title and one line about it
  (from `ADMIN_PAGES`). No Return button; the sidebar is the way back.
- The page is a stack of **cards** (`.admin-card`). A card is built by
  `adminRender(html)` from the parts of the page that are separated by a rule:
  `<div class="form-group newline"><hr data-title="Posters"></div>`. The rule's
  `data-title` is the title of the card after it; a first card gets its title
  from a rule at the top of the form. Group related fields in a card; start a
  new card for a new topic. A page without rules gets one card. A page that
  lays itself out, like the overview, calls `adminRender(html, false)`.
- In a card, fields are `.form-group` blocks in a grid (columns of at least
  15rem: up to three per row on desktop, one on mobile). A
  `.form-group.newline` and anything that is not a field (notice, table,
  message) takes the whole row.
- The page's **primary action** (Save, `done.svg`) is the last element, in the
  last card, with its result line (`adminFormMessageHtml(id)`) just above it.
  Put any "clear cache now" checkboxes for that save above those.
- The **overview** (`/admin`) is a grid of tiles (`.admin-tile`): icon and
  title, a line about the page, and a badge when the page needs setup
  (`.badge-warn`) or can't be used yet (`.is-disabled`, not a link).
- The **account** page (admin username, password, MFA) is `/admin?page=account`.

### 4.3 Spacing and shape

- Spacing is in `em` (wrapped) or `rem` (admin), in steps of `0.25`; `0.5` is
  the usual gap (form-group padding, panel padding, button margin).
- Corner radius, two values per surface. **Wrapped:** `0.5em` for everything
  (panels, buttons, inputs, notices, messages, chart frame). **Admin:**
  `0.75rem` for containers (cards, tiles, modal) and `0.5rem` for controls
  (inputs, buttons, tables, notices, messages); badges are pills. Images keep
  their own: `4px` poster thumbnails, `8px` big posters. Don't add new radius
  values.
- Shadow. **Wrapped:** panel `0 2px 2px 0 rgba(0,0,0,.2), 0 1px 1px 0
  rgba(0,0,0,.19)`; posters `0 2px 4px rgba(0,0,0,.2)` (thumb), `0 4px 8px
  rgba(0,0,0,.3)` (big); no other shadows. **Admin:** `--shadow` on cards and
  tiles, and the modal's own; nothing else.

### 4.4 Responsive

- Every page must work at **390px wide** with no horizontal scroll, as well
  as at desktop width. Widths are fixed `em` values capped by
  `max-width: 100%`, and flex rows wrap (admin: grid columns that wrap).
- The only breakpoint is `@media (max-width: 768px)` in `wrapped.css`
  (smaller posters). Add rules to that block instead of creating new
  breakpoints.

---

## 5. Components

### 5.1 Panel

The main container of each surface.

| | Wrapped `.status` | Admin `.admin-card` |
|---|---|---|
| Fill | `rgba(charcoal, 0.75)` | `--surface` |
| Border | `0.12em solid var(--yellow)` | `1px solid var(--border)` |
| Radius | `0.5em` | `0.75rem` |
| Text | `--white` | `--text` |

On the wrapped pages the see-through fill takes on the page colour (brown on
mango, olive on pistach, maroon on red). That's intended. Nested surfaces
inside a wrapped panel (tables, user list, modal) use solid `--charcoal` with a
1px yellow border. In the admin, nested surfaces (optional groups, table header)
use `--surface-2`.

### 5.2 Button

Build buttons with `buttonHtml()` (`functions.js`), never by hand:

```js
buttonHtml({label: "Save", icon: "done.svg", id: "save_button", action: "save", type: "submit"})
// <button class="form-control btn" type="submit" id="save_button" name="save_button" data-action="save">
//   <img src=".../assets/done.svg" class="btn_logo" alt=""><span class="btn-label" id="save_button_text">Save</span>
// </button>
```

- Yellow fill, black label, no border, an icon to the **left** of the label
  (`.btn_logo`, 1em, 0.5em gap). Every button has an icon.
- Width: admin buttons fit their label; wrapped buttons are 100% of their
  column. The wrapped **sort toggle** is the one compact variant:
  `className: "btn-compact"`.
- **Disabled:** set only the `disabled` property (`setButtonEnabled(id, on)`);
  `.btn:disabled` dims it to 50%. Disable a button while its request is
  running. Don't set `style.opacity`.
- **Result button** (Tautulli "Test connection"): `.btn-neutral` (white with a
  border) while idle, then `.btn-success` (green) or `.btn-failure` (red) with
  white text, with the reason in a form message under it.
- **Needs setup:** on the admin overview, a tile whose page still has to be
  filled in shows a `.badge-warn` "Needs setup".
- **Icon-only** buttons (`iconButtonHtml()`, class `.icon-btn`) are allowed
  only in table rows (yellow 2em square) and in the share-link bar (bare
  icon). `title` is required and doubles as the `aria-label`.
- The label is `<span class="btn-label">`. `<p2>` is gone; don't bring it
  back.

### 5.3 Icon set

Icons are single-colour black SVGs in `web/assets/`. One meaning per icon:

| Icon | Meaning |
|---|---|
| `done.svg` | Confirm / submit / save / log in / unwrap |
| `close.svg` | Sign out, close |
| `trash.svg` | Delete, remove (destructive only) |
| `restart.svg` | Return / go back |
| `share.svg` | Create or copy a share link |
| `config.svg` | Open a settings page |
| `tweak.svg` | Change how something is shown: sort toggle, expand custom text |
| `synchronize.svg` | Refresh, sync, test connection |
| `plus.svg` | Add |
| `download.svg` | Cache / fetch data |
| `document.svg` | Log, history |
| `users.svg` | Users |
| `about.svg` | Info / explanation |
| `external-link.svg` | Opens something outside the page (Plex sign-in, open a share link) |
| `gift_icon.svg` | View a user's wrapped page |

Icons are drawn as glyphs (paths, a 24×24 viewBox), not converted from
coloured artwork: they must read at 1em.

A new meaning gets a new icon in the same style (flat, black, square
viewBox) and a row in this table.

### 5.4 Form field

```html
<div class="form-group">
  <label for="x" title="Longer explanation.">Short label:</label>
  <input type="text" class="form-control" id="x" />
</div>
```

- The label sits **above** the field, ends with a colon, and has a
  `title` with the longer explanation. Optional fields add ` (Optional)`.
  Fields that need a restart add `(requires restart)`. Admin labels are left
  aligned, wrapped ones centred.
- Inputs: admin `--surface` fill, 1px `--border-strong`, left aligned, the
  full width of their grid column, a `--focus` ring on focus; wrapped: white
  fill, no border, centred text, 100%.
- Multi-line text: `<textarea class="form-control">` (add `.textarea-tall`
  for the 5-line front-page texts).
- Checkboxes: admin shows the box in front of the label text (also when the
  box follows the label in the markup); wrapped forms don't have any.
- The result of a form goes in a **form message** (5.5) above the submit
  button, set with `showFormMessage(id, text, state)`.

### 5.5 Notices

- **Admin notice** (`.warning` in `admin.css`): `--info-bg` fill, a 0.3rem
  `--focus` bar on the left, left aligned text, the width of the card. Put it
  directly above the setting it is about. No "!" in the text.
- **Wrapped note** (`.warning` in `wrapped.css`): small yellow box with black
  0.75em text, for short notes inside a panel.
- **Form message** (`.form-message`, both stylesheets): the result of an
  action. Wrapped: a `--white` box with black text and a 0.3em left bar. Admin:
  `--surface-2` with a 0.3rem left bar. `--red`/`--danger` for errors
  (`.form-message-error`, tinted), `--green`/`--success` for success
  (`.form-message-success`, tinted). It's hidden while empty. Always set it with
  `showFormMessage()`, which uses `textContent`.

### 5.6 Tables (admin)

A real `<table class="data-table">` inside a `.table-scroll` box (1px
`--border`, rounded, max 18rem high, scrolls both ways; `.table-scroll-tall`
drops the height limit). Cells are transparent on `--surface` with a bottom
line, left aligned (`.data-table-centered` centres them, as on the users
page); the header row is `--surface-2`, small capitals in `--muted`, and stays
at the top while scrolling. Rows tint on hover. Column widths go in CSS per
table (`.log-table th:nth-child(1)`), not in `style=`. Log lines are
monospace; ones with a state get `.cache-line-error` / `.cache-line-success`
(tinted with a bar on the left). Never build a table out of `div`s with fixed
widths.

### 5.7 Badges

Small, inline, pill-shaped (`.badge`):

- Server name: `.tautulli-server-badge`, `--accent-soft` with `--text`.
- State: `.badge-ok` / `.user-active-true` (`--success` on `--success-bg`),
  `.badge-warn` / `.user-active-false` (`--danger` on `--danger-bg`).

### 5.8 Optional group and modal (admin)

- A group of rarely changed fields (`.form_block`, the customization "Custom
  text" groups) is hidden (`.form_hidden`, `display: none`) and shown
  (`.form_shown`) by a `tweak.svg` "Custom text" button under it. The block is
  a `--surface-2` box with a border, with its fields in the card's grid. The
  three cases of a section's text are `.form_block-plural` (several),
  `.form_block-singular` (one) and `.form_block-none` (none); a caption on the
  group says which.
- Modal (`.modal`): 55% black overlay, a `--surface` box with a border and the
  large shadow, and a close cross at top right (a `<button class="close">`
  with `aria-label`).

### 5.9 Top list (wrapped)

A `.status` panel with a `.status-title` and a `.stats-list` (scrolls past
75em). Each row is an `.item`: rank number left (`1.`), optional poster
thumbnail (60×90, 48×72 on mobile), then the details right-aligned with
the **title in bold**, then duration, then play count, one per line. The
top three rows of a **leaderboard of people** get medal backgrounds. Media
lists don't. Rows expand on hover to show clipped text; a normal row turns
`--charcoal`, a medal row keeps its colour (its text is black).

### 5.10 Poster and illustration

- In a fact panel the order is: sentence, then image, then a follow-up line.
  Use the poster (`.special-poster`, max 200×300) when the fact is about one
  title. Otherwise use an illustration.
- Illustrations (`web/assets/img/*.svg`) are flat scenes in the same style
  with blue figures and yellow/orange accents. In panels they are
  `.illustration` (15em, centred; `.illustration-spaced` adds 1em above and
  below); in the intro/outro `.illustration-full`. They are decorative:
  `alt=""`. A new
  illustration must match that style. Each one has a fixed meaning (e.g.
  `bored.svg` = nothing to show, `old-man.svg` = oldest item,
  `champion.svg` = completion, `awards.svg` = most played).

### 5.11 Loading

- The `loading.svg` spinner (a spinning film reel) (`.spinner`) sits on a 4em white square with
  1.5em radius and 1em padding, centred.
- The wrapped page opens behind a full-screen `--charcoal` `#loading`
  overlay that fades out (2s) when the stats are ready.

### 5.12 Footer

The public pages (front page, wrapped page) have no footer. The admin pages
show a quiet centred line under the content (`.footer-link` in `admin.css`):
`Wrapperr | Admin | GitHub (<version>)`.

### 5.13 Share link

At the end of the wrapped page and on the front page after sign-in, built by
`shareLinkHtml(prefix, deleteAction)` and shown with `showShareLink(prefix,
url)` (`functions.js`): the heading "Shareable link (valid for 7 days):", a
white bar with the URL (black 0.8em text, selectable) and icon buttons on
its right: copy (`share.svg`), open (`external-link.svg`), delete
(`trash.svg`, only where the user can delete it). The result of copying
shows in the box's form message.

### 5.14 Winter theme

The `winter` example theme (`docs/themes-examples/winter`, 1.1) adds two layers of falling snowflakes (❅ ❆ ❄) and the blurred
`background.webp` photo behind the front page. It's the only
decorative motion of a theme, and it's off on the wrapped page.

### 5.15 Habit chart (wrapped)

A small bar chart inside a `.status.fact-panel`, built by `activityBarChart()`
in `get_stats.js`: the decade chart's frame (`.decade-chart-frame`) with one
`.habit-bar` per hour, weekday or month, scaled to the largest value, the peak
bar `.habit-bar-peak`, and a label row (`.habit-chart-axis`) under it. Each bar's
`title` gives the exact value. Bar heights are the one inline style, as they
come from the data. It has no legend: the sentence above it names the peak.

### 5.16 Share card (wrapped)

The "Save share card" button on the last section draws a 1080x1350 PNG of the
user's highlights on a canvas in the browser (`web/js/shareCard.js`), then opens
the share sheet on touch devices that can share files, or downloads it. The card is
a picture of the same summary the last card shows (cream card, the stripe, two coloured
top lists and coloured tiles). Its colours are fixed, like that card's; only the font follows
the theme (`--theme-share-font`, else `--theme-font`). Its wording is page text (`wrapperr_share_card_*`, §6).
The layout is the summary: the title and brand, the hours watched in one big number, the
top five movies and shows side by side, and up to six tiles (watching style, alter ego,
top day, top binge, requests, rank). A block is left out when the page does not show
that statistic, and the blocks below move up.

---

## 6. Words

- **Sentence case** for headings, buttons and labels: "Sign out",
  "Add Tautulli server", "Application name". Product names, acronyms and
  named features keep their capitals: Plex, Tautulli, Wrapperr, HTTPS, URL,
  "Plex Auth" (the documented sign-in mode), "HTTP Basic".
- Buttons name the action: "Save", "Log in", "Sync with Tautulli",
  "Test Tautulli connection". The result message uses the same verb ("Saved").
- Admin labels are short and end with a colon. The details go in `title`.
- Errors say what failed and what to do next, in plain words, without
  apologising.
- **Public-page wording is configuration.** Every user-facing string on the
  front page, wrapped page and share links lives in `wrapperr_customize`
  (`files/configDefault.json`) so admins can translate it. Never hard-code
  it in JS or HTML. There are two kinds:
  - **Wrapped content** (titles, sentences, units): read from `functions`
    in `get_stats.js`, with its own field on the customization page.
  - **Buttons and messages** ("Unwrap", "Sign out", share box, errors): the
    page-text keys. Use `pageText("wrapperr_...")` in JS, and
    `data-page-text="wrapperr_..."` (or `data-page-text-alt`) on static
    markup. The server sends them as `wrapperr_text` in the version reply.
    A new one needs: a field in `models.WrapperrCustomize` listed in
    `pageTextFields()`, a default in `configDefault.json` **and** in
    `pageTextDefaults` (`functions.js`; a test checks they match), and an
    entry in `pageTextFields` in `customization.js`. Empty values go back to
    the default, so no migration is needed.
  - Only the loading screen's "Loading..." and the error shown when the
    version reply itself fails stay in English, since the wording isn't
    known yet.
- The default voice is cheeky and friendly ("You're not watching the credits
  like a nerd, are you?"). Admin copy is plain and factual.

---

## 7. Feedback and dialogs

- Show results **in the page**: a form message (5.5) next to the form, a
  state colour on the button, or a line in the result table. If a page
  can't load at all, `showAdminPageError(text)` replaces the body with the
  error and a Reload button. Don't reload automatically: a failing request
  would loop.
- `confirm()` is allowed only before a destructive or disruptive action
  (delete a link, clear the cache, change the URL base).
- Don't add new `alert()` calls.

---

## 8. Motion

- Allowed: the card colour change (1s) and the short fade-in of a card after
  the viewer moves to it (0.35s), the loading overlay fade (2s),
  the background photo (2s), opening collapsible groups (1s), list rows
  expanding on hover (1s), decade-bar hover highlight, the winter snow.
- New motion must respond to something the user did, show what changed,
  and stop under `@media (prefers-reduced-motion: reduce)`. No entrance
  animations on scroll.

---

## 9. Accessibility floor

Every UI change must meet these:

- Contrast as in 2.4.
- Every input has a `<label for>`. Icon-only controls have a `title` and an
  `alt`/`aria-label`. Decorative images get `alt=""`.
- Clickable things are `<button>` or `<a>`, not `<img>` or `<div>`, so they
  can be reached by keyboard.
- Keyboard focus is visible. Don't remove the outline without replacing it.
- No horizontal scroll at 390px.

---

## 10. How to build it

- Styles go in the surface's stylesheet as **classes**. Don't add new `style=`
  attributes in HTML or JS strings. The CSP still allows inline styles, but
  they can't be reused and they drift. The only exception is values computed
  at runtime (chart bar heights, a fill percentage).
- JS changes state by toggling classes (`classList`) instead of setting
  `element.style`, except to show or hide something. For show/hide in new
  code use the `hidden` property; both stylesheets make `[hidden]` win over
  any `display` rule. Never set `style.display` on an element that starts
  out `hidden`.
- Shared markup builders go in `web/js/functions.js` (both surfaces) or
  `adminFunctions.js` (admin only). Don't copy-paste markup. Existing ones:
  `assetUrl`, `buttonHtml`, `iconButtonHtml`, `showFormMessage`,
  `setButtonEnabled`, `shareLinkHtml`/`showShareLink`, `pageText`/
  `setPageText` (both surfaces);
  `adminPageHeaderHtml`, `adminShowShell`, `adminRender`,
  `adminFormMessageHtml`, `showAdminPageError` (admin).
- Untrusted text goes through `escapeHtml()` or `textContent`, and handlers
  use `data-action` (see `CONTRIBUTING.md`).

## 11. Checking your change

Use the Docker harness (`docker-test/README.md`):

```sh
cd docker-test
./up.sh                                   # rebuild after every web/ change
./ui.sh check                             # all pages; report.json must have 0 problems
./ui.sh page /admin/settings --admin --mobile --name settings-mobile
./ui.sh page / --mobile --no-full --name front-mobile
```

Look at the screenshots at desktop **and** mobile width before opening the
PR. The tiles are taken after scrolling to each position, so the wrapped
page's section colours show as a user sees them. `ui.sh` doesn't click; for
states behind an action (messages, share box, modal), check by hand or with
a throwaway Playwright script run in the `ui` container.
