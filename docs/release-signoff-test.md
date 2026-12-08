# Release sign-off test

Branch `dev`. Feature work is closed; anything new goes to v4.
Run the steps in order. Mark each line Pass or Fail. A Fail needs a note.

Setup: `cd docker-test && ./up.sh` (app at http://localhost:18282, admin
`admin` / `Password123`, user `kari`). Reset data any time with `./scenario.sh demo`.

## A. Automated (already run by the developer, re-run if you wish)

| # | Command | Expect |
|---|---|---|
| A1 | `go build ./... && go vet ./... && go test -count=1 ./...` | no output except `ok` lines |
| A2 | `docker-test/smoke.sh` | "All smoke checks passed." |
| A3 | `docker-test/ui.sh check` | "13 page(s), 0 problem(s)" |
| A4 | `./up.sh plexauth`, then smoke + `ui.sh check` | both clean (12 pages) |
| A5 | `./up.sh search`, then smoke + `ui.sh check` | both clean (13 pages) |
| A6 | `./scenario.sh xss`, then `./ui.sh wrapped kari --mobile --name x` | 0 problems, no dialogs, no console errors |
| A7 | scenarios `traversal`, `huge` | 0 problems |
| A8 | scenarios `xss-error`, `malformed`, `redirect` | page shows a generic error, never the upstream text; one 500 on `/api/get/statistics` is expected |
| A9 | scenario `slow` | page keeps waiting; server stays up (the UI run times out by design) |

## B. The wrapped page (as a user)

Open http://localhost:18282, search `kari`.

| # | Step | Expect |
|---|---|---|
| B1 | Wait for the cards | 11 cards, progress bar with 11 segments, counter "01 / 11", kicker names the card |
| B2 | Next / Back buttons, arrow keys, swipe (phone), click a progress segment | each moves one card; Back is disabled on card 1, Next on the last |
| B3 | Read every card | no "undefined", "NaN", "{placeholder}" or cut-off text; numbers agree (TV: episodes in the big number, "across N shows" in the caption) |
| B4 | Intro | stripes, your name and the year |
| B5 | Time | hours, flights joke, movie/show/active-day tiles, marathon tile |
| B6 | Movies / TV / Music | big count, title of the year with poster (no poster on Music), top list, tiles |
| B7 | Clock | personality, 24-hour grid with the peak hour marked, movie and show o'clock |
| B8 | Habits | weekday, weekday/weekend bar, month grid, top day, streak, quietest month |
| B9 | Alter ego | persona name from the genre ("The Drama Queen"), percentage, rewatcher, finished shows, prediction for next year |
| B10 | Requests (Seerr on) | request counts, request vs reality, fastest/slowest, top genre asked for, crowd pleaser |
| B11 | Server | hours, top movies and shows, busiest day, library growth (may need a second visit), rank |
| B12 | Last card | cream summary card; "Save share card" downloads/open a PNG; with share links on, "Share" creates a link that opens |
| B13 | Desktop width (>= 600 px) | the deck is one phone-sized card (390 px wide) in the middle, no scrollbar over the progress bar |
| B14 | Phone width (390 px) | card fills the screen, nothing overlaps Back/Next |
| B15 | Share PNG | same content and colours as the summary card on screen |
| B16 | Share link | open the link in a private window: same cards, no login needed |

## C. Admin (http://localhost:18282/admin)

| # | Step | Expect |
|---|---|---|
| C1 | Log in; every menu page opens | Overview, Tautulli, Seerr, Settings, Customization, Caching, Log, Users, Account |
| C2 | Customization > Cards | list of 11 cards with on/off and move up/down |
| C3 | Turn "Music" off, move "Clock" to second, Save, reload the user page | Music gone, Clock second |
| C4 | Turn "Requests" off, reload the user page | no Requests card (and the Seerr data is not in the API reply) |
| C5 | Customization: edit the intro title, Save | the user page shows it |
| C6 | Customization: edit "Alter ego: names per genre", Save | persona name changes |
| C7 | Customization: pick another look (Look table) | page recolours; the choice survives a reload |
| C8 | Customization page | no leftover empty sections or dead fields; "Habits, clock and hidden gem texts" opens |
| C9 | Wrong admin password 11 times in a row | the 11th attempt is refused with 429 (rate limit); a correct login works again later |
| C10 | Log out | cookie cleared, admin pages redirect to login |

## D. Themes

| # | Step | Expect |
|---|---|---|
| D1 | Default look | Colorful, cards use its gradient colours |
| D2 | Copy `docs/themes-examples/wrapped-2026` to `docker-test/data/wrapperr/config/themes/`, restart, choose it | one flat colour per card, as in the design (see STYLE_GUIDE.md "Where the cards differ") |
| D3 | Other examples (winter, pulse, cinephile) | they still load but are not restyled for cards (known, v4) |
| D4 | Saved look that is no longer installed | app falls back to Colorful and logs a WARNING at start |

## E. Upgrade

| # | Step | Expect |
|---|---|---|
| E1 | Start with a config.json from the previous release | starts; deck built from the old switches (a turned-off section stays off); log shows no errors |
| E2 | Old section texts | dropped on the first save (expected; they no longer apply) |

## F. Security spot checks

| # | Step | Expect |
|---|---|---|
| F1 | Hostile data (A6) | no alert dialogs, no script run, titles shown as text |
| F2 | A title such as `Cash $& Co` or `Foo <b>x</b>` | shown exactly as written |
| F3 | `curl -i -X POST localhost:18282/api/admin/get/config` without a session | 401, no config in the reply |
| F4 | Response headers | strict Content-Security-Policy present |

## Known limits (not defects; planned for v4)

- Rank, hidden gem, busiest day and library growth need the server-wide
  "leaderboard" setting on.
- Library growth counts all libraries, is fetched in the background, and caps at
  4 000 movies and 4 000 shows per server.
- Alter ego and "Finished" depend on the Tautulli metadata cache, which fills
  gradually (reload after a minute). It is not cleared by the admin "clear cache".
- The metadata file is rewritten after every fetched title.
- Winter, Pulse and Cinephile are not ported to the card markup.
- The `classic` look is still selectable.

## Sign-off

Tested by: ____________   Date: ____________   Result:  PASS  /  FAIL

Notes:
