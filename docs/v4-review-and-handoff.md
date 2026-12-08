# Codebase review and v4 handoff

Written 2026-12-08, against `dev` at commit `5b469e4` plus uncommitted work
(see section 2). This file is the starting point for a session that continues
the v4 work. Read it together with:

- [`v4-metrics-and-themes.md`](v4-metrics-and-themes.md): the v4 design and
  phase plan. This file does not repeat it; it says what the review found, what
  that changes, and what to do first.
- `CLAUDE.md`, `CONTRIBUTING.md`: how the repo works today and its rules.

Each finding below is marked:

- **[checked]**: read in the code by the reviewer.
- **[reported]**: found by a review agent, not re-read. Confirm before acting.

## 1. Verdict

The edges are solid and the middle is weak.

- Solid: storage (`files/` locked atomic stores), auth and middlewares, the
  theme loader, the `docker-test` harness, the newer pure-function stats
  (`modules/activity.go`, `seerr_stats.go`, `server_weekday.go`).
- Weak: the statistics core (`modules/statistics.go`) and the admin front end
  (`web/js/customization.js`, `settings.js`, `tautulli.js`, `admin*.js`).

The v4 plan aims at the right problems. The engine half (metrics over a
dataset) is the most valuable work in the repo. The theme half carries the
most risk (section 7).

`go vet ./...` was clean and `go test ./...` passed on the day of the review.

## 2. State of the working tree

On 2026-12-08 the tree was changing while the review ran. Uncommitted at the
end:

- Modified: `files/configDefault.json`, `models/models.go`,
  `modules/statistics.go`, `docker-test/mock/tautulli.go`,
  `web/js/customization.js`, `web/js/designCards.js`, `web/js/functions.js`,
  `.vscode/settings.json`.
- Untracked: `modules/library_growth.go` and its test,
  `docs/v4-metrics-and-themes.md`, `theme-brief.md`, `wrapperr.code-workspace`.

Run `git status` first. Phase 0 step 1 of the v4 plan (commit or shelve
pending work) applies to whatever is there now.

## 3. How the code is organised today

About 18k lines of Go including tests and 6k lines of vanilla JS, no build
step. There are two generations of code side by side.

| | Newer | Older |
|---|---|---|
| Go | `files/` stores, `middlewares/`, `modules/activity.go`, `seerr*.go`, `metadata*.go`, `themes.go` | `modules/statistics.go`, `modules/tautulli.go`, parts of `routes/` |
| JS | `designCards.js`, `storyCards.js`, `shareCard.js`, `users.js`, `seerr.js` | `index.js`, `get_stats.js`, `admin.js`, `adminFunctions.js`, `customization.js`, `settings.js`, `tautulli.js`, `caching.js` |
| Style | camelCase, small functions, comments say why, tested | snake_case, long functions, copy-paste, few tests |

Write new code in the newer style. Do not copy patterns from the older files.

### Patterns to keep and build on

- `files.GetConfig()` (deep copy) and `files.UpdateConfig(fn)` (locked, atomic
  write). Same for users, admin, cache, links. **[checked]**
- Migration chain keyed on `wrapperr_version` in `files/config.go`. v4 adds one
  step to it.
- Middlewares: session, same-origin, rate limits, headers/CSP, each with
  tests.
- CSP with `script-src 'self'`; `data-action` + `registerActions`. No inline
  handlers exist in `web/`. **[reported]**
- Import layering is clean: `models` imports nothing, `files` never imports
  `modules`, `modules` never touches Gin. **[reported]**
- `docker-test/`: mocks, smoke checks, Playwright screenshots, hostile-data
  scenarios.
- Pure stat functions that take plays and return a struct
  (`calculateActivityStats`, `busiestWeekday`). This is the shape every v4
  metric should have.

## 4. Problems found

### 4.1 Statistics core

- `WrapperrLoopData` in `modules/statistics.go` runs from line 585 to about
  1608: one function of roughly 1,020 lines. **[checked]**
- It repeats "find item in slice, add up, sort by duration, sort by plays,
  sum" about nine times, with linear lookups and the reflection-based
  `sortutil` (24 uses). **[checked]**
- `modules/statistics_test.go` covers very little of it. **[reported]**
- Config flags are checked inside the compute step.
- `WrapperrDownloadDays` is about 257 lines. It is out of scope for v4 (the
  plan keeps fetching and the cache format).

### 4.2 "What is shown" is decided in five places

Config flags, `files.NormalizeDeck`, the Go compute step, the JS card
predicates (`storyCards[].enabled`, repeated in `shareCardData()`), and the
theme. v4 section 3.4 lists the same five. **[checked]**

### 4.3 Text is kept in three hand-synced places

`files/configDefault.json`, `pageTextDefaults` in `web/js/functions.js`, and
the field list in `web/js/customization.js`. `models.WrapperrCustomize` is a
struct of about 380 lines, mostly text fields. **[checked]** for the struct,
**[reported]** for the JS lists.

### 4.4 Stats computed but not rendered

Still computed in `statistics.go`, with no card reading them:

- show buddy (`statistics.go:1498`) **[checked]**
- show birth decade (`statistics.go:1087`) **[checked]**
- oldest album, longest episode, leaderboard number toggle **[reported]**

The year user ranking *is* used (`designCards.js:500`, `shareCard.js:83`),
but only the viewer's rank and the user count; the ranked lists are not shown.

Decided 2026-12-08 (recorded in the v4 doc, section 4.4): **show buddy is
dropped**, and "longest episode" is renamed to *most watched episode* in v4.
The other unrendered stats are kept, because generic metrics return them at no
extra cost.

### 4.4a Metric catalogue check

The v4 catalogue (v4 doc 4.3) was checked against the reply structs, the
compute code and the fields the cards read, and corrected. Section 4.4 of the
v4 doc holds the result: the two decisions above, the metrics that were
missing (`library_growth`, server-wide weekday, `episode_count`), and a table
of definitions the golden tests will pin, for example that personal
`movie_plays` counts distinct titles while server-wide `movie_plays` sums
plays. Read it before writing the golden tests.

One more bug seen during the check: the leaderboard code writes its status to
`YearStats.YearMovies.Message` instead of `YearUsers.Message`
(`modules/statistics.go`, around line 1469). **[checked]**

### 4.5 Two ways of doing the same thing

- Tautulli functions take five loose arguments (`TautulliPort`, `TautulliIP`,
  ...) in `modules/tautulli.go`; newer code takes `models.TautulliConfig`.
  **[reported]**
- Request, read, unmarshal is repeated across the Tautulli functions; there is
  no single request helper. `modules/plex.go` has `plexDo`, which is the shape
  to copy. **[reported]**
- The poster queue (`files/posters.go`) and the metadata queue
  (`modules/metadata.go`) are separate designs; Seerr and library growth add
  their own caches. **[reported]**
- `files/posters.go` (726 lines) makes outbound HTTP calls from the
  persistence layer and also holds the queue, the reference registry and
  eviction. **[reported]**
- `modules/themes.go` reads the disk itself instead of going through `files/`.
  **[reported]**

### 4.6 Routes are not thin

`ApiWrapperGetStatistics` (`routes/both.go:198`, about 240 lines),
`ApiSetConfig` (`routes/admin.go`, about 160), `ApiGetShareLink` and
`ApiCreateShareLink` (about 135 each) hold orchestration logic. `routes/open.go`
(838 lines) mixes login, share links, posters, themes and version.
**[reported]**, sizes **[checked]**.

### 4.7 Admin front end

- 49 hand-written `XMLHttpRequest` blocks across 13 files, no shared helper.
  **[checked]** for the count.
- Forms are written by hand per field. Adding one config option touches six to
  eight files: the Go struct, `configDefault.json`, `adminGlobals.js`,
  `get_config` in `adminFunctions.js`, the page markup, the page's save
  function, the consumer, and the README table if it is a flag. **[reported]**
- `adminGlobals.js` mirrors the config in about 60 global variables.
  **[reported]**
- Mixed naming: `index.js` is all snake_case, the card files all camelCase.

### 4.8 Themes

- No required-variable contract: every `--theme-*` variable has a fallback, so
  any theme passes. **[reported]**
- `docs/themes-examples/` (winter, pulse, cinephile) were built for the
  scrolling page and not adjusted to the deck, per `STYLE_GUIDE.md`.
  **[reported]**
- The share card uses hard-coded colours; only `--theme-share-font` is read.
  **[reported]**

### 4.9 Docs, CI, hygiene **[reported]**

- `CONTRIBUTING.md` says CI runs gofmt and that images go to Docker Hub. CI
  runs build, vet and test only, and images go to GHCR only.
- Go version: `go.mod` says 1.26.11; CI, the Dockerfile and
  `docker-test/mock/go.mod` say 1.27.
- `STYLE_GUIDE.md` still documents the scrolling page (`.boks2` columns,
  `activityBarChart()`, medal rows).
- `CLAUDE.md` does not mention Seerr, the activity stats or library growth,
  and repeats the poster route twice in one sentence.
- No linter, no `-race`, no JS check, harness not run in CI. The mock module
  under `docker-test/mock/` is not built or tested by CI.
- `web/assets/winter.jpg` (2.3 MB) is tracked and referenced nowhere.
- `.idea/` is tracked. `.dockerignore` does not exclude `.git`, `docs/` or
  `docker-test/`.
- `release.yaml` puts the tag straight into a shell `sed`; `docker-image.yml`
  passes it through `env`.
- Dependencies to drop: `kardianos/osext` (one use, `os.Executable` does it),
  `patrickmn/sortutil` (goes away with the old loop). `files.SaveConfig` is
  exported and only tests call it.

## 5. Bugs that are live in v3

Fix these on `main` now. The v4 plan schedules the first two for phase 2;
they should not wait.

1. **`disable_admin_page` blocks Plex-user routes.**
   `middlewares/authorize.go:26` returns 403 before looking at the `admin`
   argument, so `/api/get/login-url`, `/api/validate/plex-auth`,
   `/api/get/user-share-link` and `/api/delete/user-share-link` fail when the
   admin page is disabled. Gate the check on `admin`. **[checked]**
2. **Outbound calls before auth.** `routes/both.go:238` and `:247` call
   `TautulliTestEveryServer()` and `TautulliSyncUsersToWrapperr()` before
   `SessionAuthorization` at `:262`. An unauthenticated caller can trigger
   Tautulli `status` and `get_users` calls with `plex_auth` on (bounded only by
   `statisticsLimit`). Authenticate first. **[checked]**
3. **Unguarded index.** `files/config.go:284` reads `config.TautulliConfig[0]`
   in `GetConfigState`. Whether the slice can be empty after load was not
   checked. **[checked]** for the line.
4. **Period boundary uses `break`.** `modules/statistics.go:613` leaves the
   day's loop at the first entry outside the period instead of skipping that
   entry. Entries after it on the same day are lost if the day is not sorted
   or straddles the boundary. **[checked]** for the line; impact not measured.
5. **Possible panic on oldest album.** `statistics.go:1207` indexes
   `wrapperr_user_album[oldest_album_index]`. Section 13.1 of the v4 doc says
   this panics when every track has an unknown album. Not traced. **[reported]**
6. **In-place mutation.** `WrapperrLoopData` sets
   `wrapperr_data[i].Data[j].Plays = 1` on its input while iterating.
   **[checked]**
7. **Unredacted upstream body in logs.** `modules/tautulli.go:259` and `:267`
   log `string(body)`. Whether the API key can appear there was not checked.
   **[checked]** for the lines.

### Correction to the v4 document

Section 13.1 item 1 of the v4 doc used to say that `statistics.go` line ~671
checks the same GUID twice. The current line checks both GUIDs; the bug is not
present. The item was removed from the v4 doc on 2026-12-08. **[checked]**

## 6. What the v4 plan changes about the cleanup list

| Cleanup | Do it? | Why |
|---|---|---|
| Golden tests, then split `WrapperrLoopData` | Yes, first | This is v4 phases 0 and 1 |
| Bugs in section 5 | Yes, now, on `main` | Live in v3; fix before taking golden snapshots |
| One Tautulli request helper taking `TautulliConfig` | Yes | The engine survives v4 |
| Remove show buddy from v3 (code, reply field, setting) | Yes, in phase 0, before the golden snapshot | Decided; see v4 doc 4.4 |
| CI and doc drift, repo hygiene (4.9) | Yes, any time | Cheap, independent |
| `apiPost()` helper for the admin pages | Later | Settings, Tautulli, users, caching, logs pages survive v4 |
| Data-driven customization forms | No | Phase 5 deletes that layer |
| Single source for page text | No | Themes own text in v4 |
| `docs/i18n-plan.md` | No | Superseded by v4 section 10 |
| Reconcile `STYLE_GUIDE.md`, `wrapped.css`, `theme-base.css`, dead CSS | No | Wait for the rebuilt default theme (phase 3) |
| Port the example themes to the deck | No | Phase 6 ports or archives them |
| Shared queue or cache helper | No | Not needed for v4; revisit after |

## 7. Concerns about the v4 plan

These are the reviewer's opinions. They are not decisions; the owner decides.

1. **A theme that owns markup, JS and all text is a full front end.** With a
   new theme each year, that is a rewrite each year. The example themes going
   stale after one layout change shows the cost. Suggestion: ship the default
   theme's card builders as a small library the engine serves next to the SDK,
   so a yearly theme can be manifest, strings and CSS, and only writes JS for
   cards that are new.
2. **New v3 stats keep arriving.** Recent commits and the working tree add
   genre personas, a 2027 prediction, abandoned shows, busiest server weekday
   and library growth, each with new text fields in `configDefault.json`.
   Every one adds to the phase 1 port and the phase 5 text migration.
   Suggestion: freeze new stats until the golden tests exist. If one must be
   added, write it as a standalone pure function with its own test (as
   `server_weekday.go` does), never inside `WrapperrLoopData`.
3. **Golden tests will pin today's bugs unless section 5 is fixed first.**
   Items 4, 5 and 6 change the reply. Fix them, then snapshot.
4. **`GetConfig()` deep-copies through JSON on every call**, and one request
   calls it several times (v4 doc 13.1 item 4). Not urgent, but the new stats
   handler should load config once and pass it down.

## 8. Suggested order of work

1. `git status`; commit or shelve what is pending.
2. Fix section 5 items 1 to 3 as separate `fix(...)` PRs with tests.
3. Fix section 5 items 4 to 6 with tests. Trace item 5 first.
4. Remove show buddy: `GetUserShowBuddy`, `WrapperrShowBuddy`, the
   `show_buddy` reply field, `get_user_show_stats_buddy` (struct, default,
   `files/config.go:412`, any admin form), and its tests. Not done yet.
5. Read v4 doc section 4.4 and settle the definitions it lists (keep or change
   each on purpose) before the snapshot.
6. Phase 0: golden tests for `WrapperrStatisticsReply` from fixed fixture
   plays (v4 doc section 8).
7. Phase 1: `modules/stats/` with `Dataset`, registry and metrics; rebuild the
   legacy reply from the metrics; delete the old loop.
8. In parallel, when convenient: the Tautulli request helper and section 4.9.

After each code change: `go build ./...`, `go vet ./...`, `go test ./...`,
then `docker-test/up.sh`, `smoke.sh` and, for UI changes, `ui.sh check`.

## 9. Decisions still open

The v4 doc section 12 lists ten questions and section 13.3 gives a
recommendation for each. None is marked as decided by the owner. Before
phase 2, get answers at least to:

- Q2 (JS in themes) and Q6 (is the front page part of the theme): they set
  the size of the SDK and the security model.
- Q9 (what happens to the deck work) and Q10 (release shape): they set what
  ships in v3.x.
- Section 7 item 1 above (a shared card library), which the v4 doc does not
  raise.
