// Fields of the "Custom text" group of the habits section. Placeholders in
// {braces} are replaced on the page. An emptied field goes back to its default.
var activityTextFields = [
    {key: "get_user_activity_stats_personality_night_owl", label: "Personality: night owl name", placeholders: ""},
    {key: "get_user_activity_stats_personality_night_owl_subtitle", label: "Personality: night owl text", placeholders: "{peak_hour}"},
    {key: "get_user_activity_stats_personality_early_bird", label: "Personality: early bird name", placeholders: ""},
    {key: "get_user_activity_stats_personality_early_bird_subtitle", label: "Personality: early bird text", placeholders: "{peak_hour}"},
    {key: "get_user_activity_stats_personality_daytime", label: "Personality: daytime viewer name", placeholders: ""},
    {key: "get_user_activity_stats_personality_daytime_subtitle", label: "Personality: daytime viewer text", placeholders: "{peak_hour}"},
    {key: "get_user_activity_stats_personality_prime_time", label: "Personality: prime-time name", placeholders: ""},
    {key: "get_user_activity_stats_personality_prime_time_subtitle", label: "Personality: prime-time text", placeholders: "{peak_hour}"},
    {key: "get_user_activity_stats_personality_weekend", label: "Personality: weekend warrior name", placeholders: ""},
    {key: "get_user_activity_stats_personality_weekend_subtitle", label: "Personality: weekend warrior text", placeholders: "{weekend_share}"},
    {key: "get_user_activity_stats_clock_movie", label: "Clock tile: movies", placeholders: ""},
    {key: "get_user_activity_stats_clock_show", label: "Clock tile: TV shows", placeholders: ""},
    {key: "get_user_activity_stats_ego_pending", label: "Text while genres are loading", placeholders: ""},
    {key: "get_user_activity_stats_hidden_gem", label: "Hidden gem text", placeholders: "{title}, {plays}"},
];

// Fields of the "Custom page text" group: wording of the public pages'
// buttons and messages (pageTextDefaults in functions.js).
var pageTextFields = [
    {key: "wrapperr_plex_sign_in", label: "'Sign in using Plex' button"},
    {key: "wrapperr_unwrap", label: "'Unwrap' button (search mode)"},
    {key: "wrapperr_sign_out", label: "'Sign out' button"},
    {key: "wrapperr_loading", label: "Text while loading"},
    {key: "wrapperr_share_button", label: "'Share wrapped page' button"},
    {key: "wrapperr_return", label: "'Return' button"},
    {key: "wrapperr_story_next", label: "'Next' button between cards"},
    {key: "wrapperr_story_previous", label: "'Back' button between cards"},
    {key: "wrapperr_card_share_brand", label: "Summary card: brand label"},
    {key: "wrapperr_card_share_top_day", label: "Summary card tile: top weekday"},
    {key: "wrapperr_card_share_binge_value", label: "Summary card tile value: top binge ({episodes}, {title})"},
    {key: "wrapperr_card_kicker_intro", label: "Card label: intro"},
    {key: "wrapperr_card_kicker_time", label: "Card label: time"},
    {key: "wrapperr_card_kicker_movies", label: "Card label: movies"},
    {key: "wrapperr_card_kicker_shows", label: "Card label: TV"},
    {key: "wrapperr_card_kicker_music", label: "Card label: music"},
    {key: "wrapperr_card_kicker_clock", label: "Card label: clock"},
    {key: "wrapperr_card_kicker_habits", label: "Card label: habits"},
    {key: "wrapperr_card_kicker_ego", label: "Card label: alter ego"},
    {key: "wrapperr_card_kicker_requests", label: "Card label: requests"},
    {key: "wrapperr_card_kicker_server", label: "Card label: server"},
    {key: "wrapperr_card_kicker_outro", label: "Card label: last card"},
    {key: "wrapperr_card_time_lead", label: "Time: lead-in"},
    {key: "wrapperr_card_time_caption", label: "Time: caption"},
    {key: "wrapperr_card_time_quip", label: "Time: flights joke ({flights})"},
    {key: "wrapperr_card_time_movies", label: "Time tile: movies"},
    {key: "wrapperr_card_time_shows", label: "Time tile: TV"},
    {key: "wrapperr_card_time_active", label: "Time tile: active days"},
    {key: "wrapperr_card_time_active_value", label: "Time tile value: active days ({days})"},
    {key: "wrapperr_card_time_marathon", label: "Time tile: longest sitting"},
    {key: "wrapperr_card_time_marathon_value", label: "Time tile value: longest sitting ({duration}, {plays}, {date})"},
    {key: "wrapperr_card_movies_caption", label: "Movies: caption ({hours})"},
    {key: "wrapperr_card_movies_feature", label: "Movies: feature label"},
    {key: "wrapperr_card_movies_feature_text", label: "Movies: feature text ({plays})"},
    {key: "wrapperr_card_movies_finish", label: "Movies tile: finish rate"},
    {key: "wrapperr_card_movies_age", label: "Movies tile: taste age"},
    {key: "wrapperr_card_movies_age_value", label: "Movies tile value: taste age ({years})"},
    {key: "wrapperr_card_movies_oldest", label: "Movies tile: oldest film"},
    {key: "wrapperr_card_movies_paused", label: "Movies tile: most paused"},
    {key: "wrapperr_card_shows_caption", label: "TV: caption ({shows}, {hours})"},
    {key: "wrapperr_card_shows_feature", label: "TV: feature label"},
    {key: "wrapperr_card_shows_feature_text", label: "TV: feature text ({plays})"},
    {key: "wrapperr_card_shows_unit", label: "TV: list count ({plays})"},
    {key: "wrapperr_card_shows_finished", label: "TV tile: finished shows"},
    {key: "wrapperr_card_shows_finished_value", label: "TV tile value: finished ({count})"},
    {key: "wrapperr_card_shows_binge", label: "TV tile: top binge"},
    {key: "wrapperr_card_shows_binge_value", label: "TV tile value: binge ({episodes})"},
    {key: "wrapperr_card_shows_comfort", label: "TV tile: comfort show"},
    {key: "wrapperr_card_shows_pause", label: "TV tile: longest pause"},
    {key: "wrapperr_card_shows_pause_value", label: "TV tile value: pause ({days}, {title})"},
    {key: "wrapperr_card_music_caption", label: "Music: caption ({hours})"},
    {key: "wrapperr_card_music_feature", label: "Music: feature label"},
    {key: "wrapperr_card_music_feature_text", label: "Music: feature text ({plays})"},
    {key: "wrapperr_card_music_track", label: "Music tile: top track"},
    {key: "wrapperr_card_music_album", label: "Music tile: top album"},
    {key: "wrapperr_card_music_time", label: "Music tile: hours"},
    {key: "wrapperr_card_clock_lead", label: "Clock: lead-in"},
    {key: "wrapperr_card_clock_caption", label: "Clock: caption ({percent}, {window})"},
    {key: "wrapperr_card_clock_window", label: "Clock: window ({from}, {to})"},
    {key: "wrapperr_card_clock_block", label: "Clock: chart label"},
    {key: "wrapperr_card_clock_legend_window", label: "Clock: legend, window"},
    {key: "wrapperr_card_clock_legend_peak", label: "Clock: legend, peak hour"},
    {key: "wrapperr_card_habits_big", label: "Habits: big word ({weekday})"},
    {key: "wrapperr_card_habits_caption", label: "Habits: caption ({hours})"},
    {key: "wrapperr_card_habits_split", label: "Habits: split label"},
    {key: "wrapperr_card_habits_weekdays", label: "Habits: weekdays ({percent})"},
    {key: "wrapperr_card_habits_weekend", label: "Habits: weekend ({percent})"},
    {key: "wrapperr_card_habits_months", label: "Habits: months label"},
    {key: "wrapperr_card_habits_topday", label: "Habits tile: top day"},
    {key: "wrapperr_card_habits_topday_value", label: "Habits tile value: top day ({date}, {hours}, {plays})"},
    {key: "wrapperr_card_habits_streak", label: "Habits tile: streak"},
    {key: "wrapperr_card_habits_streak_value", label: "Habits tile value: streak ({days})"},
    {key: "wrapperr_card_habits_quiet", label: "Habits tile: quietest month"},
    {key: "wrapperr_card_ego_lead", label: "Alter ego: lead-in"},
    {key: "wrapperr_card_ego_name", label: "Alter ego: name ({genre})"},
    {key: "wrapperr_card_ego_caption", label: "Alter ego: caption ({percent}, {genre})"},
    {key: "wrapperr_card_ego_quip", label: "Alter ego: quip"},
    {key: "wrapperr_card_ego_rewatcher", label: "Alter ego tile: rewatcher"},
    {key: "wrapperr_card_ego_rewatcher_value", label: "Alter ego tile value: rewatcher ({title}, {plays})"},
    {key: "wrapperr_card_ego_finished", label: "Alter ego tile: finished shows"},
    {key: "wrapperr_card_ego_finished_value", label: "Alter ego tile value: finished ({count}, {titles})"},
    {key: "wrapperr_card_requests_caption", label: "Requests: caption"},
    {key: "wrapperr_card_requests_movies", label: "Requests tile: movies"},
    {key: "wrapperr_card_requests_shows", label: "Requests tile: shows"},
    {key: "wrapperr_card_requests_pending", label: "Requests tile: pending"},
    {key: "wrapperr_card_requests_reality", label: "Requests tile: request vs reality"},
    {key: "wrapperr_card_requests_reality_value", label: "Requests tile value: reality ({percent}, {waiting})"},
    {key: "wrapperr_card_requests_fastest", label: "Requests row: fastest"},
    {key: "wrapperr_card_requests_slowest", label: "Requests row: slowest"},
    {key: "wrapperr_card_requests_genre", label: "Requests row: top genre"},
    {key: "wrapperr_card_requests_genre_value", label: "Requests row value: top genre ({genre}, {count})"},
    {key: "wrapperr_card_requests_crowd", label: "Requests tile: crowd pleaser"},
    {key: "wrapperr_card_requests_crowd_value", label: "Requests tile value: crowd pleaser ({title}, {plays})"},
    {key: "wrapperr_card_server_caption", label: "Server: caption"},
    {key: "wrapperr_card_server_detail", label: "Server: detail ({plays}, {movies}, {shows})"},
    {key: "wrapperr_card_server_movies", label: "Server tile: top movies"},
    {key: "wrapperr_card_server_shows", label: "Server tile: top shows"},
    {key: "wrapperr_card_server_gem", label: "Server row: hidden gem"},
    {key: "wrapperr_card_server_gem_value", label: "Server row value: hidden gem ({title})"},
    {key: "wrapperr_card_server_rank", label: "Server tile: rank"},
    {key: "wrapperr_card_server_rank_value", label: "Server tile value: rank ({rank})"},
    {key: "wrapperr_card_server_growth", label: "Server tile: library growth"},
    {key: "wrapperr_card_server_growth_value", label: "Server tile value: library growth ({movies}, {shows})"},
    {key: "wrapperr_card_ego_names", label: "Alter ego: names per genre (Genre=Name, separated by |; other genres use the name above)"},
    {key: "wrapperr_card_ego_prediction", label: "Alter ego tile: prediction label ({next_year})"},
    {key: "wrapperr_card_ego_prediction_value", label: "Alter ego tile value: prediction ({genre}, {hours}, {weekday})"},
    {key: "wrapperr_card_ego_abandoner", label: "Alter ego tile: abandoned shows label"},
    {key: "wrapperr_card_ego_abandoner_value", label: "Alter ego tile value: abandoned shows ({count}, {title})"},
    {key: "wrapperr_card_server_weekday", label: "Server tile: busiest weekday"},
    {key: "wrapperr_card_server_weekday_value", label: "Server tile value: busiest weekday ({weekday})"},
    {key: "wrapperr_share_link_title", label: "Share link heading"},
    {key: "wrapperr_share_link_copy", label: "Share link 'copy' button hint"},
    {key: "wrapperr_share_link_open", label: "Share link 'open' button hint"},
    {key: "wrapperr_share_link_delete", label: "Share link 'delete' button hint"},
    {key: "wrapperr_share_link_delete_confirm", label: "Question before deleting a share link"},
    {key: "wrapperr_share_link_copied", label: "Message after copying the link"},
    {key: "wrapperr_share_link_copy_failed", label: "Message when copying fails"},
    {key: "wrapperr_search_empty", label: "Error: empty search"},
    {key: "wrapperr_not_configured", label: "Error: Wrapperr not set up"},
    {key: "wrapperr_coming_soon", label: "Coming soon message (shown while 'Not ready yet' mode is on)"},
    {key: "wrapperr_popup_blocked", label: "Error: Plex pop-up blocked"},
    {key: "wrapperr_plex_error", label: "Error: Plex sign-in failed"},
    {key: "wrapperr_api_error", label: "Error: unreadable server reply"},
    {key: "wrapperr_share_card", label: "'Save share card' button"},
    {key: "wrapperr_share_card_failed", label: "Error: share card failed"},
    {key: "wrapperr_share_card_title", label: "Share card heading"},
    {key: "wrapperr_share_card_time", label: "Share card: time watched"},
    {key: "wrapperr_share_card_movie", label: "Share card: top movie"},
    {key: "wrapperr_share_card_show", label: "Share card: top show"},
    {key: "wrapperr_share_card_movies", label: "Share card: Top movies"},
    {key: "wrapperr_share_card_shows", label: "Share card: Top shows"},
    {key: "wrapperr_share_card_artist", label: "Share card: top artist"},
    {key: "wrapperr_share_card_habit", label: "Share card: watching style"},
    {key: "wrapperr_share_card_streak", label: "Share card: longest streak"},
    {key: "wrapperr_share_card_streak_value", label: "Share card: streak length"}
];

// The deck editor: one row per card with a switch and Move up / Move down
// buttons (buttons, not dragging, so it works with a keyboard and on touch).
var deckCardLabels = {
    intro: "Introduction",
    time: "Time (hours watched)",
    movies: "Movies",
    shows: "TV shows",
    music: "Music",
    clock: "Clock (when you watch)",
    habits: "Habits (days and months)",
    ego: "Alter ego (genres, finished shows)",
    requests: "Requests (Seerr)",
    server: "Server-wide statistics",
    outro: "Final card (share buttons)"
};

function deckEnabled(id) {
    for(var i = 0; i < deck_cards.length; i++) {
        if(deck_cards[i].id === id) {
            return deck_cards[i].enabled;
        }
    }
    return true;
}

function deckEditorHtml() {
    var html = '<ol class="deck-list">';
    deck_cards.forEach(function(card, index) {
        var label = deckCardLabels[card.id] || card.id;
        html += '<li class="deck-row">';
        html += '<label for="deck_enabled_' + escapeHtml(card.id) + '">';
        html += '<input type="checkbox" class="form-control" id="deck_enabled_' + escapeHtml(card.id) + '"' + (card.enabled ? ' checked' : '') + ' />';
        html += '<span>' + escapeHtml(label) + '</span></label>';
        html += '<span class="deck-move">';
        html += iconButtonHtml({icon: "arrow-up.svg", title: "Move " + label + " up", action: "deck_move", data: {id: card.id, direction: "-1"}, className: index === 0 ? "icon-btn-off" : ""});
        html += iconButtonHtml({icon: "arrow-down.svg", title: "Move " + label + " down", action: "deck_move", data: {id: card.id, direction: "1"}, className: index === deck_cards.length - 1 ? "icon-btn-off" : ""});
        html += '</span>';
        html += '</li>';
    });
    html += '</ol>';
    return html;
}

// readDeckForm copies the switches into deck_cards, so moving a card (which
// draws the list again) does not lose a change that is not saved yet.
function readDeckForm() {
    deck_cards.forEach(function(card) {
        var box = document.getElementById('deck_enabled_' + card.id);
        if(box) {
            card.enabled = box.checked;
        }
    });
}

function deckMove(id, direction) {
    readDeckForm();
    var index = deck_cards.findIndex(function(card) { return card.id === id; });
    var target = index + direction;
    if(index < 0 || target < 0 || target >= deck_cards.length) {
        return;
    }
    var moved = deck_cards.splice(index, 1)[0];
    deck_cards.splice(target, 0, moved);
    document.getElementById('deck_editor').innerHTML = deckEditorHtml();
    var again = document.querySelector('#deck_editor [data-action="deck_move"][data-id="' + id + '"][data-direction="' + direction + '"]');
    if(again) {
        again.focus();
    }
}

function loadAdminPage() {
    topFunction();

    var html = adminPageHeaderHtml();

    html += '<form id="wrapperr_customization_form">'

    html += '<div class="form-group newline">';
    html += '<hr data-title="Look">';
    html += '</div>';
    html += '<div class="form-note">How the front page, the wrapped page and share links look. Add your own in config/themes.</div>';
    html += '<div class="table-scroll table-scroll-tall">';
    html += '<table class="data-table theme-table"><tbody id="theme_table_body">';
    html += '<tr><th>Look</th><th>Description</th><th>Use</th></tr>';
    html += '</tbody></table>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Cards">';
    html += '</div>';
    html += '<div class="form-note">The cards of the wrapped page, in the order they appear. Switch a card off to leave it out. A card with nothing to show is skipped on its own.</div>';
    html += '<div id="deck_editor">' + deckEditorHtml() + '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="List size and names">';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_top_list_length" title="Use 0 for no limit.">Maximum length of top lists:<br>';
    html += '<input type="number" class="form-control" id="stats_top_list_length" value="' + escapeHtml(stats_top_list_length) + '" autocomplete="off" placeholder="" required /></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="obfuscate_other_users" title="How to display other users\' names in top lists.">Display other usernames as:<br>';
    html += '<select class="form-control" id="obfuscate_other_users">';
    html += '<option value="plex_username"' + (obfuscate_other_users === 'plex_username' ? ' selected' : '') + '>Plex username</option>';
    html += '<option value="friendly_name"' + (obfuscate_other_users === 'friendly_name' ? ' selected' : '') + '>Tautulli friendly name</option>';
    html += '<option value="obfuscate"' + (obfuscate_other_users === 'obfuscate' ? ' selected' : '') + '>Obfuscated (random names)</option>';
    html += '</select></label>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Posters">';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="enable_posters" title="Display movie and TV show posters in statistics. Posters are downloaded from Tautulli and cached locally.">Enable posters:<br>';
    html += '<input type="checkbox" class="form-control" id="enable_posters" ';
    if(enable_posters) {
        html += 'checked="' + enable_posters + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="poster_cache_max_age_days" title="Maximum age in days before posters are re-downloaded. Default: 30 days.">Poster cache age (days):<br>';
    html += '<input type="number" class="form-control" id="poster_cache_max_age_days" value="' + escapeHtml(poster_cache_max_age_days) + '" min="1" max="365" autocomplete="off" placeholder="30" required /></label>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Custom text">';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<div class="warning">You can use string variables within the custom text.<br><a href="https://github.com/aunefyren/wrapperr/wiki/Wrapperr-customization" target="_blank">Read more here</a>.</div>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Front page">';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="wrapperr_front_page_title" title="Introduction title that is shown on top of the front page.">Introduction title for the front page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control textarea-tall" id="wrapperr_front_page_title" name="wrapperr_front_page_title" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="wrapperr_front_page_subtitle" title="Introduction subtitle text that is shown on the front page.">Introduction subtitle for the front page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control textarea-tall" id="wrapperr_front_page_subtitle" name="wrapperr_front_page_subtitle" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="wrapperr_front_page_search_title" title="Introduction title that is shown when searching for a user.">Search field title (without Plex Auth):<br>';
    html += '<textarea cols="40" rows="5" class="form-control textarea-tall" id="wrapperr_front_page_search_title" name="wrapperr_front_page_search_title" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Statistics intro">';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_intro_title" title="Introduction title that is shown when the statistics are done loading.">Introduction title for statistics page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control textarea-tall" id="stats_intro_title" name="stats_intro_title" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_intro_subtitle" title="Introduction subtitle text that is shown when the statistics are done loading. Could be used to inform about chosen timeframe.">Introduction subtitle for statistics page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control textarea-tall" id="stats_intro_subtitle" name="stats_intro_subtitle" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Movies">';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_movie_stats_birth_decade" title="Includes the estimated viewing age card in the movie section.">Show movie viewing age:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_movie_stats_birth_decade" ';
    if(get_user_movie_stats_birth_decade) {
        html += 'checked="' + get_user_movie_stats_birth_decade + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Shows">';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_show_stats_buddy" title="Includes the users top show-buddy in your wrapped period. Requires show stats.">Show the show buddy:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_show_stats_buddy" ';
    if(get_user_show_stats_buddy) {
        html += 'checked="' + get_user_show_stats_buddy + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_show_stats_birth_decade" title="Includes the estimated viewing age card in the show section.">Show show viewing age:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_show_stats_birth_decade" ';
    if(get_user_show_stats_birth_decade) {
        html += 'checked="' + get_user_show_stats_birth_decade + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="row-break"></div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Habits, clock and hidden gem texts">';
    html += '</div>';

    html += '<div class="form_hidden" id="get_user_activity_stats_custom">';
        html += '<div class="form_block">';
        activityTextFields.forEach(function(field) {
            var id = 'activity_text_' + field.key;
            var hint = field.placeholders ? ' Placeholders: ' + field.placeholders + '.' : '';
            html += '<div class="form-group">';
            html += '<label for="' + id + '" title="Text of the habits cards.' + escapeHtml(hint) + ' Empty means the default.">' + escapeHtml(field.label) + ':<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="' + id + '" autocomplete="off">' + escapeHtml(activity_settings[field.key] || '') + '</textarea></label>';
            html += '</div>';
        });
        html += '</div>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Custom text", icon: "tweak.svg", id: "get_user_activity_stats_custom_button", action: "toggle_hidden_form", type: "button", controls: "get_user_activity_stats_custom", data: {target: "get_user_activity_stats_custom"}});
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Server-wide statistics">';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_movies" title="Includes server-wide movie statistics in your wrapped period.">Show server-wide movie statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_movies" ';
    if(get_year_stats_movies) {
        html += 'checked="' + get_year_stats_movies + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_shows" title="Includes server-wide show statistics in your wrapped period.">Show server-wide show statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_shows" ';
    if(get_year_stats_shows) {
        html += 'checked="' + get_year_stats_shows + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_music" title="Includes server-wide music statistics in your wrapped period.">Show server-wide music statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_music" ';
    if(get_year_stats_music) {
        html += 'checked="' + get_year_stats_music + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_leaderboard" title="Creates a user leaderboard based on the server-wide statistics in your wrapped period.">Show the server-wide leaderboard:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_leaderboard" ';
    if(get_year_stats_leaderboard) {
        html += 'checked="' + get_year_stats_leaderboard + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_leaderboard_numbers" title="Displays the statistics of users on the leaderboard.">Show numbers on the leaderboard:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_leaderboard_numbers" ';
    if(get_year_stats_leaderboard_numbers) {
        html += 'checked="' + get_year_stats_leaderboard_numbers + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="row-break"></div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Language">';
    html += '</div>';

    html += '<div class="form_hidden" id="wrapperr_language">';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_and" title="Word alternative for when \'and\' appears.">Alternative for \'and\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_and" value="' + escapeHtml(wrapperr_and) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_play" title="Word alternative for when \'play\' appears.">Alternative for \'play\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_play" value="' + escapeHtml(wrapperr_play) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_play_plural" title="Word alternative for when \'plays\' appears.">Alternative for \'plays\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_play_plural" value="' + escapeHtml(wrapperr_play_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_day" title="Word alternative for when \'day\' appears.">Alternative for \'day\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_day" value="' + escapeHtml(wrapperr_day) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_day_plural" title="Word alternative for when \'days\' appears.">Alternative for \'days\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_day_plural" value="' + escapeHtml(wrapperr_day_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_hour" title="Word alternative for when \'hour\' appears.">Alternative for \'hour\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_hour" value="' + escapeHtml(wrapperr_hour) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_hour_plural" title="Word alternative for when \'hours\' appears.">Alternative for \'hours\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_hour_plural" value="' + escapeHtml(wrapperr_hour_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_minute" title="Word alternative for when \'minute\' appears.">Alternative for \'minute\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_minute" value="' + escapeHtml(wrapperr_minute) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_minute_plural" title="Word alternative for when \'minutes\' appears.">Alternative for \'minutes\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_minute_plural" value="' + escapeHtml(wrapperr_minute_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_second" title="Word alternative for when \'second\' appears.">Alternative for \'second\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_second" value="' + escapeHtml(wrapperr_second) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_second_plural" title="Word alternative for when \'seconds\' appears.">Alternative for \'seconds\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_second_plural" value="' + escapeHtml(wrapperr_second_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';


    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Custom language", icon: "tweak.svg", id: "wrapperr_language_custom_button", action: "toggle_hidden_form", type: "button", controls: "wrapperr_language", data: {target: "wrapperr_language"}});
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form_hidden" id="wrapperr_page_text">';
        html += '<div class="form_block">';
        pageTextFields.forEach(function(field) {
            var id = 'page_text_' + field.key;
            html += '<div class="form-group">';
            html += '<label for="' + id + '" title="Shown on the front page, the wrapped page or a share link. Empty means the default.">' + escapeHtml(field.label) + ':<br>';
            html += '<input type="text" class="form-control" id="' + id + '" value="' + escapeHtml(page_text[field.key] || '') + '" autocomplete="off" placeholder="' + escapeHtml(pageTextDefaults[field.key]) + '" /></label>';
            html += '</div>';
        });
        html += '</div>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Custom page text", icon: "tweak.svg", id: "wrapperr_page_text_custom_button", action: "toggle_hidden_form", type: "button", controls: "wrapperr_page_text", data: {target: "wrapperr_page_text"}});
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<div class="warning">Many of the settings here need a clean cache to be applied.</div>';
    html += '</div>';

    html += '<div class="form-group" title="Clear the cache now to include the newest settings.">';
    html += '<label for="clear_cache">Clear cache now:<br>';
    html += '<input type="checkbox" class="form-control" id="clear_cache" checked /></label>';
    html += '</div>';

    html += '<div class="form-group" title="Delete all cached posters. They will be re-downloaded when needed.">';
    html += '<label for="clear_poster_cache">Clear photo cache now:<br>';
    html += '<input type="checkbox" class="form-control" id="clear_poster_cache" checked /></label>';
    html += '</div>';

    html += adminFormMessageHtml('customization_message');

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Save", icon: "done.svg", id: "set_wrapperr_customization_form_button", action: "set_wrapperr_customization_call", type: "submit"});
    html += '</div>';

    html += '</form>';

    // Place content from config
    adminRender(html);
    getThemes();

    document.getElementById("wrapperr_front_page_title").value = wrapperr_front_page_title;
    document.getElementById("wrapperr_front_page_subtitle").value = wrapperr_front_page_subtitle;
    document.getElementById("wrapperr_front_page_search_title").value = wrapperr_front_page_search_title;
    document.getElementById("stats_intro_title").value = stats_intro_title;
    document.getElementById("stats_intro_subtitle").value = stats_intro_subtitle;
    document.getElementById("stats_top_list_length").value = stats_top_list_length;
    document.getElementById("poster_cache_max_age_days").value = poster_cache_max_age_days;


}

// Fills the look table with the themes the server found.
function getThemes() {
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4) {
            try {
                var result = JSON.parse(this.responseText);
            } catch(error) {
                showFormMessage('customization_message', 'Failed to parse API response.', 'error');
                return;
            }

            if(result.error) {
                showFormMessage('customization_message', result.error, 'error');
                return;
            }

            var body = document.getElementById('theme_table_body');
            // A stored theme that no longer exists shows the default as chosen.
            if(!result.data.some(function(theme) { return theme.id === wrapped_style; })) {
                wrapped_style = 'colorful';
            }
            result.data.forEach(function(theme) {
                var row = body.insertRow();
                row.insertCell().textContent = theme.name;
                row.insertCell().textContent = theme.description;
                var radio = document.createElement('input');
                radio.type = 'radio';
                radio.name = 'wrapped_style';
                radio.value = theme.id;
                radio.id = 'wrapped_style_' + theme.id;
                radio.checked = theme.id === wrapped_style;
                row.insertCell().appendChild(radio);
            });
        }
    };
    xhttp.withCredentials = true;
    xhttp.open("post", api_url + "get/themes");
    xhttp.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
    xhttp.send();
}

function set_wrapperr_customization_call() {

    document.getElementById("set_wrapperr_customization_form_button").disabled = true;

    wrapperr_front_page_title = document.getElementById('wrapperr_front_page_title').value;
    wrapperr_front_page_subtitle = document.getElementById('wrapperr_front_page_subtitle').value;
    wrapperr_front_page_search_title = document.getElementById('wrapperr_front_page_search_title').value;
    stats_intro_title = document.getElementById('stats_intro_title').value;
    stats_intro_subtitle = document.getElementById('stats_intro_subtitle').value;
    stats_top_list_length = parseInt(document.getElementById("stats_top_list_length").value);
    enable_posters = document.getElementById('enable_posters').checked;
    poster_cache_max_age_days = parseInt(document.getElementById("poster_cache_max_age_days").value) || 30;
    obfuscate_other_users = document.getElementById('obfuscate_other_users').value;
    readDeckForm();
    var chosenStyle = document.querySelector('input[name="wrapped_style"]:checked');
    if(chosenStyle) {
        wrapped_style = chosenStyle.value;
    }

    get_user_movie_stats = deckEnabled('movies');
    get_user_movie_stats_birth_decade = document.getElementById('get_user_movie_stats_birth_decade').checked;

    get_user_show_stats = deckEnabled('shows');
    get_user_show_stats_buddy = document.getElementById('get_user_show_stats_buddy').checked;
    get_user_show_stats_birth_decade = document.getElementById('get_user_show_stats_birth_decade').checked;

    get_user_activity_stats = deckEnabled('habits');
    get_user_music_stats = deckEnabled('music');

    get_year_stats_movies = document.getElementById('get_year_stats_movies').checked;
    get_year_stats_shows = document.getElementById('get_year_stats_shows').checked;
    get_year_stats_music = document.getElementById('get_year_stats_music').checked;
    get_year_stats_leaderboard = document.getElementById('get_year_stats_leaderboard').checked;
    get_year_stats_leaderboard_numbers = document.getElementById('get_year_stats_leaderboard_numbers').checked;
    clear_cache = document.getElementById('clear_cache').checked;
    clear_poster_cache = document.getElementById('clear_poster_cache').checked;

    wrapperr_and = document.getElementById("wrapperr_and").value;
    wrapperr_play = document.getElementById("wrapperr_play").value;
    wrapperr_play_plural = document.getElementById("wrapperr_play_plural").value;
    wrapperr_day = document.getElementById("wrapperr_day").value;
    wrapperr_day_plural = document.getElementById("wrapperr_day_plural").value;
    wrapperr_hour = document.getElementById("wrapperr_hour").value;
    wrapperr_hour_plural = document.getElementById("wrapperr_hour_plural").value;
    wrapperr_minute = document.getElementById("wrapperr_minute").value;
    wrapperr_minute_plural = document.getElementById("wrapperr_minute_plural").value;
    wrapperr_second = document.getElementById("wrapperr_second").value;
    wrapperr_second_plural = document.getElementById("wrapperr_second_plural").value;
    pageTextFields.forEach(function(field) {
        page_text[field.key] = document.getElementById('page_text_' + field.key).value;
    });
    
    wrapperr_customization_form = {
        "clear_cache" : clear_cache,
        "clear_poster_cache" : clear_poster_cache,
        "data_type" : "wrapperr_customize",
        "tautulli_config" : [],
        "wrapperr_data" : {},
        "wrapperr_customize" : {
            "wrapperr_front_page_title" : wrapperr_front_page_title,
            "wrapperr_front_page_subtitle" : wrapperr_front_page_subtitle,
            "wrapperr_front_page_search_title": wrapperr_front_page_search_title,
            "stats_intro_title" : stats_intro_title,
            "stats_intro_subtitle" : stats_intro_subtitle,
            "stats_top_list_length" : stats_top_list_length,
            "enable_posters" : enable_posters,
            "poster_cache_max_age_days" : poster_cache_max_age_days,
            "obfuscate_other_users": obfuscate_other_users,
            "get_user_movie_stats" : get_user_movie_stats,
            "get_user_movie_stats_birth_decade" : get_user_movie_stats_birth_decade,
            "get_user_show_stats" : get_user_show_stats,
            "get_user_show_stats_buddy" : get_user_show_stats_buddy,
            "get_user_show_stats_birth_decade" : get_user_show_stats_birth_decade,
            "get_user_music_stats" : get_user_music_stats,
            "get_year_stats_movies" : get_year_stats_movies,
            "get_year_stats_shows" : get_year_stats_shows,
            "get_year_stats_music" : get_year_stats_music,
            "get_year_stats_leaderboard" : get_year_stats_leaderboard,
            "get_year_stats_leaderboard_numbers" : get_year_stats_leaderboard_numbers,
            "wrapperr_and" : wrapperr_and,
            "wrapperr_play" : wrapperr_play,
            "wrapperr_play_plural" : wrapperr_play_plural,
            "wrapperr_day" : wrapperr_day,
            "wrapperr_day_plural" : wrapperr_day_plural,
            "wrapperr_hour" : wrapperr_hour,
            "wrapperr_hour_plural" : wrapperr_hour_plural,
            "wrapperr_minute" : wrapperr_minute,
            "wrapperr_minute_plural" : wrapperr_minute_plural,
            "wrapperr_second" : wrapperr_second,
            "wrapperr_second_plural" : wrapperr_second_plural,
        }
    };
    // Empty fields are sent empty; the server puts the default back.
    Object.assign(wrapperr_customization_form.wrapperr_customize, page_text);

    // The habits texts come from their own fields; the rest of the activity
    // settings stay as they are.
    activityTextFields.forEach(function(field) {
        activity_settings[field.key] = document.getElementById('activity_text_' + field.key).value;
    });
    Object.assign(wrapperr_customization_form.wrapperr_customize, activity_settings, { "get_user_activity_stats" : get_user_activity_stats });

    wrapperr_customization_form.wrapperr_customize.deck = deck_cards;
    wrapperr_customization_form.wrapped_style = wrapped_style;

    var wrapperr_customization_data = JSON.stringify(wrapperr_customization_form);

    // Debug line
    // console.log(wrapperr_customization_data);

    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4) {

            try {
                var result= JSON.parse(this.responseText);
            } catch(error) {
                showFormMessage('customization_message', 'Failed to parse API response.', 'error');
                console.log('Failed to parse API response. Response: ' + this.responseText);
                document.getElementById("set_wrapperr_customization_form_button").disabled = false;
                return;
            }
            
            if(result.error) {
                showFormMessage('customization_message', result.error, 'error');
                document.getElementById("set_wrapperr_customization_form_button").disabled = false;
            } else {
                AdminPageRedirect();
            }

        }
    };
    xhttp.withCredentials = true;
    xhttp.open("post", api_url + "set/config");
    xhttp.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
    xhttp.send(wrapperr_customization_data);
    return;
}

registerActions({
    deck_move: function(button) { deckMove(button.getAttribute('data-id'), parseInt(button.getAttribute('data-direction'), 10)); },
    set_wrapperr_customization_call: function() { set_wrapperr_customization_call(); }
});
