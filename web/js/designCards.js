// The cards of the wrapped page, built to the Plex Wrapped 2026 design
// (STYLE_GUIDE.md §4.1). Every card has the same few parts, in this order:
//
//   hero      a lead-in, one big number or word, a caption and a quip
//   feature   the title of the year with its poster
//   list      the next few titles
//   blocks    a labelled chart (hour grid, month grid, split bar)
//   spacer    pushes what follows to the bottom of the card
//   tiles     a grid of label + value tiles
//
// A card leaves out any part it has no data for. Themes style the parts
// (.card-hero, .card-big, .card-tile ...); they never change the markup. Every
// builder returns the card as one HTML string with untrusted values escaped.

function cardText(key, values) {
    return activityText(pageText("wrapperr_card_" + key), values || {});
}

// Plain text of a card string (no bold around the values), not escaped: for the
// canvas of the share card. Escape it before it goes into HTML (cardPlain).
function cardPlainText(key, values) {
    // The standard strings go in first, and the values after: a title is data,
    // so it is never parsed as markup or searched for {placeholders}.
    var text = ReplaceStandardStringsPlain(pageText("wrapperr_card_" + key));
    Object.keys(values || {}).forEach(function(name) {
        text = text.replaceAll('{' + name + '}', function() { return String(values[name]); });
    });
    return text;
}

function cardPlain(key, values) {
    return escapeHtml(cardPlainText(key, values));
}

// The standard strings ({user}, {year} ...) in text that is escaped afterwards.
function ReplaceStandardStringsPlain(text) {
    var div = document.createElement("div");
    div.innerHTML = ReplaceStandardStrings(text);
    return div.textContent;
}

// The alter ego of a genre, in plain text: the name the admin gave that genre
// ("Genre=Name|Genre=Name" in wrapperr_card_ego_names), else the template.
function egoName(genre) {
    var names = pageText("wrapperr_card_ego_names").split("|");
    for(var i = 0; i < names.length; i++) {
        var pair = names[i].split("=");
        if(pair.length >= 2 && pair[0].trim().toLowerCase() === String(genre).toLowerCase() && pair[1].trim() !== "") {
            return pair.slice(1).join("=").trim();
        }
    }
    return cardPlainText("ego_name", { genre: genre });
}

function cardHours(seconds) {
    return number_with_spaces(Math.round(seconds / 3600));
}

function cardPad(number) {
    return (number < 10 ? "0" : "") + number;
}

function cardOpen(id, color) {
    return "<div class='boks section card card-" + id + "' data-card='" + id + "' data-color='" + color + "' data-kicker='" + escapeHtml(pageText("wrapperr_card_kicker_" + id)) + "'><div class='card-inner'>";
}

function cardClose() {
    return "</div></div>";
}

function cardHero(hero) {
    var html = "<div class='card-hero'>";
    if(hero.lead) { html += "<p class='card-lead'>" + hero.lead + "</p>"; }
    if(hero.title) { html += "<h1 class='card-title'>" + hero.title + "</h1>"; }
    if(hero.big) { html += "<p class='card-big" + (hero.bigClass ? " " + hero.bigClass : "") + "'>" + hero.big + "</p>"; }
    if(hero.caption) { html += "<p class='card-caption'>" + hero.caption + "</p>"; }
    if(hero.quip) { html += "<p class='card-quip'>" + hero.quip + "</p>"; }
    return html + "</div>";
}

// The title of the year: poster on the left, label, title and a line on the right.
function cardFeature(feature) {
    var html = "<div class='card-feature'>";
    if(feature.poster) { html += "<div class='card-poster'>" + feature.poster + "</div>"; }
    html += "<div class='card-feature-body'>";
        html += "<span class='card-label'>" + feature.label + "</span>";
        html += "<h2 class='card-feature-title'>" + feature.title + "</h2>";
        if(feature.text) { html += "<p class='card-feature-text'>" + feature.text + "</p>"; }
    html += "</div></div>";
    return html;
}

function cardPoster(item, alt) {
    if(!functions.enable_posters || !hasPoster(item)) {
        return "";
    }
    return posterImgTag(item.tautulli_server_hash, item.rating_key, item.thumb, { className: "card-poster-img", alt: alt });
}

// Ranked rows: {name, meta}. Ranks start at `first`, because the feature is no. 1.
function cardList(rows, first) {
    if(rows.length === 0) { return ""; }
    var html = "<ol class='card-list'>";
    rows.forEach(function(row, index) {
        html += "<li><span class='card-rank'>" + cardPad(first + index) + "</span><span class='card-name'>" + row.name + "</span>";
        if(row.meta) { html += "<span class='card-meta'>" + row.meta + "</span>"; }
        html += "</li>";
    });
    return html + "</ol>";
}

// Label and value rows without ranks: {label, value}.
function cardRows(rows) {
    if(rows.length === 0) { return ""; }
    var html = "<ul class='card-rows'>";
    rows.forEach(function(row) {
        html += "<li><span class='card-name'>" + row.label + "</span><span class='card-meta'>" + row.value + "</span></li>";
    });
    return html + "</ul>";
}

function cardBlock(label, content) {
    return "<div class='card-block'><span class='card-label'>" + label + "</span>" + content + "</div>";
}

// A grid of small cells: {label, state}, state "on" or "peak" to highlight.
function cardGrid(cells, columns) {
    var html = "<div class='card-grid' style='--card-columns: " + columns + ";'>";
    cells.forEach(function(cell) {
        html += "<span class='card-cell" + (cell.state ? " card-cell-" + cell.state : "") + "'>" + cell.label + "</span>";
    });
    return html + "</div>";
}

function cardSpacer() {
    return "<div class='card-spacer'></div>";
}

// Tiles in `columns` columns: {label, value} or {label, items: [names]} (a
// small ranked list inside the tile). Tiles without a value are left out.
function cardTiles(tiles, columns) {
    tiles = tiles.filter(function(tile) { return tile.value || (tile.items && tile.items.length > 0); });
    if(tiles.length === 0) { return ""; }
    var html = "<div class='card-tiles' style='--card-columns: " + Math.min(columns, tiles.length) + ";'>";
    tiles.forEach(function(tile) {
        html += "<div class='card-tile'><span class='card-label'>" + tile.label + "</span>";
        if(tile.items) {
            tile.items.forEach(function(item, index) {
                html += "<div class='card-tile-row'><span class='card-rank'>" + cardPad(index + 1) + "</span><span class='card-name'>" + item + "</span></div>";
            });
        } else {
            html += "<span class='card-value'>" + tile.value + "</span>";
        }
        html += "</div>";
    });
    return html + "</div>";
}

// --- Cards ------------------------------------------------------------------------

function cardIntro() {
    var html = cardOpen("intro", "red");
    html += "<div class='card-stripes' aria-hidden='true'>";
    for(var i = 0; i < 8; i++) { html += "<span></span>"; }
    html += "</div>";
    html += cardHero({ lead: cardPlain("kicker_intro"), title: ReplaceStandardStrings(functions.stats_intro_title), caption: ReplaceStandardStrings(functions.stats_intro_subtitle) });
    return html + cardClose();
}

function cardTime() {
    var activity = results.user.user_activity.data;
    var hours = Math.round(activity.total_duration / 3600);
    var flights = Math.floor(hours / 20);

    var html = cardOpen("time", "mango");
    html += cardHero({
        lead: cardPlain("time_lead"),
        big: number_with_spaces(hours),
        caption: cardPlain("time_caption"),
        quip: flights >= 1 ? cardText("time_quip", { flights: flights }) : ""
    });
    html += cardSpacer();

    var sitting = activity.longest_sitting;
    var tiles = [];
    if(activity.movie_duration > 0) { tiles.push({ label: cardPlain("time_movies"), value: cardHours(activity.movie_duration) + " h" }); }
    if(activity.show_duration > 0) { tiles.push({ label: cardPlain("time_shows"), value: cardHours(activity.show_duration) + " h" }); }
    tiles.push({ label: cardPlain("time_active"), value: cardPlain("time_active_value", { days: number_with_spaces(activity.active_days) }) });
    html += cardTiles(tiles, 3);
    if(sitting && sitting.plays >= 2) {
        html += cardTiles([{ label: cardPlain("time_marathon"), value: cardPlain("time_marathon_value", {
            duration: seconds_to_time(sitting.duration, false),
            plays: sitting.plays,
            date: activityDate(sitting.date, { day: 'numeric', month: 'long' })
        }) }], 1);
    }
    return html + cardClose();
}

function cardMovies() {
    var data = results.user.user_movies.data;
    var byPlays = data.movies_plays && data.movies_plays.length > 0 ? data.movies_plays : data.movies_duration;
    var top = byPlays[0];

    var html = cardOpen("movies", "orangered");
    html += cardHero({
        big: number_with_spaces(data.movie_plays),
        caption: cardPlain("movies_caption", { hours: cardHours(data.movie_duration) })
    });
    html += cardFeature({
        poster: cardPoster(top, top.title),
        label: cardPlain("movies_feature"),
        title: escapeHtml(top.title),
        text: cardPlain("movies_feature_text", { plays: top.plays })
    });
    html += cardList(byPlays.slice(1, 4).map(function(movie) {
        return { name: escapeHtml(movie.title), meta: escapeHtml(movie.plays) + "×" };
    }), 2);
    html += cardSpacer();

    var tiles = [];
    if(data.user_movie_finishing_percent > 0) {
        tiles.push({ label: cardPlain("movies_finish"), value: escapeHtml(Math.round(data.user_movie_finishing_percent) + "%") });
    }
    var decade = data.user_movie_birth_decade;
    if(functions.get_user_movie_stats_birth_decade && decade && !decade.error && decade.estimated_age > 0) {
        tiles.push({ label: cardPlain("movies_age"), value: cardPlain("movies_age_value", { years: decade.estimated_age }) });
    }
    var oldest = data.user_movie_oldest;
    if(oldest && !oldest.error && oldest.title) {
        tiles.push({ label: cardPlain("movies_oldest"), value: escapeHtml(oldest.title + (oldest.year ? " (" + oldest.year + ")" : "")) });
    }
    var paused = data.user_movie_most_paused;
    if(paused && paused.title && paused.paused_counter > 0) {
        tiles.push({ label: cardPlain("movies_paused"), value: escapeHtml(paused.title) });
    }
    html += cardTiles(tiles, 2);
    return html + cardClose();
}

function cardShows() {
    var data = results.user.user_shows.data;
    var byPlays = data.shows_plays && data.shows_plays.length > 0 ? data.shows_plays : data.shows_duration;
    var top = byPlays[0];
    var activity = results.user.user_activity && !results.user.user_activity.error ? results.user.user_activity.data : null;

    var html = cardOpen("shows", "orangeyellow");
    html += cardHero({
        big: number_with_spaces(data.episode_count || data.show_plays),
        caption: cardPlain("shows_caption", { shows: data.show_plays, hours: cardHours(data.show_duration) })
    });
    html += cardFeature({
        poster: cardPoster(top, top.grandparent_title),
        label: cardPlain("shows_feature"),
        title: escapeHtml(top.grandparent_title),
        text: cardPlain("shows_feature_text", { plays: top.plays })
    });
    html += cardList(byPlays.slice(1, 4).map(function(show) {
        return { name: escapeHtml(show.grandparent_title), meta: cardPlain("shows_unit", { plays: show.plays }) };
    }), 2);
    html += cardSpacer();

    var tiles = [];
    if(activity) {
        if(activity.finished_shows && activity.finished_shows.count > 0) {
            tiles.push({ label: cardPlain("shows_finished"), value: cardPlain("shows_finished_value", { count: activity.finished_shows.count }) });
        }
        if(activity.top_binge && activity.top_binge.title) {
            tiles.push({ label: cardPlain("shows_binge"), value: cardPlain("shows_binge_value", { episodes: activity.top_binge.episodes }) });
        }
        if(activity.comfort_show && activity.comfort_show.title) {
            tiles.push({ label: cardPlain("shows_comfort"), value: escapeHtml(activity.comfort_show.title) });
        }
        if(activity.longest_pause && activity.longest_pause.title && activity.longest_pause.days > 1) {
            tiles.push({ label: cardPlain("shows_pause"), value: cardPlain("shows_pause_value", { days: activity.longest_pause.days, title: activity.longest_pause.title }) });
        }
    }
    html += cardTiles(tiles, 2);
    return html + cardClose();
}

function cardMusic() {
    var data = results.user.user_music.data;
    var artists = data.artists_plays && data.artists_plays.length > 0 ? data.artists_plays : data.artists_duration;
    var top = artists && artists.length > 0 ? artists[0] : null;
    var tracks = data.tracks_plays || [];
    var albums = data.albums_plays || [];

    var html = cardOpen("music", "pistach");
    html += cardHero({
        big: number_with_spaces(data.track_plays),
        caption: cardPlain("music_caption", { hours: cardHours(data.track_duration) })
    });
    if(top) {
        html += cardFeature({
            // No poster: the server does not offer artist pictures.
            poster: "",
            label: cardPlain("music_feature"),
            title: escapeHtml(top.grandparent_title),
            text: cardPlain("music_feature_text", { plays: top.plays })
        });
        html += cardList(artists.slice(1, 4).map(function(artist) {
            return { name: escapeHtml(artist.grandparent_title), meta: escapeHtml(artist.plays) + "×" };
        }), 2);
    }
    html += cardSpacer();
    var tiles = [];
    if(tracks.length > 0) { tiles.push({ label: cardPlain("music_track"), value: escapeHtml(tracks[0].title) }); }
    if(albums.length > 0) { tiles.push({ label: cardPlain("music_album"), value: escapeHtml(albums[0].parent_title) }); }
    html += cardTiles(tiles, 2);
    return html + cardClose();
}

// The hours each personality counts as its own (from, to; to is exclusive).
var clockWindows = {
    early_bird: [5, 10],
    daytime: [10, 18],
    prime_time: [18, 22],
    night_owl: [22, 2]
};

function clockInWindow(hour, window) {
    return window[0] < window[1] ? (hour >= window[0] && hour < window[1]) : (hour >= window[0] || hour < window[1]);
}

function clockHourLabel(hour) {
    return cardPad(hour) + ":00";
}

function cardClock() {
    var activity = results.user.user_activity.data;
    var personality = activityPersonalities[activity.personality] || activityPersonalities.prime_time;
    var window = clockWindows[activity.personality] || null;

    var total = activity.hour_duration.reduce(function(sum, value) { return sum + value; }, 0);
    var inside = 0;
    var cells = [];
    for(var hour = 0; hour < 24; hour++) {
        var state = "";
        if(window && clockInWindow(hour, window)) {
            state = "on";
            inside += activity.hour_duration[hour];
        }
        if(hour === activity.peak_hour) { state = "peak"; }
        cells.push({ label: cardPad(hour), state: state });
    }

    var html = cardOpen("clock", "orangeyellow");
    var caption = "";
    if(window && total > 0) {
        caption = cardText("clock_caption", {
            percent: Math.round(inside / total * 100),
            window: ReplaceStandardStringsPlain(pageText("wrapperr_card_clock_window").replace("{from}", activityHour(window[0])).replace("{to}", activityHour(window[1])))
        });
    }
    html += cardHero({
        lead: cardPlain("clock_lead"),
        big: escapeHtml(functions[personality.name]),
        bigClass: "card-big-name",
        caption: caption,
        quip: activityText(functions[personality.subtitle], { peak_hour: activityHour(activity.peak_hour), weekend_share: Math.round(activity.weekend_share * 100) })
    });

    var legend = "<span class='card-legend'><span class='card-legend-key card-cell-on'></span>" + cardPlain("clock_legend_window") + "</span><span class='card-legend'><span class='card-legend-key card-cell-peak'></span>" + cardPlain("clock_legend_peak") + "</span>";
    html += cardBlock(cardPlain("clock_block"), cardGrid(cells, 6) + "<div class='card-legends'>" + legend + "</div>");
    html += cardSpacer();

    var tiles = [];
    var movieHour = activityPeakHour(activity.movie_hour_duration);
    var showHour = activityPeakHour(activity.show_hour_duration);
    if(movieHour >= 0) { tiles.push({ label: escapeHtml(functions.get_user_activity_stats_clock_movie), value: clockHourLabel(movieHour) }); }
    if(showHour >= 0) { tiles.push({ label: escapeHtml(functions.get_user_activity_stats_clock_show), value: clockHourLabel(showHour) }); }
    html += cardTiles(tiles, 2);
    return html + cardClose();
}

function cardHabits() {
    var activity = results.user.user_activity.data;
    var favourite = activity.favourite_weekday;
    var weekendPercent = Math.round(activity.weekend_share * 100);
    var spansYears = activity.months.length > 12;

    var html = cardOpen("habits", "mango");
    html += cardHero({
        big: cardPlain("habits_big", { weekday: activityWeekday(favourite, 'long') }),
        bigClass: "card-big-name",
        caption: cardPlain("habits_caption", { hours: cardHours(activity.weekday_duration[favourite]) })
    });

    var split = "<div class='card-split'><span class='card-split-weekdays' style='width: " + (100 - weekendPercent) + "%;'></span><span class='card-split-weekend'></span></div>";
    split += "<div class='card-split-labels'><span>" + cardPlain("habits_weekdays", { percent: 100 - weekendPercent }) + "</span><span>" + cardPlain("habits_weekend", { percent: weekendPercent }) + "</span></div>";
    html += cardBlock(cardPlain("habits_split"), split);

    html += cardBlock(cardPlain("habits_months"), cardGrid(activity.months.map(function(month) {
        return {
            label: escapeHtml(activityDate(month.month, spansYears ? { month: 'short', year: '2-digit' } : { month: 'short' })),
            state: month.month === activity.busiest_month ? "peak" : ""
        };
    }), 6));
    html += cardSpacer();

    var day = activity.busiest_day;
    if(day && day.date) {
        html += cardTiles([{ label: cardPlain("habits_topday"), value: cardPlain("habits_topday_value", {
            date: activityDate(day.date, { day: 'numeric', month: 'long' }),
            hours: seconds_to_time(day.duration, false),
            plays: day.plays
        }) }], 1);
    }

    var tiles = [];
    if(activity.longest_streak && activity.longest_streak.days > 1) {
        tiles.push({ label: cardPlain("habits_streak"), value: cardPlain("habits_streak_value", { days: activity.longest_streak.days }) });
    }
    var quiet = null;
    activity.months.forEach(function(month) {
        if(quiet === null || month.duration < quiet.duration) { quiet = month; }
    });
    if(quiet && activity.months.length > 1) {
        tiles.push({ label: cardPlain("habits_quiet"), value: escapeHtml(activityDate(quiet.month, spansYears ? { month: 'long', year: 'numeric' } : { month: 'long' })) });
    }
    html += cardTiles(tiles, 2);
    return html + cardClose();
}

function cardEgo() {
    var activity = results.user.user_activity.data;
    var genres = activity.genres || [];
    var html = cardOpen("ego", "orangered");

    if(genres.length > 0) {
        html += cardHero({
            lead: cardPlain("ego_lead"),
            big: escapeHtml(egoName(genres[0].genre)),
            bigClass: "card-big-name",
            caption: cardPlain("ego_caption", { percent: Math.round(genres[0].share * 100), genre: genres[0].genre }),
            quip: activity.genres_complete ? cardPlain("ego_quip") : escapeHtml(functions.get_user_activity_stats_ego_pending)
        });
    }
    html += cardSpacer();

    var tiles = [];
    var rewatched = activity.most_rewatched;
    if(rewatched && rewatched.plays >= 2) {
        tiles.push({ label: cardPlain("ego_rewatcher"), value: cardPlain("ego_rewatcher_value", { title: rewatched.title, plays: rewatched.plays }) });
    }
    var finished = activity.finished_shows;
    if(finished && finished.count > 0) {
        tiles.push({ label: cardPlain("ego_finished"), value: cardPlain("ego_finished_value", { count: finished.count, titles: finished.titles.join(", ") }) });
    }
    if(finished && finished.abandoned > 0) {
        tiles.push({ label: cardPlain("ego_abandoner"), value: cardPlain("ego_abandoner_value", { count: finished.abandoned, title: finished.abandoned_titles[0] }) });
    }
    if(genres.length > 0) {
        tiles.push({ label: cardPlain("ego_prediction", { next_year: parseInt(results.date.slice(0, 4), 10) + 1 }), value: cardPlain("ego_prediction_value", {
            genre: genres[0].genre,
            hours: cardHours(activity.total_duration),
            weekday: activityWeekday(activity.favourite_weekday, 'long')
        }) });
    }
    html += cardTiles(tiles, 1);
    return html + cardClose();
}

function cardRequests() {
    var seerr = results.seerr;
    var html = cardOpen("requests", "orangeyellow");
    html += cardHero({ big: number_with_spaces(seerr.total), caption: cardPlain("requests_caption") });

    var counts = [
        { label: cardPlain("requests_movies"), value: escapeHtml(seerr.movies) },
        { label: cardPlain("requests_shows"), value: escapeHtml(seerr.shows) }
    ];
    if(seerr.pending > 0) { counts.push({ label: cardPlain("requests_pending"), value: escapeHtml(seerr.pending) }); }
    html += cardTiles(counts, 3);

    if(seerr.approved > 0) {
        var played = Math.max(seerr.approved - seerr.unwatched, 0);
        html += cardTiles([{ label: cardPlain("requests_reality"), value: cardPlain("requests_reality_value", { percent: Math.round(played / seerr.approved * 100), waiting: seerr.unwatched }) }], 1);
    }

    var rows = [];
    if(seerr.fastest_watch && seerr.fastest_watch.title) {
        rows.push({ label: cardPlain("requests_fastest"), value: escapeHtml(seerr.fastest_watch.title + ", " + seerrDuration(seerr.fastest_watch.value)) });
    }
    if(seerr.slowest_watch && seerr.slowest_watch.title) {
        rows.push({ label: cardPlain("requests_slowest"), value: escapeHtml(seerr.slowest_watch.title + ", " + seerrDuration(seerr.slowest_watch.value)) });
    }
    if(seerr.top_genre && seerr.top_genre.title) {
        rows.push({ label: cardPlain("requests_genre"), value: cardPlain("requests_genre_value", { genre: seerr.top_genre.title, count: seerr.top_genre.value }) });
    }
    html += cardRows(rows);
    html += cardSpacer();

    if(seerr.top_request && seerr.top_request.title && seerr.top_request.value > 0) {
        html += cardTiles([{ label: cardPlain("requests_crowd"), value: cardPlain("requests_crowd_value", { title: seerr.top_request.title, plays: seerr.top_request.value }) }], 1);
    }
    return html + cardClose();
}

function cardServer() {
    var year = results.year_stats;
    var movies = functions.get_year_stats_movies && !year.year_movies.error ? year.year_movies.data : null;
    var shows = functions.get_year_stats_shows && !year.year_shows.error ? year.year_shows.data : null;
    var music = functions.get_year_stats_music && !year.year_music.error ? year.year_music.data : null;
    var users = year.year_users.data;

    var seconds = (movies ? movies.movie_duration : 0) + (shows ? shows.show_duration : 0) + (music ? music.music_duration : 0);
    var plays = (movies ? movies.movie_plays : 0) + (shows ? shows.show_plays : 0) + (music ? music.music_plays : 0);

    var html = cardOpen("server", "pistach");
    html += cardHero({
        big: cardHours(seconds),
        caption: cardPlain("server_caption"),
        quip: cardPlain("server_detail", { plays: number_with_spaces(plays), movies: cardHours(movies ? movies.movie_duration : 0), shows: cardHours(shows ? shows.show_duration : 0) })
    });

    var lists = [];
    if(movies && movies.movies_plays.length > 0) {
        lists.push({ label: cardPlain("server_movies"), items: movies.movies_plays.slice(0, 3).map(function(movie) { return escapeHtml(movie.title); }) });
    }
    if(shows && shows.shows_plays.length > 0) {
        lists.push({ label: cardPlain("server_shows"), items: shows.shows_plays.slice(0, 3).map(function(show) { return escapeHtml(show.grandparent_title); }) });
    }
    html += cardTiles(lists, 2);

    var rows = [];
    if(users.hidden_gem && users.hidden_gem.title && functions.get_user_activity_stats_hidden_gem) {
        rows.push({ label: cardPlain("server_gem"), value: cardPlain("server_gem_value", { title: users.hidden_gem.title }) });
    }
    html += cardRows(rows);
    html += cardSpacer();

    var serverTiles = [];
    if(users.busiest_weekday_duration > 0) {
        serverTiles.push({ label: cardPlain("server_weekday"), value: cardPlain("server_weekday_value", { weekday: activityWeekday(users.busiest_weekday, 'long') }) });
    }
    var growth = users.library_growth;
    if(growth && (growth.movies > 0 || growth.shows > 0)) {
        serverTiles.push({ label: cardPlain("server_growth"), value: cardPlain("server_growth_value", { movies: number_with_spaces(growth.movies), shows: number_with_spaces(growth.shows) }) });
    }
    html += cardTiles(serverTiles, 1);
    if(users.user_rank > 0 && users.user_count > 1) {
        html += cardTiles([{ label: cardPlain("server_rank"), value: cardPlain("server_rank_value", { rank: users.user_rank }) }], 1);
    }
    return html + cardClose();
}

function cardOutro() {
    var data = shareCardData();

    var html = cardOpen("outro", "charcoal");

    // The summary: a preview of the picture the share card button saves.
    var summary = "<div class='card-summary'><div class='card-summary-stripes' aria-hidden='true'>";
    for(var i = 0; i < 8; i++) { summary += "<span></span>"; }
    summary += "</div><div class='card-summary-body'>";
    summary += "<div class='card-summary-head'><span class='card-summary-title'>" + escapeHtml(data.title) + "</span><span class='card-summary-brand'>" + escapeHtml(data.brand) + "</span></div>";
    if(data.hours) {
        summary += "<p class='card-summary-big'>" + escapeHtml(data.hours.value) + "</p>";
    }
    summary += "<div class='card-summary-lists'>";
    data.lists.forEach(function(list, index) {
        summary += "<div class='card-summary-list card-summary-list-" + index + "'><span class='card-label'>" + escapeHtml(list.label) + "</span>";
        list.items.forEach(function(item, row) {
            summary += "<div class='card-tile-row'><span class='card-rank'>" + cardPad(row + 1) + "</span><span class='card-name'>" + escapeHtml(item) + "</span></div>";
        });
        summary += "</div>";
    });
    summary += "</div>";

    var tiles = data.tiles.map(function(tile) { return { label: escapeHtml(tile.label), value: escapeHtml(tile.value) }; });
    summary += cardTiles(tiles, 2).replace("class='card-tiles'", "class='card-tiles card-summary-tiles'");
    summary += "</div></div>";
    html += summary;
    html += cardSpacer();

    html += "<div class='card-actions'>";
        html += "<div class='form-group' id='share_card_div'>";
            html += buttonHtml({label: pageText("wrapperr_share_card"), icon: "share.svg", id: "share_card_button", action: "save_share_card"});
            html += "<div class='form-message' id='share_card_button_message'></div>";
        html += "</div>";

        if(!link_mode && functions.create_share_links) {
            html += "<div class='form-group' id='share_wrapped_div'>";
                html += buttonHtml({label: pageText("wrapperr_share_button"), icon: "share.svg", id: "share_wrapped_button", action: "create_wrapped_link"});
                html += "<div class='form-message' id='share_wrapped_button_message'></div>";
            html += "</div>";
            html += shareLinkHtml('wrapped_link', functions.plex_auth ? 'delete_new_link_user' : '');
        }

        var urlHome = window.location.href.split('?')[0];
        html += "<div class='form-group' id='return_home_div'>";
            html += buttonHtml({label: pageText("wrapperr_return"), icon: "restart.svg", id: "return_home_button", action: "go_to", data: {href: urlHome}});
        html += "</div>";
    html += "</div>";

    return html + cardClose();
}
