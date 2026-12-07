// Fields of the "Custom text" group of the Seerr section; see activityTextFields.
var seerrTextFields = [
    {key: "seerr_stats_title", label: "Section title", placeholders: ""},
    {key: "seerr_stats_subtitle", label: "Section subtitle", placeholders: ""},
    {key: "seerr_stats_subsubtitle", label: "Section sub-subtitle", placeholders: ""},
    {key: "seerr_stats_overview_title", label: "Overview title", placeholders: "{total}"},
    {key: "seerr_stats_overview_subtitle", label: "Overview text", placeholders: "{movies} {shows} {four_k}"},
    {key: "seerr_stats_others_title", label: "Others watched title", placeholders: ""},
    {key: "seerr_stats_others_subtitle", label: "Others watched text", placeholders: "{others_plays} {others_viewers} {top_title} {top_plays}"},
    {key: "seerr_stats_speed_title", label: "Request to first play title", placeholders: ""},
    {key: "seerr_stats_speed_fastest", label: "Fastest text", placeholders: "{title} {time}"},
    {key: "seerr_stats_speed_slowest", label: "Slowest text", placeholders: "{title} {time}"},
    {key: "seerr_stats_unwatched_title", label: "Unwatched title", placeholders: ""},
    {key: "seerr_stats_unwatched_subtitle", label: "Unwatched text", placeholders: "{unwatched} {title} {days}"},
    {key: "seerr_stats_reality_title", label: "Request vs reality title", placeholders: ""},
    {key: "seerr_stats_reality_subtitle", label: "Request vs reality text", placeholders: "{percent}"},
    {key: "seerr_stats_habit_title", label: "Request habit title", placeholders: ""},
    {key: "seerr_stats_habit_subtitle", label: "Request habit text", placeholders: "{weekday} {hour}"},
    {key: "seerr_stats_status_title", label: "Declined and pending title", placeholders: ""},
    {key: "seerr_stats_status_subtitle", label: "Declined and pending text", placeholders: "{declined} {pending}"},
    {key: "seerr_stats_status_pending", label: "Longest pending text", placeholders: "{title} {days}"},
    {key: "seerr_stats_binger_title", label: "Season binger title", placeholders: ""},
    {key: "seerr_stats_binger_subtitle", label: "Season binger text", placeholders: "{title} {seasons}"}
];

// The cards of the Seerr section, each with its own switch.
var seerrCards = [
    {key: "seerr_stats_show_overview", label: "Overview"},
    {key: "seerr_stats_show_others", label: "Others watched your requests"},
    {key: "seerr_stats_show_speed", label: "Request to first play"},
    {key: "seerr_stats_show_unwatched", label: "Request graveyard"},
    {key: "seerr_stats_show_reality", label: "Request vs reality"},
    {key: "seerr_stats_show_habit", label: "Request habits"},
    {key: "seerr_stats_show_status", label: "Declined and pending"},
    {key: "seerr_stats_show_binger", label: "Season binger"}
];

// The cards of the habits section, each with its own switch.
var activityCards = [
    {key: "get_user_activity_stats_show_personality", label: "Watching personality"},
    {key: "get_user_activity_stats_show_busiest_day", label: "Busiest day"},
    {key: "get_user_activity_stats_show_weekday", label: "Favourite weekday"},
    {key: "get_user_activity_stats_show_streak", label: "Longest streak"},
    {key: "get_user_activity_stats_show_sitting", label: "Longest sitting"},
    {key: "get_user_activity_stats_show_rewatched", label: "Most rewatched"},
    {key: "get_user_activity_stats_show_first_last", label: "First and last play"},
    {key: "get_user_activity_stats_show_months", label: "Activity per month"}
];

// Fields of the "Custom text" group of the habits section. Placeholders in
// {braces} are replaced on the page. An emptied field goes back to its default.
var activityTextFields = [
    {key: "get_user_activity_stats_title", label: "Habits title", placeholders: ""},
    {key: "get_user_activity_stats_subtitle", label: "Habits subtitle", placeholders: "{active_days}"},
    {key: "get_user_activity_stats_subsubtitle", label: "Habits sub-subtitle", placeholders: ""},
    {key: "get_user_activity_stats_personality_title", label: "Personality title", placeholders: "{personality}"},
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
    {key: "get_user_activity_stats_busiest_day_title", label: "Busiest day title", placeholders: "{busiest_date}"},
    {key: "get_user_activity_stats_busiest_day_subtitle", label: "Busiest day text", placeholders: "{busiest_duration}"},
    {key: "get_user_activity_stats_weekday_title", label: "Favourite weekday title", placeholders: "{weekday}"},
    {key: "get_user_activity_stats_weekday_subtitle", label: "Favourite weekday text", placeholders: ""},
    {key: "get_user_activity_stats_streak_title", label: "Streak title", placeholders: "{streak_days}"},
    {key: "get_user_activity_stats_streak_subtitle", label: "Streak text", placeholders: "{streak_start}, {streak_end}"},
    {key: "get_user_activity_stats_streak_title_one", label: "Streak title (no streak)", placeholders: ""},
    {key: "get_user_activity_stats_streak_subtitle_one", label: "Streak text (no streak)", placeholders: ""},
    {key: "get_user_activity_stats_time_title", label: "Time title", placeholders: ""},
    {key: "get_user_activity_stats_time_subtitle", label: "Time subtitle", placeholders: "{hours}"},
    {key: "get_user_activity_stats_time_subsubtitle", label: "Time text", placeholders: "{active_days}"},
    {key: "get_user_activity_stats_time_movies", label: "Time tile: movies", placeholders: ""},
    {key: "get_user_activity_stats_time_shows", label: "Time tile: TV shows", placeholders: ""},
    {key: "get_user_activity_stats_time_music", label: "Time tile: music", placeholders: ""},
    {key: "get_user_activity_stats_clock_title", label: "Clock title", placeholders: ""},
    {key: "get_user_activity_stats_clock_subtitle", label: "Clock subtitle", placeholders: "{peak_hour}"},
    {key: "get_user_activity_stats_clock_movie", label: "Clock tile: movies", placeholders: ""},
    {key: "get_user_activity_stats_clock_show", label: "Clock tile: TV shows", placeholders: ""},
    {key: "get_user_activity_stats_rank", label: "Server rank text", placeholders: "{rank}, {users}"},
    {key: "get_user_activity_stats_ego_title", label: "Alter ego title", placeholders: ""},
    {key: "get_user_activity_stats_ego_subtitle", label: "Alter ego subtitle", placeholders: "{genre}"},
    {key: "get_user_activity_stats_ego_genres", label: "Top genres text", placeholders: "{genres}"},
    {key: "get_user_activity_stats_ego_finished", label: "Finished shows text", placeholders: "{count}, {titles}"},
    {key: "get_user_activity_stats_ego_pending", label: "Text while genres are loading", placeholders: ""},
    {key: "get_user_activity_stats_hidden_gem", label: "Hidden gem text", placeholders: "{title}, {plays}"},
    {key: "get_user_activity_stats_sitting_title", label: "Longest sitting title", placeholders: "{sitting_duration}"},
    {key: "get_user_activity_stats_sitting_subtitle", label: "Longest sitting text", placeholders: "{sitting_plays}, {sitting_date}"},
    {key: "get_user_activity_stats_rewatched_title", label: "Most rewatched title", placeholders: "{rewatched_title}"},
    {key: "get_user_activity_stats_rewatched_subtitle", label: "Most rewatched text", placeholders: "{rewatched_plays}"},
    {key: "get_user_activity_stats_first_last_title", label: "First and last play title", placeholders: "{first_title}, {last_title}, {first_date}, {last_date}"},
    {key: "get_user_activity_stats_first_last_subtitle", label: "First and last play text", placeholders: "{first_title}, {last_title}, {first_date}, {last_date}"},
    {key: "get_user_activity_stats_months_title", label: "Busiest month title", placeholders: "{busiest_month}"}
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
    html += '<hr data-title="Top lists">';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_order_by_plays" title="Whether top lists can be ordered by plays.">Order lists by plays:<br>';
    html += '<input type="checkbox" class="form-control" id="stats_order_by_plays" ';
    if(stats_order_by_plays) {
        html += 'checked="' + stats_order_by_plays + '" ';
    }
    html += '/></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_order_by_duration" title="Whether top lists can be ordered by duration. Automatically enabled if Wrapperr can\'t order by plays.">Order lists by duration:<br>';
    html += '<input type="checkbox" class="form-control" id="stats_order_by_duration" ';
    if(stats_order_by_duration) {
        html += 'checked="' + stats_order_by_duration + '" ';
    }
    html += '/></label>';
    html += '</div>';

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

    html += '<div class="form_hidden" id="get_user_movie_stats_custom">';

        html += '<div class="form_block form_block-plural">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_title" title="Title on top of this section.">Movies title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_title" name="get_user_movie_stats_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subtitle" title="Subtitle underneath title on top of this section.">Movies subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_subtitle" name="get_user_movie_stats_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subsubtitle" title="Sub-subtitle underneath subtitle on top of this section.">Movies sub-subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_subsubtitle" name="get_user_movie_stats_subsubtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block form_block-singular">';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subtitle_one" title="Subtitle underneath title on top of this section.">Movies subtitle for one movie:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_subtitle_one" name="get_user_movie_stats_subtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subsubtitle_one" title="Sub-subtitle underneath subtitle on top of this section.">Movies sub-subtitle for one movie:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_subsubtitle_one" name="get_user_movie_stats_subsubtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block form_block-none">';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subtitle_none" title="Subtitle underneath title on top of this section.">Movies subtitle for no movies:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_subtitle_none" name="get_user_movie_stats_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subsubtitle_none" title="Sub-subtitle underneath subtitle on top of this section.">Movies sub-subtitle for no movies:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_subsubtitle_none" name="get_user_movie_stats_subsubtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_top_movie" title="Custom title of the list of top movies (singular).">Title of top movie list:<br>';
            html += '<input type="text" class="form-control" id="get_user_movie_stats_top_movie" value="' + escapeHtml(get_user_movie_stats_top_movie) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_top_movie_plural" title="Custom title of the list of top movies (plural).">Title of top movies list:<br>';
            html += '<input type="text" class="form-control" id="get_user_movie_stats_top_movie_plural" value="' + escapeHtml(get_user_movie_stats_top_movie_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_movie_completion_title" title="Title stating the completion of the seen movie.">Movie completion title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_movie_completion_title" name="get_user_movie_stats_movie_completion_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_movie_completion_title_plural" title="Title stating the average completion of the seen movies.">Movies average completion title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_movie_completion_title_plural" name="get_user_movie_stats_movie_completion_title_plural" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_movie_completion_subtitle" title="Subtitle underneath the movie-completion title.">Movies/movie completion subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_movie_completion_subtitle" name="get_user_movie_stats_movie_completion_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block form_block-plural">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_title" title="Title of the paused movie section.">Movie paused title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_pause_title" name="get_user_movie_stats_pause_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_subtitle" title="Subtitle of the paused movie section.">Movie paused subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_pause_subtitle" name="get_user_movie_stats_pause_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';
        
        html += '<div class="form_block form_block-singular">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_title_one" title="Title of the paused movie section when one movie was watched, but still paused.">One movie paused title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_pause_title_one" name="get_user_movie_stats_pause_title_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_subtitle_one" title="Subtitle of the paused movie section when one movie was watched, but still paused paused.">One movie paused subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_pause_subtitle_one" name="get_user_movie_stats_pause_subtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block form_block-none">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_title_none" title="Title of the paused movie section when no movies were ever paused.">No movie paused title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_pause_title_none" name="get_user_movie_stats_pause_title_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_subtitle_none" title="Subtitle of the paused movie section when no movies were ever paused.">No movie paused subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_pause_subtitle_none" name="get_user_movie_stats_pause_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_title" title="Title of the oldest movie section.">Movie oldest title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_oldest_title" name="get_user_movie_stats_oldest_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_subtitle" title="Subtitle of the oldest movie section. Applied if the other specific ones are not applicable.">Movie oldest subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_oldest_subtitle" name="get_user_movie_stats_oldest_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_subtitle_pre_1950" title="Subtitle of the oldest movie section. Applied if movie is older than 1950.">Movie oldest subtitle (<1950):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_oldest_subtitle_pre_1950" name="get_user_movie_stats_oldest_subtitle_pre_1950" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_subtitle_pre_1975" title="Subtitle of the oldest movie section. Applied if movie is older than 1975.">Movie oldest subtitle (<1975):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_oldest_subtitle_pre_1975" name="get_user_movie_stats_oldest_subtitle_pre_1975" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_subtitle_pre_2000" title="Subtitle of the oldest movie section. Applied if movie is older than 2000.">Movie oldest subtitle (<2000):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_oldest_subtitle_pre_2000" name="get_user_movie_stats_oldest_subtitle_pre_2000" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_spent_title" title="Title of the time spent on movies section.">Movie spent title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_spent_title" name="get_user_movie_stats_spent_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_title" title="Title for the birth decade prediction section (normal case).">Movie birth decade title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_birth_decade_title" name="get_user_movie_stats_birth_decade_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_subtitle" title="Subtitle for the birth decade prediction section (normal case).">Movie birth decade subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_birth_decade_subtitle" name="get_user_movie_stats_birth_decade_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_title_recent" title="Title for birth decade when peak year is very recent (time traveler case).">Movie birth decade title (recent):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_birth_decade_title_recent" name="get_user_movie_stats_birth_decade_title_recent" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_subtitle_recent" title="Subtitle for birth decade when peak year is very recent.">Movie birth decade subtitle (recent):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_birth_decade_subtitle_recent" name="get_user_movie_stats_birth_decade_subtitle_recent" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_title_ancient" title="Title for birth decade when calculated age is very old.">Movie birth decade title (ancient):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_birth_decade_title_ancient" name="get_user_movie_stats_birth_decade_title_ancient" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_subtitle_ancient" title="Subtitle for birth decade when calculated age is very old.">Movie birth decade subtitle (ancient):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_birth_decade_subtitle_ancient" name="get_user_movie_stats_birth_decade_subtitle_ancient" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_title_error" title="Title for birth decade when not enough data is available.">Movie birth decade title (error):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_birth_decade_title_error" name="get_user_movie_stats_birth_decade_title_error" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_subtitle_error" title="Subtitle for birth decade when not enough data is available.">Movie birth decade subtitle (error):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_movie_stats_birth_decade_subtitle_error" name="get_user_movie_stats_birth_decade_subtitle_error" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_chart_title" title="Title for the birth decade chart.">Movie birth decade chart title:<br>';
            html += '<input type="text" class="form-control" id="get_user_movie_stats_birth_decade_chart_title" value="' + escapeHtml(get_user_movie_stats_birth_decade_chart_title) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_chart_legend" title="Legend for the birth decade chart.">Movie birth decade chart legend:<br>';
            html += '<input type="text" class="form-control" id="get_user_movie_stats_birth_decade_chart_legend" value="' + escapeHtml(get_user_movie_stats_birth_decade_chart_legend) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

        html += '</div>';

    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Custom text", icon: "tweak.svg", id: "get_user_movie_stats_custom_button", action: "toggle_hidden_form", type: "button", controls: "get_user_movie_stats_custom", data: {target: "get_user_movie_stats_custom"}});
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

    html += '<div class="form_hidden" id="get_user_show_stats_custom">';

        html += '<div class="form_block form_block-plural">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_title" title="Title on top of this section.">Shows title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_title" name="get_user_show_stats_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subtitle" title="Subtitle underneath title on top of this section.">Shows subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_subtitle" name="get_user_show_stats_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subsubtitle" title="Sub-subtitle underneath subtitle on top of this section.">Shows sub-subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_subsubtitle" name="get_user_show_stats_subsubtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block form_block-singular">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subtitle_one" title="Subtitle underneath title on top of this section.">Shows subtitle for one show:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_subtitle_one" name="get_user_show_stats_subtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subsubtitle_one" title="Sub-subtitle underneath subtitle on top of this section.">Shows sub-subtitle for one show:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_subsubtitle_one" name="get_user_show_stats_subsubtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block form_block-none">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subtitle_none" title="Subtitle underneath title on top of this section.">Shows subtitle for no shows:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_subtitle_none" name="get_user_show_stats_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subsubtitle_none" title="Sub-subtitle underneath subtitle on top of this section.">Shows sub-subtitle for no shows:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_subsubtitle_none" name="get_user_show_stats_subsubtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_top_show" title="Custom title of the list of top show (singular).">Title of top show list:<br>';
            html += '<input type="text" class="form-control" id="get_user_show_stats_top_show" value="' + escapeHtml(get_user_show_stats_top_show) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_top_show_plural" title="Custom title of the list of top shows (plural).">Title of top shows list:<br>';
            html += '<input type="text" class="form-control" id="get_user_show_stats_top_show_plural" value="' + escapeHtml(get_user_show_stats_top_show_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_most_played_title" title="Title on top of this section showing the top played episode.">Shows title for top episode:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_most_played_title" name="get_user_show_stats_most_played_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_most_played_subtitle" title="Subtitle underneath the title of this section.">Shows subtitle for top episode:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_most_played_subtitle" name="get_user_show_stats_most_played_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_buddy_title" title="Title on top of this section showing the top show and the buddy who watches it as well.">Shows title buddy section:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_buddy_title" name="get_user_show_stats_buddy_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_buddy_subtitle" title="Subtitle underneath the title of this section.">Shows subtitle buddy section:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_buddy_subtitle" name="get_user_show_stats_buddy_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block form_block-none">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_buddy_title_none" title="Title on top of this section showing the top show and the buddy who watches it as well, only, no buddy could be found.">Shows title buddy section (none):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_buddy_title_none" name="get_user_show_stats_buddy_title_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_buddy_subtitle_none" title="Subtitle underneath the title of this section.">Shows subtitle buddy section (none):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_buddy_subtitle_none" name="get_user_show_stats_buddy_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_spent_title" title="Title of the time spent on shows section.">Show spent title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_spent_title" name="get_user_show_stats_spent_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_title" title="Title for the birth decade prediction section (normal case).">Show birth decade title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_birth_decade_title" name="get_user_show_stats_birth_decade_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_subtitle" title="Subtitle for the birth decade prediction section (normal case).">Show birth decade subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_birth_decade_subtitle" name="get_user_show_stats_birth_decade_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_title_recent" title="Title for birth decade when peak year is very recent (time traveler case).">Show birth decade title (recent):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_birth_decade_title_recent" name="get_user_show_stats_birth_decade_title_recent" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_subtitle_recent" title="Subtitle for birth decade when peak year is very recent.">Show birth decade subtitle (recent):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_birth_decade_subtitle_recent" name="get_user_show_stats_birth_decade_subtitle_recent" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_title_ancient" title="Title for birth decade when calculated age is very old.">Show birth decade title (ancient):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_birth_decade_title_ancient" name="get_user_show_stats_birth_decade_title_ancient" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_subtitle_ancient" title="Subtitle for birth decade when calculated age is very old.">Show birth decade subtitle (ancient):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_birth_decade_subtitle_ancient" name="get_user_show_stats_birth_decade_subtitle_ancient" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_title_error" title="Title for birth decade when not enough data is available.">Show birth decade title (error):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_birth_decade_title_error" name="get_user_show_stats_birth_decade_title_error" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_subtitle_error" title="Subtitle for birth decade when not enough data is available.">Show birth decade subtitle (error):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_show_stats_birth_decade_subtitle_error" name="get_user_show_stats_birth_decade_subtitle_error" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_chart_title" title="Title for the birth decade chart.">Show birth decade chart title:<br>';
            html += '<input type="text" class="form-control" id="get_user_show_stats_birth_decade_chart_title" value="' + escapeHtml(get_user_show_stats_birth_decade_chart_title) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_chart_legend" title="Legend for the birth decade chart.">Show birth decade chart legend:<br>';
            html += '<input type="text" class="form-control" id="get_user_show_stats_birth_decade_chart_legend" value="' + escapeHtml(get_user_show_stats_birth_decade_chart_legend) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

        html += '</div>';


    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Custom text", icon: "tweak.svg", id: "get_user_show_stats_custom_button", action: "toggle_hidden_form", type: "button", controls: "get_user_show_stats_custom", data: {target: "get_user_show_stats_custom"}});
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Music">';
    html += '</div>';

    html += '<div class="form_hidden" id="get_user_music_stats_custom">';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_title" title="Title on top of this section.">Music title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_title" name="get_user_music_stats_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subtitle" title="Subtitle underneath title on top of this section.">Music subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_subtitle" name="get_user_music_stats_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subsubtitle" title="Sub-subtitle underneath subtitle on top of this section.">Music sub-subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_subsubtitle" name="get_user_music_stats_subsubtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block form_block-singular">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subtitle_one" title="Subtitle underneath title on top of this section.">Music subtitle for one track:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_subtitle_one" name="get_user_music_stats_subtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subsubtitle_one" title="Sub-subtitle underneath subtitle on top of this section.">Music sub-subtitle for one track:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_subsubtitle_one" name="get_user_music_stats_subsubtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block form_block-none">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subtitle_none" title="Subtitle underneath title on top of this section.">Music subtitle for no tracks:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_subtitle_none" name="get_user_music_stats_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subsubtitle_none" title="Sub-subtitle underneath subtitle on top of this section.">Music sub-subtitle for no tracks:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_subsubtitle_none" name="get_user_music_stats_subsubtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block form_block-singular">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_top_track" title="Custom title of the list of top track (singular).">Title of top track list:<br>';
            html += '<input type="text" class="form-control" id="get_user_music_stats_top_track" value="' + escapeHtml(get_user_music_stats_top_track) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block form_block-plural">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_top_track_plural" title="Custom title of the list of top tracks (plural).">Title of top tracks list:<br>';
            html += '<input type="text" class="form-control" id="get_user_music_stats_top_track_plural" value="' + escapeHtml(get_user_music_stats_top_track_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_top_album_plural" title="Custom title of the list of top albums (plural).">Title of top albums list:<br>';
            html += '<input type="text" class="form-control" id="get_user_music_stats_top_album_plural" value="' + escapeHtml(get_user_music_stats_top_album_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_top_artist_plural" title="Custom title of the list of top artists (plural).">Title of top artists list:<br>';
            html += '<input type="text" class="form-control" id="get_user_music_stats_top_artist_plural" value="' + escapeHtml(get_user_music_stats_top_artist_plural) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_oldest_album_title" title="Title on top of this section.">Music title for oldest album:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_oldest_album_title" name="get_user_music_stats_oldest_album_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_oldest_album_subtitle" title="Subtitle underneath title of this section.">Music subtitle for oldest album:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_oldest_album_subtitle" name="get_user_music_stats_oldest_album_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_spent_title" title="Title on top of this section showing time spent listening to music.">Music spent title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_spent_title" name="get_user_music_stats_spent_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_spent_subtitle" title="Subtitle underneath title of this section.">Music spent subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_user_music_stats_spent_subtitle" name="get_user_music_stats_spent_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Custom text", icon: "tweak.svg", id: "get_user_music_stats_custom_button", action: "toggle_hidden_form", type: "button", controls: "get_user_music_stats_custom", data: {target: "get_user_music_stats_custom"}});
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Habits">';
    html += '</div>';

    activityCards.forEach(function(card) {
        html += '<div class="form-group">';
        html += '<label for="' + card.key + '" title="Shows this card in the habits section.">' + escapeHtml(card.label) + ':<br>';
        html += '<input type="checkbox" class="form-control" id="' + card.key + '" ' + (activity_settings[card.key] ? 'checked ' : '') + '/></label>';
        html += '</div>';
    });

    html += '<div class="form_hidden" id="get_user_activity_stats_custom">';
        html += '<div class="form_block">';
        activityTextFields.forEach(function(field) {
            var id = 'activity_text_' + field.key;
            var hint = field.placeholders ? ' Placeholders: ' + field.placeholders + '.' : '';
            html += '<div class="form-group">';
            html += '<label for="' + id + '" title="Text of the habits section.' + escapeHtml(hint) + ' Empty means the default.">' + escapeHtml(field.label) + ':<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="' + id + '" autocomplete="off">' + escapeHtml(activity_settings[field.key] || '') + '</textarea></label>';
            html += '</div>';
        });
        html += '</div>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Custom text", icon: "tweak.svg", id: "get_user_activity_stats_custom_button", action: "toggle_hidden_form", data: {target: "get_user_activity_stats_custom"}});
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Seerr requests">';
    html += '</div>';

    seerrCards.forEach(function(card) {
        html += '<div class="form-group">';
        html += '<label for="' + card.key + '" title="Shows this card in the requests section. The section needs the Seerr connection (Seerr page) and only shows for people who made requests.">' + escapeHtml(card.label) + ':<br>';
        html += '<input type="checkbox" class="form-control" id="' + card.key + '" ' + (seerr_settings[card.key] ? 'checked ' : '') + '/></label>';
        html += '</div>';
    });

    html += '<div class="form_hidden" id="seerr_stats_custom">';
        html += '<div class="form_block">';
        seerrTextFields.forEach(function(field) {
            var id = 'seerr_text_' + field.key;
            var hint = field.placeholders ? ' Placeholders: ' + field.placeholders + '.' : '';
            html += '<div class="form-group">';
            html += '<label for="' + id + '" title="' + escapeHtml('Text of the requests section.' + hint + ' Empty means the default.') + '">' + escapeHtml(field.label) + ':<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="' + id + '" autocomplete="off">' + escapeHtml(seerr_settings[field.key] || '') + '</textarea></label>';
            html += '</div>';
        });
        html += '</div>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Custom text", icon: "tweak.svg", id: "seerr_stats_custom_button", action: "toggle_hidden_form", data: {target: "seerr_stats_custom"}});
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

    html += '<div class="form_hidden" id="get_year_stats_custom">';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_year_stats_title" title="Title on top of this section.">Server-wide title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_year_stats_title" name="get_year_stats_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_subtitle" title="Subtitle underneath title on top of this section.">Server-wide subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_year_stats_subtitle" name="get_year_stats_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_subsubtitle" title="Sub-subtitle underneath subtitle on top of this section.">Server-wide sub-subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_year_stats_subsubtitle" name="get_year_stats_subsubtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_movies_title" title="Custom title of the list of top movies.">Title of top movies list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_movies_title" value="' + escapeHtml(get_year_stats_movies_title) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_shows_title" title="Custom title of the list of top shows.">Title of top shows list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_shows_title" value="' + escapeHtml(get_year_stats_shows_title) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_music_title" title="Custom title of the list of top artists.">Title of top artists list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_music_title" value="' + escapeHtml(get_year_stats_music_title) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_leaderboard_title" title="Custom title of the list of top users.">Title of top users list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_leaderboard_title" value="' + escapeHtml(get_year_stats_leaderboard_title) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_year_stats_movies_duration_title" title="Title on top of this section showing duration spent on movies.">Server-wide movie duration:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_year_stats_movies_duration_title" name="get_year_stats_movies_duration_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_shows_duration_title" title="Title on top of this section showing duration spent on shows.">Server-wide show duration:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_year_stats_shows_duration_title" name="get_year_stats_shows_duration_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_music_duration_title" title="Title on top of this section showing duration spent on music.">Server-wide music duration:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_year_stats_music_duration_title" name="get_year_stats_music_duration_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_duration_sum_title" title="Title on top of this section showing duration spent on all categories.">Server-wide content duration:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" id="get_year_stats_duration_sum_title" name="get_year_stats_duration_sum_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Custom text", icon: "tweak.svg", id: "get_year_stats_custom_button", action: "toggle_hidden_form", type: "button", controls: "get_year_stats_custom", data: {target: "get_year_stats_custom"}});
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Outro">';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_outro_title" title="Title that is shown at the bottom, when the statistics are done.">Outro title for statistics page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control textarea-tall" id="stats_outro_title" name="stats_outro_title" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_outro_subtitle" title="Subtitle that is shown at the bottom, when the statistics are done.">Outro subtitle for statistics page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control textarea-tall" id="stats_outro_subtitle" name="stats_outro_subtitle" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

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

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_sort_plays" title="Text alternative for \'Sort by plays\' button.">\'Sort by plays\' alternative:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_sort_plays" value="' + escapeHtml(wrapperr_sort_plays) + '" autocomplete="off" placeholder="" required /></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_sort_duration" title="Text alternative for \'Sort by duration\' button.">\'Sort by duration\' alternative:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_sort_duration" value="' + escapeHtml(wrapperr_sort_duration) + '" autocomplete="off" placeholder="" required /></label>';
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
    document.getElementById("stats_outro_title").value = stats_outro_title;
    document.getElementById("stats_outro_subtitle").value = stats_outro_subtitle;
    document.getElementById("stats_top_list_length").value = stats_top_list_length;
    document.getElementById("poster_cache_max_age_days").value = poster_cache_max_age_days;

    document.getElementById("get_user_movie_stats_title").value = get_user_movie_stats_title;
    document.getElementById("get_user_movie_stats_subtitle").value = get_user_movie_stats_subtitle;
    document.getElementById("get_user_movie_stats_subsubtitle").value = get_user_movie_stats_subsubtitle;
    document.getElementById("get_user_movie_stats_subtitle_one").value = get_user_movie_stats_subtitle_one;
    document.getElementById("get_user_movie_stats_subsubtitle_one").value = get_user_movie_stats_subsubtitle_one;
    document.getElementById("get_user_movie_stats_subtitle_none").value = get_user_movie_stats_subtitle_none;
    document.getElementById("get_user_movie_stats_subsubtitle_none").value = get_user_movie_stats_subsubtitle_none;
    document.getElementById("get_user_movie_stats_movie_completion_title").value = get_user_movie_stats_movie_completion_title;
    document.getElementById("get_user_movie_stats_movie_completion_title_plural").value = get_user_movie_stats_movie_completion_title_plural;
    document.getElementById("get_user_movie_stats_movie_completion_subtitle").value = get_user_movie_stats_movie_completion_subtitle;
    document.getElementById("get_user_movie_stats_pause_title").value = get_user_movie_stats_pause_title;
    document.getElementById("get_user_movie_stats_pause_subtitle").value = get_user_movie_stats_pause_subtitle;
    document.getElementById("get_user_movie_stats_pause_title_one").value = get_user_movie_stats_pause_title_one;
    document.getElementById("get_user_movie_stats_pause_subtitle_one").value = get_user_movie_stats_pause_subtitle_one;
    document.getElementById("get_user_movie_stats_pause_title_none").value = get_user_movie_stats_pause_title_none;
    document.getElementById("get_user_movie_stats_pause_subtitle_none").value = get_user_movie_stats_pause_subtitle_none;
    document.getElementById("get_user_movie_stats_oldest_title").value = get_user_movie_stats_oldest_title;
    document.getElementById("get_user_movie_stats_oldest_subtitle").value = get_user_movie_stats_oldest_subtitle;
    document.getElementById("get_user_movie_stats_oldest_subtitle_pre_1950").value = get_user_movie_stats_oldest_subtitle_pre_1950;
    document.getElementById("get_user_movie_stats_oldest_subtitle_pre_1975").value = get_user_movie_stats_oldest_subtitle_pre_1975;
    document.getElementById("get_user_movie_stats_oldest_subtitle_pre_2000").value = get_user_movie_stats_oldest_subtitle_pre_2000;
    document.getElementById("get_user_movie_stats_spent_title").value = get_user_movie_stats_spent_title;
    document.getElementById("get_user_movie_stats_birth_decade_title").value = get_user_movie_stats_birth_decade_title;
    document.getElementById("get_user_movie_stats_birth_decade_subtitle").value = get_user_movie_stats_birth_decade_subtitle;
    document.getElementById("get_user_movie_stats_birth_decade_title_recent").value = get_user_movie_stats_birth_decade_title_recent;
    document.getElementById("get_user_movie_stats_birth_decade_subtitle_recent").value = get_user_movie_stats_birth_decade_subtitle_recent;
    document.getElementById("get_user_movie_stats_birth_decade_title_ancient").value = get_user_movie_stats_birth_decade_title_ancient;
    document.getElementById("get_user_movie_stats_birth_decade_subtitle_ancient").value = get_user_movie_stats_birth_decade_subtitle_ancient;
    document.getElementById("get_user_movie_stats_birth_decade_title_error").value = get_user_movie_stats_birth_decade_title_error;
    document.getElementById("get_user_movie_stats_birth_decade_subtitle_error").value = get_user_movie_stats_birth_decade_subtitle_error;

    document.getElementById("get_user_show_stats_title").value = get_user_show_stats_title;
    document.getElementById("get_user_show_stats_subtitle").value = get_user_show_stats_subtitle;
    document.getElementById("get_user_show_stats_subsubtitle").value = get_user_show_stats_subsubtitle;
    document.getElementById("get_user_show_stats_subtitle_one").value = get_user_show_stats_subtitle_one;
    document.getElementById("get_user_show_stats_subsubtitle_one").value = get_user_show_stats_subsubtitle_one;
    document.getElementById("get_user_show_stats_subtitle_none").value = get_user_show_stats_subtitle_none;
    document.getElementById("get_user_show_stats_subsubtitle_none").value = get_user_show_stats_subsubtitle_none;
    document.getElementById("get_user_show_stats_most_played_title").value = get_user_show_stats_most_played_title;
    document.getElementById("get_user_show_stats_most_played_subtitle").value = get_user_show_stats_most_played_subtitle;
    document.getElementById("get_user_show_stats_buddy_title").value = get_user_show_stats_buddy_title;
    document.getElementById("get_user_show_stats_buddy_subtitle").value = get_user_show_stats_buddy_subtitle;
    document.getElementById("get_user_show_stats_buddy_title_none").value = get_user_show_stats_buddy_title_none;
    document.getElementById("get_user_show_stats_buddy_subtitle_none").value = get_user_show_stats_buddy_subtitle_none;
    document.getElementById("get_user_show_stats_spent_title").value = get_user_show_stats_spent_title;
    document.getElementById("get_user_show_stats_birth_decade_title").value = get_user_show_stats_birth_decade_title;
    document.getElementById("get_user_show_stats_birth_decade_subtitle").value = get_user_show_stats_birth_decade_subtitle;
    document.getElementById("get_user_show_stats_birth_decade_title_recent").value = get_user_show_stats_birth_decade_title_recent;
    document.getElementById("get_user_show_stats_birth_decade_subtitle_recent").value = get_user_show_stats_birth_decade_subtitle_recent;
    document.getElementById("get_user_show_stats_birth_decade_title_ancient").value = get_user_show_stats_birth_decade_title_ancient;
    document.getElementById("get_user_show_stats_birth_decade_subtitle_ancient").value = get_user_show_stats_birth_decade_subtitle_ancient;
    document.getElementById("get_user_show_stats_birth_decade_title_error").value = get_user_show_stats_birth_decade_title_error;
    document.getElementById("get_user_show_stats_birth_decade_subtitle_error").value = get_user_show_stats_birth_decade_subtitle_error;

    document.getElementById("get_user_music_stats_title").value = get_user_music_stats_title;
    document.getElementById("get_user_music_stats_subtitle").value = get_user_music_stats_subtitle;
    document.getElementById("get_user_music_stats_subsubtitle").value = get_user_music_stats_subsubtitle;
    document.getElementById("get_user_music_stats_subtitle_one").value = get_user_music_stats_subtitle_one;
    document.getElementById("get_user_music_stats_subsubtitle_one").value = get_user_music_stats_subsubtitle_one;
    document.getElementById("get_user_music_stats_subtitle_none").value = get_user_music_stats_subtitle_none;
    document.getElementById("get_user_music_stats_subsubtitle_none").value = get_user_music_stats_subsubtitle_none;
    document.getElementById("get_user_music_stats_spent_title").value = get_user_music_stats_spent_title;
    document.getElementById("get_user_music_stats_spent_subtitle").value = get_user_music_stats_spent_subtitle;
    document.getElementById("get_user_music_stats_oldest_album_title").value = get_user_music_stats_oldest_album_title;
    document.getElementById("get_user_music_stats_oldest_album_subtitle").value = get_user_music_stats_oldest_album_subtitle;

    document.getElementById("get_year_stats_title").value = get_year_stats_title;
    document.getElementById("get_year_stats_subtitle").value = get_year_stats_subtitle;
    document.getElementById("get_year_stats_subsubtitle").value = get_year_stats_subsubtitle;
    document.getElementById("get_year_stats_movies_duration_title").value = get_year_stats_movies_duration_title;
    document.getElementById("get_year_stats_shows_duration_title").value = get_year_stats_shows_duration_title;
    document.getElementById("get_year_stats_music_duration_title").value = get_year_stats_music_duration_title;
    document.getElementById("get_year_stats_duration_sum_title").value = get_year_stats_duration_sum_title;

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
    stats_outro_title = document.getElementById('stats_outro_title').value;
    stats_outro_subtitle = document.getElementById('stats_outro_subtitle').value;
    stats_order_by_plays = document.getElementById('stats_order_by_plays').checked;
    stats_order_by_duration = document.getElementById('stats_order_by_duration').checked;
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
    get_user_movie_stats_title = document.getElementById('get_user_movie_stats_title').value;
    get_user_movie_stats_subtitle = document.getElementById('get_user_movie_stats_subtitle').value;
    get_user_movie_stats_subsubtitle = document.getElementById('get_user_movie_stats_subsubtitle').value;
    get_user_movie_stats_subtitle_one = document.getElementById('get_user_movie_stats_subtitle_one').value;
    get_user_movie_stats_subsubtitle_one = document.getElementById('get_user_movie_stats_subsubtitle_one').value;
    get_user_movie_stats_subtitle_none = document.getElementById('get_user_movie_stats_subtitle_none').value;
    get_user_movie_stats_subsubtitle_none = document.getElementById('get_user_movie_stats_subsubtitle_none').value;
    get_user_movie_stats_top_movie = document.getElementById('get_user_movie_stats_top_movie').value;
    get_user_movie_stats_top_movie_plural = document.getElementById('get_user_movie_stats_top_movie_plural').value;
    get_user_movie_stats_movie_completion_title = document.getElementById('get_user_movie_stats_movie_completion_title').value;
    get_user_movie_stats_movie_completion_title_plural = document.getElementById('get_user_movie_stats_movie_completion_title_plural').value;
    get_user_movie_stats_movie_completion_subtitle = document.getElementById('get_user_movie_stats_movie_completion_subtitle').value;
    get_user_movie_stats_pause_title = document.getElementById('get_user_movie_stats_pause_title').value;
    get_user_movie_stats_pause_subtitle = document.getElementById('get_user_movie_stats_pause_subtitle').value;
    get_user_movie_stats_pause_title_one = document.getElementById('get_user_movie_stats_pause_title_one').value;
    get_user_movie_stats_pause_subtitle_one = document.getElementById('get_user_movie_stats_pause_subtitle_one').value;
    get_user_movie_stats_pause_title_none = document.getElementById('get_user_movie_stats_pause_title_none').value;
    get_user_movie_stats_pause_subtitle_none = document.getElementById('get_user_movie_stats_pause_subtitle_none').value;
    get_user_movie_stats_oldest_title = document.getElementById('get_user_movie_stats_oldest_title').value;
    get_user_movie_stats_oldest_subtitle = document.getElementById('get_user_movie_stats_oldest_subtitle').value;
    get_user_movie_stats_oldest_subtitle_pre_1950 = document.getElementById('get_user_movie_stats_oldest_subtitle_pre_1950').value;
    get_user_movie_stats_oldest_subtitle_pre_1975 = document.getElementById('get_user_movie_stats_oldest_subtitle_pre_1975').value;
    get_user_movie_stats_oldest_subtitle_pre_2000 = document.getElementById('get_user_movie_stats_oldest_subtitle_pre_2000').value;
    get_user_movie_stats_spent_title = document.getElementById('get_user_movie_stats_spent_title').value;
    get_user_movie_stats_birth_decade = document.getElementById('get_user_movie_stats_birth_decade').checked;
    get_user_movie_stats_birth_decade_title = document.getElementById('get_user_movie_stats_birth_decade_title').value;
    get_user_movie_stats_birth_decade_subtitle = document.getElementById('get_user_movie_stats_birth_decade_subtitle').value;
    get_user_movie_stats_birth_decade_title_recent = document.getElementById('get_user_movie_stats_birth_decade_title_recent').value;
    get_user_movie_stats_birth_decade_subtitle_recent = document.getElementById('get_user_movie_stats_birth_decade_subtitle_recent').value;
    get_user_movie_stats_birth_decade_title_ancient = document.getElementById('get_user_movie_stats_birth_decade_title_ancient').value;
    get_user_movie_stats_birth_decade_subtitle_ancient = document.getElementById('get_user_movie_stats_birth_decade_subtitle_ancient').value;
    get_user_movie_stats_birth_decade_title_error = document.getElementById('get_user_movie_stats_birth_decade_title_error').value;
    get_user_movie_stats_birth_decade_subtitle_error = document.getElementById('get_user_movie_stats_birth_decade_subtitle_error').value;
    get_user_movie_stats_birth_decade_chart_title = document.getElementById('get_user_movie_stats_birth_decade_chart_title').value;
    get_user_movie_stats_birth_decade_chart_legend = document.getElementById('get_user_movie_stats_birth_decade_chart_legend').value;

    get_user_show_stats = deckEnabled('shows');
    get_user_show_stats_buddy = document.getElementById('get_user_show_stats_buddy').checked;
    get_user_show_stats_birth_decade = document.getElementById('get_user_show_stats_birth_decade').checked;
    get_user_show_stats_title = document.getElementById('get_user_show_stats_title').value;
    get_user_show_stats_subtitle = document.getElementById('get_user_show_stats_subtitle').value;
    get_user_show_stats_subsubtitle = document.getElementById('get_user_show_stats_subsubtitle').value;
    get_user_show_stats_subtitle_one = document.getElementById('get_user_show_stats_subtitle_one').value;
    get_user_show_stats_subsubtitle_one = document.getElementById('get_user_show_stats_subsubtitle_one').value;
    get_user_show_stats_subtitle_none = document.getElementById('get_user_show_stats_subtitle_none').value;
    get_user_show_stats_subsubtitle_none = document.getElementById('get_user_show_stats_subsubtitle_none').value;
    get_user_show_stats_top_show = document.getElementById('get_user_show_stats_top_show').value;
    get_user_show_stats_top_show_plural = document.getElementById('get_user_show_stats_top_show_plural').value;
    get_user_show_stats_most_played_title = document.getElementById('get_user_show_stats_most_played_title').value;
    get_user_show_stats_most_played_subtitle = document.getElementById('get_user_show_stats_most_played_subtitle').value;
    get_user_show_stats_buddy_title = document.getElementById('get_user_show_stats_buddy_title').value;
    get_user_show_stats_buddy_subtitle = document.getElementById('get_user_show_stats_buddy_subtitle').value;
    get_user_show_stats_buddy_title_none = document.getElementById('get_user_show_stats_buddy_title_none').value;
    get_user_show_stats_buddy_subtitle_none = document.getElementById('get_user_show_stats_buddy_subtitle_none').value;
    get_user_show_stats_spent_title = document.getElementById('get_user_show_stats_spent_title').value;
    get_user_show_stats_birth_decade_title = document.getElementById('get_user_show_stats_birth_decade_title').value;
    get_user_show_stats_birth_decade_subtitle = document.getElementById('get_user_show_stats_birth_decade_subtitle').value;
    get_user_show_stats_birth_decade_title_recent = document.getElementById('get_user_show_stats_birth_decade_title_recent').value;
    get_user_show_stats_birth_decade_subtitle_recent = document.getElementById('get_user_show_stats_birth_decade_subtitle_recent').value;
    get_user_show_stats_birth_decade_title_ancient = document.getElementById('get_user_show_stats_birth_decade_title_ancient').value;
    get_user_show_stats_birth_decade_subtitle_ancient = document.getElementById('get_user_show_stats_birth_decade_subtitle_ancient').value;
    get_user_show_stats_birth_decade_title_error = document.getElementById('get_user_show_stats_birth_decade_title_error').value;
    get_user_show_stats_birth_decade_subtitle_error = document.getElementById('get_user_show_stats_birth_decade_subtitle_error').value;
    get_user_show_stats_birth_decade_chart_title = document.getElementById('get_user_show_stats_birth_decade_chart_title').value;
    get_user_show_stats_birth_decade_chart_legend = document.getElementById('get_user_show_stats_birth_decade_chart_legend').value;

    get_user_activity_stats = deckEnabled('habits');
    get_user_music_stats = deckEnabled('music');
    get_user_music_stats_title = document.getElementById('get_user_music_stats_title').value;
    get_user_music_stats_subtitle = document.getElementById('get_user_music_stats_subtitle').value;
    get_user_music_stats_subsubtitle = document.getElementById('get_user_music_stats_subsubtitle').value;
    get_user_music_stats_subtitle_one = document.getElementById('get_user_music_stats_subtitle_one').value;
    get_user_music_stats_subsubtitle_one = document.getElementById('get_user_music_stats_subsubtitle_one').value;
    get_user_music_stats_subtitle_none = document.getElementById('get_user_music_stats_subtitle_none').value;
    get_user_music_stats_subsubtitle_none = document.getElementById('get_user_music_stats_subsubtitle_none').value;
    get_user_music_stats_top_track = document.getElementById('get_user_music_stats_top_track').value;
    get_user_music_stats_top_track_plural = document.getElementById('get_user_music_stats_top_track_plural').value;
    get_user_music_stats_top_album_plural = document.getElementById('get_user_music_stats_top_album_plural').value;
    get_user_music_stats_top_artist_plural = document.getElementById('get_user_music_stats_top_artist_plural').value;
    get_user_music_stats_spent_title = document.getElementById('get_user_music_stats_spent_title').value;
    get_user_music_stats_spent_subtitle = document.getElementById('get_user_music_stats_spent_subtitle').value;
    get_user_music_stats_oldest_album_title = document.getElementById('get_user_music_stats_oldest_album_title').value;
    get_user_music_stats_oldest_album_subtitle = document.getElementById('get_user_music_stats_oldest_album_subtitle').value;

    get_year_stats_title = document.getElementById('get_year_stats_title').value;
    get_year_stats_subtitle = document.getElementById('get_year_stats_subtitle').value;
    get_year_stats_subsubtitle = document.getElementById('get_year_stats_subsubtitle').value;
    get_year_stats_movies = document.getElementById('get_year_stats_movies').checked;
    get_year_stats_movies_title = document.getElementById('get_year_stats_movies_title').value;
    get_year_stats_movies_duration_title = document.getElementById('get_year_stats_movies_duration_title').value;
    get_year_stats_shows = document.getElementById('get_year_stats_shows').checked;
    get_year_stats_shows_title = document.getElementById('get_year_stats_shows_title').value;
    get_year_stats_shows_duration_title = document.getElementById('get_year_stats_shows_duration_title').value;
    get_year_stats_music = document.getElementById('get_year_stats_music').checked;
    get_year_stats_music_title = document.getElementById('get_year_stats_music_title').value;
    get_year_stats_music_duration_title = document.getElementById('get_year_stats_music_duration_title').value;
    get_year_stats_leaderboard = document.getElementById('get_year_stats_leaderboard').checked;
    get_year_stats_leaderboard_numbers = document.getElementById('get_year_stats_leaderboard_numbers').checked;
    get_year_stats_leaderboard_title = document.getElementById('get_year_stats_leaderboard_title').value;
    get_year_stats_duration_sum_title = document.getElementById('get_year_stats_duration_sum_title').value;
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
    wrapperr_sort_plays = document.getElementById("wrapperr_sort_plays").value;
    wrapperr_sort_duration = document.getElementById("wrapperr_sort_duration").value;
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
            "stats_outro_title" : stats_outro_title,
            "stats_outro_subtitle" : stats_outro_subtitle,
            "stats_order_by_plays" : stats_order_by_plays,
            "stats_order_by_duration" : stats_order_by_duration,
            "stats_top_list_length" : stats_top_list_length,
            "enable_posters" : enable_posters,
            "poster_cache_max_age_days" : poster_cache_max_age_days,
            "obfuscate_other_users": obfuscate_other_users,
            "get_user_movie_stats" : get_user_movie_stats,
            "get_user_movie_stats_title" : get_user_movie_stats_title,
            "get_user_movie_stats_subtitle" : get_user_movie_stats_subtitle,
            "get_user_movie_stats_subsubtitle" : get_user_movie_stats_subsubtitle,
            "get_user_movie_stats_subtitle_one" : get_user_movie_stats_subtitle_one,
            "get_user_movie_stats_subsubtitle_one" : get_user_movie_stats_subsubtitle_one,
            "get_user_movie_stats_subtitle_none" : get_user_movie_stats_subtitle_none,
            "get_user_movie_stats_subsubtitle_none" : get_user_movie_stats_subsubtitle_none,
            "get_user_movie_stats_top_movie" : get_user_movie_stats_top_movie,
            "get_user_movie_stats_top_movie_plural" : get_user_movie_stats_top_movie_plural,
            "get_user_movie_stats_movie_completion_title" : get_user_movie_stats_movie_completion_title,
            "get_user_movie_stats_movie_completion_title_plural" : get_user_movie_stats_movie_completion_title_plural,
            "get_user_movie_stats_movie_completion_subtitle" : get_user_movie_stats_movie_completion_subtitle,
            "get_user_movie_stats_pause_title" : get_user_movie_stats_pause_title,
            "get_user_movie_stats_pause_subtitle" : get_user_movie_stats_pause_subtitle,
            "get_user_movie_stats_pause_title_one" : get_user_movie_stats_pause_title_one,
            "get_user_movie_stats_pause_subtitle_one" : get_user_movie_stats_pause_subtitle_one,
            "get_user_movie_stats_pause_title_none" : get_user_movie_stats_pause_title_none,
            "get_user_movie_stats_pause_subtitle_none" : get_user_movie_stats_pause_subtitle_none,
            "get_user_movie_stats_oldest_title" : get_user_movie_stats_oldest_title,
            "get_user_movie_stats_oldest_subtitle" : get_user_movie_stats_oldest_subtitle,
            "get_user_movie_stats_oldest_subtitle_pre_1950" : get_user_movie_stats_oldest_subtitle_pre_1950,
            "get_user_movie_stats_oldest_subtitle_pre_1975" : get_user_movie_stats_oldest_subtitle_pre_1975,
            "get_user_movie_stats_oldest_subtitle_pre_2000" : get_user_movie_stats_oldest_subtitle_pre_2000,
            "get_user_movie_stats_spent_title" : get_user_movie_stats_spent_title,
            "get_user_movie_stats_birth_decade" : get_user_movie_stats_birth_decade,
            "get_user_movie_stats_birth_decade_title" : get_user_movie_stats_birth_decade_title,
            "get_user_movie_stats_birth_decade_subtitle" : get_user_movie_stats_birth_decade_subtitle,
            "get_user_movie_stats_birth_decade_title_recent" : get_user_movie_stats_birth_decade_title_recent,
            "get_user_movie_stats_birth_decade_subtitle_recent" : get_user_movie_stats_birth_decade_subtitle_recent,
            "get_user_movie_stats_birth_decade_title_ancient" : get_user_movie_stats_birth_decade_title_ancient,
            "get_user_movie_stats_birth_decade_subtitle_ancient" : get_user_movie_stats_birth_decade_subtitle_ancient,
            "get_user_movie_stats_birth_decade_title_error" : get_user_movie_stats_birth_decade_title_error,
            "get_user_movie_stats_birth_decade_subtitle_error" : get_user_movie_stats_birth_decade_subtitle_error,
            "get_user_movie_stats_birth_decade_chart_title" : get_user_movie_stats_birth_decade_chart_title,
            "get_user_movie_stats_birth_decade_chart_legend" : get_user_movie_stats_birth_decade_chart_legend,
            "get_user_show_stats" : get_user_show_stats,
            "get_user_show_stats_buddy" : get_user_show_stats_buddy,
            "get_user_show_stats_birth_decade" : get_user_show_stats_birth_decade,
            "get_user_show_stats_title" : get_user_show_stats_title,
            "get_user_show_stats_subtitle" : get_user_show_stats_subtitle,
            "get_user_show_stats_subsubtitle" : get_user_show_stats_subsubtitle,
            "get_user_show_stats_subtitle_one" : get_user_show_stats_subtitle_one,
            "get_user_show_stats_subsubtitle_one" : get_user_show_stats_subsubtitle_one,
            "get_user_show_stats_subtitle_none" : get_user_show_stats_subtitle_none,
            "get_user_show_stats_subsubtitle_none" : get_user_show_stats_subsubtitle_none,
            "get_user_show_stats_top_show" : get_user_show_stats_top_show,
            "get_user_show_stats_top_show_plural" : get_user_show_stats_top_show_plural,
            "get_user_show_stats_spent_title" : get_user_show_stats_spent_title,
            "get_user_show_stats_most_played_title" : get_user_show_stats_most_played_title,
            "get_user_show_stats_most_played_subtitle" : get_user_show_stats_most_played_subtitle,
            "get_user_show_stats_buddy_title" : get_user_show_stats_buddy_title,
            "get_user_show_stats_buddy_subtitle" : get_user_show_stats_buddy_subtitle,
            "get_user_show_stats_buddy_title_none" : get_user_show_stats_buddy_title_none,
            "get_user_show_stats_buddy_subtitle_none" : get_user_show_stats_buddy_subtitle_none,
            "get_user_show_stats_birth_decade_title" : get_user_show_stats_birth_decade_title,
            "get_user_show_stats_birth_decade_subtitle" : get_user_show_stats_birth_decade_subtitle,
            "get_user_show_stats_birth_decade_title_recent" : get_user_show_stats_birth_decade_title_recent,
            "get_user_show_stats_birth_decade_subtitle_recent" : get_user_show_stats_birth_decade_subtitle_recent,
            "get_user_show_stats_birth_decade_title_ancient" : get_user_show_stats_birth_decade_title_ancient,
            "get_user_show_stats_birth_decade_subtitle_ancient" : get_user_show_stats_birth_decade_subtitle_ancient,
            "get_user_show_stats_birth_decade_title_error" : get_user_show_stats_birth_decade_title_error,
            "get_user_show_stats_birth_decade_subtitle_error" : get_user_show_stats_birth_decade_subtitle_error,
            "get_user_show_stats_birth_decade_chart_title" : get_user_show_stats_birth_decade_chart_title,
            "get_user_show_stats_birth_decade_chart_legend" : get_user_show_stats_birth_decade_chart_legend,
            "get_user_music_stats" : get_user_music_stats,
            "get_user_music_stats_title" : get_user_music_stats_title,
            "get_user_music_stats_subtitle" : get_user_music_stats_subtitle,
            "get_user_music_stats_subsubtitle" : get_user_music_stats_subsubtitle,
            "get_user_music_stats_subtitle_one" : get_user_music_stats_subtitle_one,
            "get_user_music_stats_subsubtitle_one" : get_user_music_stats_subsubtitle_one,
            "get_user_music_stats_subtitle_none" : get_user_music_stats_subtitle_none,
            "get_user_music_stats_subsubtitle_none" : get_user_music_stats_subsubtitle_none,
            "get_user_music_stats_top_track" : get_user_music_stats_top_track,
            "get_user_music_stats_top_track_plural" : get_user_music_stats_top_track_plural,
            "get_user_music_stats_top_album_plural" : get_user_music_stats_top_album_plural,
            "get_user_music_stats_top_artist_plural" : get_user_music_stats_top_artist_plural,
            "get_user_music_stats_spent_title" : get_user_music_stats_spent_title,
            "get_user_music_stats_spent_subtitle" : get_user_music_stats_spent_subtitle,
            "get_user_music_stats_oldest_album_title" : get_user_music_stats_oldest_album_title,
            "get_user_music_stats_oldest_album_subtitle" : get_user_music_stats_oldest_album_subtitle,
            "get_year_stats_title" : get_year_stats_title,
            "get_year_stats_subtitle" : get_year_stats_subtitle,
            "get_year_stats_subsubtitle" : get_year_stats_subsubtitle,
            "get_year_stats_movies" : get_year_stats_movies,
            "get_year_stats_movies_title" : get_year_stats_movies_title,
            "get_year_stats_movies_duration_title" : get_year_stats_movies_duration_title,
            "get_year_stats_shows" : get_year_stats_shows,
            "get_year_stats_shows_title" : get_year_stats_shows_title,
            "get_year_stats_shows_duration_title" : get_year_stats_shows_duration_title,
            "get_year_stats_music" : get_year_stats_music,
            "get_year_stats_music_title" : get_year_stats_music_title,
            "get_year_stats_music_duration_title" : get_year_stats_music_duration_title,
            "get_year_stats_leaderboard" : get_year_stats_leaderboard,
            "get_year_stats_leaderboard_numbers" : get_year_stats_leaderboard_numbers,
            "get_year_stats_leaderboard_title" : get_year_stats_leaderboard_title,
            "get_year_stats_duration_sum_title" : get_year_stats_duration_sum_title,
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
            "wrapperr_sort_plays" : wrapperr_sort_plays,
            "wrapperr_sort_duration" : wrapperr_sort_duration
        }
    };
    // Empty fields are sent empty; the server puts the default back.
    Object.assign(wrapperr_customization_form.wrapperr_customize, page_text);

    // The habits texts come from their own fields; the rest of the activity
    // settings stay as they are.
    activityTextFields.forEach(function(field) {
        activity_settings[field.key] = document.getElementById('activity_text_' + field.key).value;
    });
    activityCards.forEach(function(card) {
        activity_settings[card.key] = document.getElementById(card.key).checked;
    });
    Object.assign(wrapperr_customization_form.wrapperr_customize, activity_settings, { "get_user_activity_stats" : get_user_activity_stats });

    seerrCards.forEach(function(card) {
        seerr_settings[card.key] = document.getElementById(card.key).checked;
    });
    seerrTextFields.forEach(function(field) {
        seerr_settings[field.key] = document.getElementById('seerr_text_' + field.key).value;
    });
    Object.assign(wrapperr_customization_form.wrapperr_customize, seerr_settings);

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
