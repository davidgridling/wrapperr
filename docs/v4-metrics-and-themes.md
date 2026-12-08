# Design: metrics engine and full themes (v4.0)

Status: **draft for review**. Nothing here is built. This is a major release:
the statistics reply, the config and the theme format all change.

Supersedes [`i18n-plan.md`](i18n-plan.md) (see section 10).

## 1. Summary

Today Wrapperr decides *what* the wrapped page shows in five places (admin
config, `NormalizeDeck`, the Go stats code, the JS card predicates, the theme
only for looks) and keeps ~216 text fields in `config.json`.

Proposal: split the product in two.

- **Engine (Go).** Fetches and caches plays, enforces privacy, and answers
  named **metrics** ("top 5 movies by plays", "longest streak", ...). It knows
  nothing about cards, layout, wording or languages.
- **Theme (a folder).** Owns everything the visitor sees: which cards exist,
  their order and placement, markup, CSS, JS, all text in every language, and
  which metrics (with which parameters) it needs. A server owner picks or edits
  a theme. Expected cadence: a new theme every year, edited by someone
  comfortable with JSON.

Decisions already taken in discussion:

| Decision | Source |
|---|---|
| Theme controls what is shown, where, how and the text/languages | owner |
| Engine exposes modular metrics, filled on request | owner |
| Admins may edit JSON/files; no generated settings form needed | owner |
| New theme about once a year; breaking changes between years are fine | owner |
| Ship as a major release | owner |

## 2. Goals and non-goals

Goals

1. One place decides what is shown: the theme.
2. Privacy and secrets stay enforced by the engine, whatever the theme asks for.
3. Statistics are small, pure, individually tested functions (fixes the
   1,018-line `WrapperrLoopData`).
4. Languages are a theme concern (replaces the i18n plan).
5. The shipped default theme uses only the public contract, so any theme can do
   what it does.

Non-goals

- Theming the admin pages (they stay English, fixed look).
- A visual theme editor or generated settings forms.
- A plugin system for new *metrics* from outside (adding a metric is an engine
  release).
- Changing Tautulli/Plex fetching or the cache format in this release.

## 3. Current state (audited)

Built from `models/models.go`, `modules/*.go`, `web/js/*`. Statements marked
(?) were inferred from struct names and comments and must be confirmed during
phase 0.

### 3.1 Raw data

| Source | Content | Stored |
|---|---|---|
| Tautulli `get_history` | One row per play: date, duration, `paused_counter`, `percent_complete`, title/parent/grandparent titles, rating keys, year, `originally_available_at`, thumb, user, `user_id`, media type, GUID | `cache.json` as `WrapperrDay{date, data[], data_complete}` |
| Tautulli `get_users` | users, names, email | `users.json` |
| Tautulli `get_metadata` | genres, child counts (fetched one title at a time, in the background) | `files/metadata` cache |
| Tautulli `pms_image_proxy` | posters | `config/posters/<hash>/<thumbID>.jpg` |
| plex.tv `/api/v2/user` | signed-in Plex user | request only |
| Seerr | media requests | in memory (`seerrCache`) |

### 3.2 Computed statistics

Personal (one user):

| Group | Stat |
|---|---|
| Movies | top by duration / plays; total plays and duration; most paused; mean finishing percent; oldest; birth decade (age, nostalgia peak year, weighted year distribution) |
| Shows | top by duration / plays; totals; longest episode; birth decade; **show buddy** (other users' plays of your top show) |
| Music | top tracks, albums, artists by duration and plays (6 lists); totals; oldest album |
| Activity | totals, active days; hour and weekday histograms; peak hour; favourite weekday; weekend share; personality (night owl, early bird, daytime, prime time, weekend warrior); seconds per medium and movie/show hour split; busiest day; longest streak; per-month totals and busiest month; longest sitting (gap <= 30 min); first and last play; most rewatched; top binge; comfort show; longest pause; **genres and finished shows** (need `get_metadata`, may be incomplete: `genres_complete`) |

Year-wide (all users):

| Stat |
|---|
| Top movies, shows, artists by duration and plays, with totals |
| Users ranked by duration and plays (other users obfuscated), your rank, user count |
| Hidden gem (a title you played that few others did) |

Seerr (`modules/seerr_stats.go`): totals; movies/shows/4K; approved/declined/
pending; busiest hour and weekday; longest pending; season binger; plays by
others of your requests; fastest and slowest to be watched; unwatched; longest
unwatched. Joins requests to plays by normalised title.

### 3.3 Findings that shape the design

1. Almost everything derives from **one dataset**: the list of plays.
2. Only three things are not pure functions of plays: metadata (async,
   possibly incomplete), Seerr (external), and the cross-user stats (show buddy,
   year ranking, hidden gem).
3. "Group by item, sort by duration, sort by plays, sum" is written about nine
   times in `WrapperrLoopData` (personal movies/shows/music, year
   movies/shows/artists).
4. Config flags are checked inside the compute step (`GetUserMovieStats`,
   `activityMediaEnabled`, `DeckEnabled("ego")`).
5. Share links store a snapshot of the whole text/config block
   (`models/links.go`, field `Functions WrapperrCustomize`).
6. Some filters are silent rules that a rewrite must keep, for example movies
   with `year < 1750` or `duration < 300` seconds are skipped, and the loop
   stops at the period boundary.
7. Statistics tests are thin: `modules/statistics_test.go` has one test.

### 3.4 Where "what is shown" is decided today

| # | Place | Decides |
|---|---|---|
| 1 | `wrapperr_customize` (`get_user_*`, `get_year_stats_*`, `deck`) | which cards, order |
| 2 | `files.NormalizeDeck` | reconciles deck with older switches (writes them back) |
| 3 | `modules/statistics.go` | whether a section is computed |
| 4 | `web/js/storyCards.js` `enabled()` | whether data is non-empty and the flag is on |
| 5 | theme | look only |

## 4. Target architecture

```
                    ┌──────────────── ENGINE (Go) ────────────────┐
Tautulli / Plex ──► │ fetch + cache plays ──► Dataset (per request)│
Seerr           ──► │                            │                │
                    │  Metric registry:  id@ver, params, privacy  │
                    │      top_items, totals, distribution, ...    │
                    │                            │                │
                    │  /api/get/stats  (auth, limits, privacy)     │
                    │  /api/get/theme-info, posters, share links   │
                    └────────────────────────────┬────────────────┘
                                                 │ JSON by the names the theme chose
                    ┌────────────────────────────▼────────────────┐
                    │ THEME  (config/themes/<id>/)                │
                    │  theme.json   needs: [{name, metric, params}]│
                    │  index.html / theme.js / theme.css           │
                    │  strings/en.json, de.json, ...               │
                    │  assets/                                     │
                    │  uses the engine SDK for sign-in, stats,     │
                    │  posters and share links                     │
                    └─────────────────────────────────────────────┘
```

### 4.1 Layers inside the engine

1. **Plays store** (existing `files/cache.go` + `WrapperrDownloadDays`):
   unchanged in this release.
2. **Dataset** (new): built once per request from the plays. Holds the period
   (with the timezone from `utilities.Location()`), the requesting user, the
   ignored-user set, the obfuscation setting, and lazily computed shared
   intermediates (this user's plays, plays grouped per item, per-day sets).
3. **Metric registry** (new): `map[id]Metric`. Each metric is a pure function
   `func(ds *Dataset, params P) (Result, error)`.
4. **Handler** (thin): authenticate, read the active theme's `needs`, validate,
   run the metrics, return JSON, register poster references.

### 4.2 Metric contract

```go
type Metric struct {
    ID       string          // "top_items"
    Version  int             // 1
    Privacy  PrivacyClass    // Own | Aggregate | CrossUser | External
    Params   ParamSpec       // names, types, enums, min/max (validated)
    Needs    []string        // dataset parts or other metrics it depends on
    Run      func(ds *Dataset, p Params) (any, error)
}
```

Reply per metric: `{"ok": true, "data": {...}}` or
`{"ok": false, "reason": "no_data" | "disabled" | "pending" | "error"}`.
`pending` covers metadata not yet fetched (`genres`). Data is machine data
(ISO dates, hour numbers, enum ids), never formatted text; the theme formats
it with its own strings and the visitor's locale.

Privacy classes:

| Class | Meaning | Rule |
|---|---|---|
| Own | only the requester's plays | always allowed |
| Aggregate | all users, no identities | allowed; counts only |
| CrossUser | involves other people (user ranking, hidden gem) | applies `obfuscate_other_users` and ignored users inside the metric; has its own privacy tests |
| External | Seerr, metadata | returns `pending`/`disabled` when unavailable |

### 4.3 Metric catalogue (first draft)

Each row must be checked against the current code in phase 0 and pinned by a
characterization test before it is ported.

| Metric | Params | Privacy | Replaces (current code) |
|---|---|---|---|
| `top_items` | `media` (movie, show, track, album, artist), `by` (plays, duration), `scope` (me, all), `limit` | Own / Aggregate | the ~9 sort blocks in `WrapperrLoopData`. `scope: all` exists today only for movie, show and artist; track and album are new work |
| `totals` | `media` (movie, show, episode, track, all), `scope` | Own / Aggregate | duration and play sums, `episode_count`. Returns `duration`, `plays` (sum of plays) and `distinct` (number of titles); see 4.4 |
| `extreme` | `media` (movie, episode, album), `field` (paused, oldest, most_watched) | Own | most paused movie, oldest movie, oldest album, most watched episode (legacy `episode_duration_longest`; see 4.4) |
| `completion` | `media` (movie) | Own | mean finishing percent (definition in 4.4) |
| `distribution` | `by` (hour, weekday, month), `media?`, `scope` (me, all) | Own / Aggregate | hour/weekday/month arrays; with `scope: all`, the busiest server weekday (`busiestWeekday`). Each bucket carries `duration` and `plays` |
| `birth_decade` | `media` (movie, show) | Own | `calculateBirthDecadeGeneric`, movie and show variants. Includes its own weighted year distribution; it is not built on `distribution` |
| `activity_summary` | none | Own | total plays/duration, active days, peak hour, weekend share, favourite weekday, personality enum |
| `busiest_day` | none | Own | busiest day |
| `longest_streak` | none | Own | longest streak |
| `longest_sitting` | none | Own | longest sitting |
| `first_last_play` | none | Own | first and last play |
| `most_rewatched` | none | Own | most rewatched |
| `show_habits` | none | Own | top binge, comfort show, longest pause |
| `user_ranking` | `by`, `numbers` (bool) | CrossUser | year users (with per-medium durations), rank, user count. `numbers: false` zeroes durations and plays, as `get_year_stats_leaderboard_numbers` does today |
| `hidden_gem` | none | CrossUser | `findHiddenGem` |
| `genres` | `limit` | External (metadata) | alter ego genres, `genres_complete` becomes `pending` |
| `finished_shows` | none | External (metadata) | finished shows and abandoned shows |
| `library_growth` | none | External (Tautulli `get_recently_added`, background) | `LibraryGrowthCached`; `pending` until the fetch has finished |
| `requests` | none | External (Seerr) | `SeerrGetStats`, including top requested genre (may be split into a few metrics) |
| `period` | none | Aggregate | start, end, timezone |

Rule of thumb for granularity: one metric answers one question a visitor could
ask. If a theme author would want to show half of it, split it.

### 4.4 Catalogue check against the code (2026-12-08)

The catalogue above was compared with `models.WrapperrStatisticsReply`, the
compute code and the fields the cards read. The table in 4.3 already includes
the results. This section records the decisions and the definitions a port
must keep.

Decisions (owner, 2026-12-08):

- **Show buddy is dropped.** No card shows it. It is not ported to a metric.
  Remove `GetUserShowBuddy`, the `show_buddy` reply field and the
  `get_user_show_stats_buddy` setting in phase 0, before the golden snapshot,
  so the golden reply does not contain it. This leaves `user_ranking` and
  `hidden_gem` as the only CrossUser metrics.
- **"Longest episode" is renamed.** The stat is the episode with the most
  summed watch time across plays (`statistics.go`, sort of the grouped episodes
  by `Duration`), not the longest episode. In v4 it is `extreme` with
  `media: episode, field: most_watched`. The legacy field
  `episode_duration_longest` keeps its name until the old reply is removed
  (phase 6).

Corrections made to 4.3:

- Added `library_growth` and the server-wide weekday (`distribution` with
  `scope: all`); both exist today and were missing.
- `episode_count` is `totals` with `media: episode` (`plays`).
- `longest_album` removed: no such stat exists. Oldest album is `extreme` with
  `media: album, field: oldest`.
- `release_year` removed from `distribution`: the birth-decade input is a
  weighted distribution, computed inside `birth_decade`.
- The genre personas and the next-year prediction on the alter ego card are
  built in the page from `genres`, `activity_summary` and `totals`. They need
  no metric.

Definitions the golden tests will pin (keep them, or change them on purpose
before the snapshot):

| Stat | What the code does today |
|---|---|
| Personal `movie_plays`, `show_plays`, `track_plays` | number of **distinct** titles (`len` of the grouped slice) |
| Server-wide `movie_plays`, `show_plays`, `music_plays` | **sum** of plays |
| `episode_count` | sum of episode plays |
| Movie duration, two sources | the movie section skips plays with `year < 1750` or `duration < 300`; activity's `movie_duration` counts every play with `duration > 0`. The two numbers can differ. `totals` must say which rule it uses (proposed: the movie-section rule, with activity keeping its own inside `activity_summary`) |
| Movie finishing percent | plays are grouped per movie and only the **first** play's `percent_complete` is kept; the sum is divided by the number of distinct movies |
| Most paused movie | highest summed `paused_counter` per movie |
| Months | each month has `duration` and `plays` |

Still unrendered but kept, because generic metrics return them at no extra
cost: show birth decade, oldest album, top tracks and albums by duration, the
ranked user lists.

Open (reviewer's recommendation, not decided): class `hidden_gem` as
Aggregate instead of CrossUser. It returns only the viewer's own title and
play count; other users only decide whether a title qualifies.

## 5. The theme contract

### 5.1 Folder

```
config/themes/<id>/            (shipped themes: web/assets/themes/<id>/)
  theme.json                   manifest (required)
  index.html                   page (required)
  theme.js, theme.css, ...     any .js .css .html .json .svg .png .jpg .webp .gif font
  strings/<lang>.json          text per language (en required)
  assets/...
```

Served at `/themes/<id>/<path>` (today only css and images are served; see
section 7 for the new file types).

### 5.2 `theme.json`

```json
{
  "name": "Wrapped 2027",
  "api": 1,
  "entry": "index.html",
  "default_language": "en",
  "languages": ["en", "de"],
  "needs": [
    { "name": "movies",  "metric": "top_items", "params": { "media": "movie", "by": "plays", "scope": "me", "limit": 5 } },
    { "name": "streak",  "metric": "longest_streak" },
    { "name": "clock",   "metric": "distribution", "params": { "by": "hour" } }
  ]
}
```

- `api` is the major version of the data contract the theme was written for.
  The engine refuses a theme with a newer major than it supports and warns on
  older ones.
- `needs` is the **only** list of metrics the engine runs for this theme.
  Names are the theme's own.
- Metric versions can be pinned (`"metric": "top_items@1"`); unpinned means the
  contract version of `api`.

### 5.3 Engine SDK

The engine serves one small script, `/api/sdk.js` (same origin, `script-src
'self'` stays valid), so themes do not reimplement fragile parts:

| Function | What it hides |
|---|---|
| `Wrapperr.init()` | API base under `wrapperr_root`, mode (`plex_auth`, search), coming-soon state |
| `Wrapperr.signIn()` / `Wrapperr.search(name)` | the Plex PIN popup flow, or the username/email search |
| `Wrapperr.stats()` | calls `/api/get/stats`, returns `{period, user, metrics}` |
| `Wrapperr.posterUrl(item)` | poster URL plus the 404 retry through `POST /api/download/poster` |
| `Wrapperr.shareLink()` / `Wrapperr.sharedStats(id)` | create and read share links |
| `Wrapperr.language(supported)` | picks the visitor's language (`navigator.languages`, `?lang=` override) |
| `Wrapperr.t(key, values)` | loads `strings/<lang>.json`, falls back to default language, fills `{placeholders}` |

Sign-in and posters stay in the SDK because mistakes there are security or
login bugs, not styling bugs.

### 5.4 API

`POST /api/get/stats` (auth rules as today: `both` group, behaviour depends on
`plex_auth`):

```json
{
  "api": 1,
  "period": { "start": "2027-01-01", "end": "2027-12-31", "timezone": "Europe/Oslo" },
  "user": { "id": 123, "name": "..." },
  "metrics": {
    "movies": { "ok": true,  "data": { "items": [ { "title": "...", "plays": 4, "duration": 7200, "thumb": "...", "server": "<hash>" } ], "total": 31 } },
    "streak": { "ok": true,  "data": { "days": 9, "from": "2027-03-02", "to": "2027-03-10" } },
    "clock":  { "ok": false, "reason": "no_data" }
  }
}
```

The old `/api/get/statistics` stays for the transition (section 8, phase 6).

### 5.5 Share links and the share card

- A share link stores the **metric replies** computed at creation (as today it
  stores server-recomputed statistics), plus the id of the theme and its
  `needs`. It no longer stores the text block (the theme owns text). Links
  expire after 7 days, so no long-term compatibility is needed.
- The share card (canvas PNG) is drawn by the theme through an optional
  `shareCard(ctx, data, t)` hook. If the theme has none, the engine's built-in
  minimal card is used with the theme's colours. (Open question Q4.)

## 6. Security and privacy

1. **Privacy lives in metrics.** Every metric receives the request context
   (requester, ignored users, obfuscation) and applies it itself. A theme can
   only ask for registered metrics with validated parameters; it cannot ask for
   raw plays. CrossUser metrics each get tests proving other users are
   obfuscated and ignored users excluded.
2. **Bounded cost.** Only metrics in the active theme's `needs` run. Parameters
   have caps (`limit` max, enum values). Metric count per theme is capped. The
   existing `statisticsLimit` rate limit stays.
3. **Posters.** The poster download endpoint accepts only references the server
   listed for a stats page or share link. The registry registers the `thumb`
   references of every metric result automatically, so a new metric cannot
   forget.
4. **Themes are code.** A theme with JS runs same-origin with the public page.
   If an admin who is logged in opens a public page, a malicious theme could
   call admin APIs with their cookie. Mitigations considered:
   - *Decision proposed:* themes are trusted code, installed by the server
     owner, with a clear warning in the docs and admin ("only install themes
     you trust or have read"). Matches the yearly, self-written use.
   - Cheap hardening to evaluate: serve theme files with their own CSP;
     disallow theme `connect-src` outside `/api/get/*`, `/api/sdk.js` and
     posters; log a warning if a theme references admin routes.
   - Not now: sandboxed iframe + `postMessage` (much more work; revisit if a
     theme marketplace appears).
5. **Secrets.** Theme files are public. Nothing from config except the
   active theme's id/name is exposed to them. `functions` no longer carries the
   whole customize block.
6. **File serving.** Extend `ServeThemeFile` with an extension allowlist
   (`.html .js .css .json .svg .png .jpg .webp .gif .woff2 .ttf`), the existing
   path-containment checks, depth limit, and no listing. `theme.json` is
   validated (size, `needs` count, known metrics, param ranges) when the theme
   is selected, not only when it is served.

## 7. Impact on existing code and docs

| Area | Change |
|---|---|
| `modules/statistics.go` | split: download stays; compute becomes `modules/stats/` metrics over a Dataset |
| `modules/activity.go`, `hidden_gem.go`, `metadata_stats.go`, `seerr_stats.go` | become metrics (mostly renames and param plumbing) |
| `models/models.go` | `WrapperrStatisticsReply` legacy kept for the transition, then removed; new `StatsReply`; file split by domain |
| `files/config.go`, `configDefault.json` | `wrapperr_customize` (216+28 text fields) removed after migration; `VerifyNonEmptyCustomValues` (443 lines) deleted |
| `files/deck.go`, `NormalizeDeck`, `DeckCardIDs` | removed |
| `models/links.go` | link stores metric replies + theme id |
| `routes/both.go`, `routes/open.go` | new stats handler; share link handlers thinner |
| `routes/themes` / `ServeThemeFile`, `modules/themes.go` | manifest v2, new file types, validation |
| `web/js/get_stats.js`, `storyCards.js`, `shareCard.js`, `index.js`, `frontpage.js` | move into the default theme folder; `index.js` sign-in logic moves into the SDK |
| `web/js/customization.js` (1,790 lines), `customization.html` | reduced to a theme picker, coming-soon, and a "texts moved" notice |
| `service-worker.js` | stop caching themed pages, or key the cache by theme id and release |
| Docs | `CLAUDE.md`, `STYLE_GUIDE.md` (applies to admin and the default theme only), `theme-brief.md`, `web/assets/themes/README.md`, `docs/themes-examples/*`, README flag/env table if flags change, `i18n-plan.md` |
| Tests/harness | `docker-test/smoke.sh`, `ui.sh`, mocks: add metric endpoint checks and a theme-run mode |

## 8. Plan

Each phase ends in a merged PR (or a short series) with `go build`, `go vet`,
`go test`, `./smoke.sh` and `./ui.sh check` green. Work on a `v4` integration
branch; each phase also ships to `main` behind the old behaviour where it
can.

### Phase 0: groundwork (before any design code)

1. Commit or shelve the uncommitted deck work (`files/deck.go`, models,
   `storyCards.js`); decide what survives (probably the deck UI is dropped, the
   `deck` config is migrated away).
2. Write **characterization tests** for the legacy reply: fixed fixture plays
   (reuse `docker-test/mock/generator.go` data) -> golden JSON of
   `WrapperrStatisticsReply` for one user, covering: all three media, ignored
   users, obfuscation, period boundaries, timezone edge (day rollover),
   `year < 1750` and `duration < 300` filters, incomplete day, metadata
   pending, Seerr on/off.
3. Confirm every (?) in section 3 and finalise the catalogue in 4.3.
4. **Review gate R0:** this document, the catalogue and the golden tests.

Exit: golden tests pass on current code; catalogue agreed.

### Phase 1: dataset and metrics (internal, no API change)

1. Create `modules/stats/` with `Dataset`, `Metric`, registry, param
   validation, privacy classes.
2. Port metrics one at a time, smallest first (`period`, `totals`, `top_items`,
   `extreme`), then `distribution`, `birth_decade`, activity metrics, then
   CrossUser, External. For each: table tests, and a test that the metric
   equals the matching slice of the golden legacy reply.
3. Rebuild the legacy `WrapperrStatisticsReply` **from the metrics** inside
   `WrapperrLoopData`'s replacement, so the old front end keeps working and the
   golden tests prove parity.
4. Delete the old loop when the last metric is ported.

Exit: `WrapperrLoopData` gone; legacy reply identical (golden); every metric
has tests, CrossUser ones have privacy tests.

### Phase 2: the new API

1. `POST /api/get/stats`: reads the active theme's `needs`, validates, runs,
   replies per 5.4. Register poster references automatically. Rate limit and
   caps.
2. Share links v2 storing metric replies and theme id; lookup rules unchanged
   (allowlist regexes, base-directory checks).
3. Handler logic in `modules/`, handlers thin (fixes finding from the review).
4. `smoke.sh` additions: unknown metric, bad params, over-cap, privacy cases,
   logged-out access, share link round trip.

Exit: new API covered by smoke and Go tests; old API still works.

### Phase 3: SDK and default theme

1. `/api/sdk.js` with the functions in 5.3; port the Plex PIN flow from
   `index.js`.
2. Rebuild **Colorful** as a full theme in `web/assets/themes/colorful/`:
   manifest with `needs`, page, cards (`storyCards` logic becomes the theme's
   own), `strings/en.json` taken from `configDefault.json` defaults.
3. Visual parity with the current page, checked with `./ui.sh check` at
   desktop and mobile width and by comparing screenshots.
4. Keep the legacy theme path working until phase 6.

Exit: default theme renders everything the current page does using only the
public contract.

### Phase 4: theme loading and languages

1. Manifest v2 validation; serve `.html/.js/.json` with the allowlist; the
   security items in section 6.
2. Strings: `strings/<lang>.json`, `Wrapperr.t`, language detection,
   date/weekday/hour formatting from the chosen language. Ship `en` and `de`
   for the default theme (the plan in `i18n-plan.md` piece 4).
3. Theme selection and validation in admin (picker shows name, description,
   languages, errors from validation).
4. `docker-test`: run the default theme in `en` and `de`, plus a deliberately
   hostile theme (traversal, bad manifest, over-cap needs, admin-route calls).

Exit: a second, different theme (the 2026 example reworked) runs with its own
cards and text on the same engine.

### Phase 5: migration and admin shrink

1. Config migration `v3.x -> v4.0.0` in the existing chain: drop `deck` and the
   `get_user_*`/`get_year_stats_*` flags; convert the admin's customised texts
   into a `strings` override file for the default theme (location: Q5); keep
   `wrapped_start/end`, libraries, users, Seerr, cache settings.
2. Shrink Customization to: theme picker, coming-soon mode, a note where texts
   now live. Delete `VerifyNonEmptyCustomValues`, `NormalizeDeck`, deck UI,
   the text field tables.
3. Release notes with the migration table (old key -> new place).
4. Test the migration on real v3 `config.json` samples (including the oldest
   supported) and on the docker harness upgrade path.

Exit: a v3 install upgrades without losing connections, users, cache, or
customised wording.

### Phase 6: finish

1. Remove the legacy `/api/get/statistics` shape and the old front end files.
2. Port `docs/themes-examples/` (winter, pulse, cinephile) or mark them
   archived; update every doc in section 7.
3. Generate the metric catalogue page from the registry (names, params, sample
   reply from the mock data) as the theme author manual.
4. Beta release (`docker-image-beta.yml`), then v4.0.0.

## 9. Test strategy

- **Golden tests** for legacy parity (phase 0 to 1).
- **Per-metric table tests** with small hand-made plays, including empty data.
- **Privacy tests** for every CrossUser metric and for ignored users.
- **Contract tests**: manifest validation (good, bad, hostile), param
  validation, caps, unknown metrics.
- **Route tests** for the new handler and share links, in the style of
  `routes/*_test.go`.
- **docker-test**: `smoke.sh`, `ui.sh check` in both languages and at mobile
  width, `scenario.sh xss|traversal|malformed|...` against the new theme
  loader.
- **Migration tests** from real old configs.

## 10. Relationship to other plans

- [`i18n-plan.md`](i18n-plan.md): its goal (visitor-language pages, German
  defaults, admin editable) is kept, its mechanism (`wrapperr_customize` +
  `wrapperr_customize_translations`) is replaced by per-theme `strings/`.
  Mark that plan superseded when this one is accepted; do not start it.
- The deck feature (`files/deck.go`) is a stepping stone. Its drag-order UI is
  not needed once themes own order.
- `STYLE_GUIDE.md` section 1.1 ("every component must work in every theme")
  changes meaning: themes bring their own components, so the rule applies to
  the default theme and the admin pages.

## 11. Risks

| Risk | Mitigation |
|---|---|
| Regressions in numbers during the port | golden tests before any change; metrics must equal legacy slices |
| Metric granularity wrong (too coarse or too fine) | start from the catalogue, port, then let the default theme be the first customer; allow additive changes until the first beta |
| Contract becomes a public API | `api` major + per-metric version; yearly themes tolerate breaking changes between majors |
| Malicious or buggy theme | trusted-code model, validation, caps, default-theme fallback on load error |
| Admin loses customised texts on upgrade | migration to a strings override, release-note table, harness upgrade test |
| Performance: more metrics per request | shared lazy Dataset, per-request memo, caps; measure on `docker-test` huge scenario |
| Metadata (`genres`) stays incomplete | `pending` status and the existing background queue; theme decides how to show it |
| Scope creep (SDK, share card, languages) | phases are independently mergeable; share card can stay engine-drawn in v4.0 |

## 12. Open questions for the review

1. **Metric granularity.** Is the catalogue in 4.3 the right size? Should
   `requests` (Seerr) be several metrics?
2. **JS in themes.** Accept "themes are trusted code" for v4.0, or restrict to
   template + CSS first?
3. **Request model.** Manifest `needs` only (proposed), or may the page also
   request metrics at runtime (more flexible, more to cap and test)?
4. **Share card.** Engine-drawn minimal card + theme colours, or a theme hook
   `shareCard(ctx, data, t)` from day one?
5. **Where do admin text overrides live** after migration: a file inside the
   active theme, a `config/theme-overrides/<id>.json`, or a field in
   `config.json`? (Affects upgrades when the theme folder is replaced each
   year.)
6. **Front page.** Is the search/sign-in page part of the theme too (proposed),
   or kept as an engine page with only colours from the theme?
7. **Several themes at once** (for example one per library or per language), or
   always exactly one active theme?
8. **Versioning.** Is `api` major plus optional per-metric pins enough?
9. **What happens to the deck work** already in the working tree: finish and
   release in v3.x first, or drop it?
10. **Release shape.** One v4.0.0 after a beta series, or ship phases 1 and 2
    in v3.x (internal refactor + new API) and the theme change in v4.0?

---

## 13. Review input (codebase audit, 2026-12-08)

Added after an independent audit of the current codebase (Go backend, `web/`,
tests, and uncommitted working-tree diff).

### 13.1 Findings from the current code that affect Phase 0–2

1. **Fix `WrapperrLoopData` bugs before snapshotting golden tests (Phase 0).**
   Do not bake existing bugs into golden `WrapperrStatisticsReply` fixtures:
   - `modules/statistics.go` line ~613 uses `break` instead of `continue` on
     period-boundary checks (contrast `GetUserShowBuddy` at line ~1631, which
     uses `continue`).
   - `modules/statistics.go` line ~1207 indexes `wrapperr_user_album[oldest_album_index]`
     without checking `len(wrapperr_user_album) > 0`: if a user only has
     `[Unknown Album]` / `[Unknown Artist]` tracks (`len(wrapperr_user_track) > 0`
     but all skipped at line ~744), this panics.
   - `WrapperrLoopData` mutates `wrapperr_data[i].Data[j].Plays = 1` in-place
     while iterating.
2. **Audit unused legacy stats before porting them.**
   (Resolved in 4.4: show buddy is dropped, the rest is kept.)
   `designCards.js` no longer renders `ShowBuddy`, `UserShowBirthDecade`,
   `UserAlbumOldest`, `EpisodeDurationLongest`, or the `UsersDuration` /
   `UsersPlays` leaderboard tables—even though `statistics.go` still computes
   them and `customization.js` still exposes their toggles. Decide in Phase 0
   which of these belong in the v4 metric catalogue vs. should be dropped.
3. **Fix auth and route bugs in the new handler/middleware path (Phase 2).**
   - `routes/both.go` (`ApiWrapperGetStatistics`) runs `TautulliTestEveryServer()`
     and `TautulliSyncUsersToWrapperr()` *before* verifying user auth
     (`SessionAuthorization`), letting unauthenticated callers trigger outbound
     Tautulli `status` and `get_users` calls even when `plex_auth` is on.
     Authenticate first in `POST /api/get/stats`.
   - `middlewares/authorize.go` checks `if config.DisableAdminPage` at the top
     of `AuthMiddleware(admin bool)` before checking `admin`, which blocks Plex
     user `auth` routes (`/api/get/login-url`, `/api/validate/plex-auth`,
     `/api/get/user-share-link`, `/api/delete/user-share-link`) when
     `disable_admin_page` is true. Gate that check on `admin` only.
   - `files/config.go` (`GetConfigState`) indexes `config.TautulliConfig[0]`
     without checking `len(config.TautulliConfig) > 0`.
4. **Low-cost reliability/perf cleanups worth doing alongside Phase 1–2.**
   Even though changing the `cache.json` format is out of scope:
   - `files/metadata.go` (`StoreTitleMetadata`) marshals and atomically rewrites
     all of `metadata.json` on every single fetched item (`metadataWorker`
     rewrites the whole file up to 300 times per burst). Batching/debouncing
     writes directly helps v4's `genres` / `finished_shows` flow.
   - `files/config.go` (`GetConfig`) performs a JSON marshal+unmarshal deep copy
     on every call, and a single request calls it multiple times (`AuthMiddleware`,
     `HasValidSession`, `cookiePath()`, and the route handler). Pass the loaded
     config via Gin context or use an immutable snapshot where mutation is not
     needed.
   - `modules/tautulli.go` repeats HTTP request/read/unmarshal logic across four
     functions and logs unredacted `string(body)` in `TautulliDownloadStatistics`.
     Consolidate the client helper during Phase 0/1.

### 13.2 What to stop doing on the v3 codebase

Do **not** invest further effort in:
- Cleaning up the half-removed `customization.js` shells, `VerifyNonEmptyCustomValues`,
  `files/deck.go`, or the `get_year_stats_leaderboard_number` (singular in
  `configDefault.json` / `adminGlobals.js`) vs. `get_year_stats_leaderboard_numbers`
  (plural in `models/models.go`) drift—Phase 5 deletes this layer.
- Implementing `docs/i18n-plan.md` (`wrapperr_customize_translations`).
- Reconciling `wrapped.css`, `theme-base.css`, `cards.css`, and `STYLE_GUIDE.md`
  for non-deck themes; wait for Phase 3 (`web/assets/themes/colorful/`) and
  Phase 6 deletion of the legacy frontend.

### 13.3 Recommendations on Section 12 open questions

| # | Recommendation | Rationale |
|---|---|---|
| 1 | **Split `requests` (Seerr) into 2–3 metrics** (e.g. `requests_summary`, `requests_extremes`, `requests_impact`) | Matches the §4.3 rule ("if a theme would show half of it, split it") and lets themes omit cross-user crowd-pleaser counts without losing personal counts. |
| 2 | **Accept trusted-code JS themes for v4.0** + manifest validation + strict theme CSP | Full iframe/postMessage sandboxing is disproportionate for yearly self-hosted themes. Validate `theme.json` on save/selection, keep strict `connect-src 'self' <plexOrigin>`, and guard admin state-changing routes (e.g., custom header or admin-only CSRF check) so a public theme cannot silently drive admin endpoints if an admin visits `/`. |
| 3 | **Manifest `needs` only** (no runtime ad-hoc metric queries) | Bounds per-request cost, keeps `POST /api/get/stats` predictable, and guarantees poster reference registration in one place. |
| 4 | **Engine-drawn share card for v4.0** (reading `--theme-share-*` tokens), optional theme hook later | `shareCard.js` currently hardcodes `SHARE_CARD_COLOURS` while `colorful` and `_template` already define `--theme-share-*`. Wiring those variables into the engine card gives themes styling control without forcing every theme author to write Canvas drawing code. |
| 5 | **Store admin text overrides in `config/theme-overrides/<id>.json`** | Keeps `config.json` small and prevents yearly theme folder replacements from overwriting admin edits. |
| 6 | **Keep sign-in / search / coming-soon / error states in an engine shell** (styled by theme CSS) | Avoids every theme reimplementing Plex PIN popups, coming-soon gating, and error states; limits login regressions to the engine/SDK. |
| 7 | **One active theme** in v4.0 | Keeps config, share links, and validation simple. |
| 8 | **`api` major + optional `metric@ver` pins** are enough | Treat additive JSON fields as non-breaking within a major; bump the metric version on removals/renames. |
| 9 | **Revert/shelve the uncommitted `customization.js` / `config.go` partial deletion** (or finish only a minimal bug-free v3.5 commit if releasing v3.x first) | The current working tree leaves empty "Custom text" toggle shells in `customization.js` that should not ship as-is. |
| 10 | **Ship Phase 1 internally on `main` first, keep Phases 2–6 on `v4`** | Lands pure, unit-tested `modules/stats/` + `WrapperrLoopData` bug fixes safely without breaking the v3 API/config contract. |
