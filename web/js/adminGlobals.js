// Shared state for the admin pages. These used to be inline <script> blocks
// in every admin page; the Content-Security-Policy only allows script files.
var root = ""
var api_url = window.location.origin + "/api/";

var first_time = false;

var wrapperr_version = '';
var tautulli_apikey = [];
var seerr = {};

var password = '';
var username = '';

var timezone = '';
var plex_auth = '';
var basic_auth = '';
var trusted_proxies = '';
var use_cache = '';
var use_logs = '';
var wrapperr_front_page_title = '';
var wrapperr_front_page_subtitle = '';
var wrapperr_front_page_search_title = '';
var stats_intro_title = '';
var stats_intro_subtitle = '';
var stats_top_list_length = 0;
var enable_posters = false;
var poster_cache_max_age_days = 30;

var client_id = '';
var wrapperr_root = '';
var wrapped_style = 'colorful';
// The cards of the wrapped page in order: [{id, enabled}].
var deck_cards = [];
var application_name_str = '';
var application_url_str = '';

var wrapped_start = '';
var wrapped_end = '';
var create_share_links = '';
var coming_soon = false;
var obfuscate_other_users = 'obfuscate';
var wrapped_dynamic = false;
var wrapped_dynamic_days = 0;

var get_user_movie_stats = '';
var get_user_movie_stats_birth_decade = '';

var get_user_show_stats = '';
var get_user_show_stats_buddy = '';
var get_user_show_stats_birth_decade = '';

// The activity section: its on/off switch has a checkbox on the customization
// page, its texts have no fields there (yet). They are kept here as loaded and
// sent back unchanged, because saving replaces the whole customize block.
var activity_settings = {};
var get_user_activity_stats = true;

var get_user_music_stats = '';

var get_year_stats_movies = '';
var get_year_stats_shows = '';
var get_year_stats_music = '';
var get_year_stats_leaderboard = '';
var get_year_stats_leaderboard_number = false;

var wrapperr_and = '';
var wrapperr_play = '';
var wrapperr_play_plural = '';
var wrapperr_day = '';
var wrapperr_day_plural = '';
var wrapperr_hour = '';
var wrapperr_hour_plural = '';
var wrapperr_minute = '';
var wrapperr_minute_plural = '';
var wrapperr_second = '';
var wrapperr_second_plural = '';
// Public-page wording, keyed like pageTextDefaults (functions.js)
var page_text = {};

document.addEventListener('DOMContentLoaded', function() {

    get_wrapper_version();

});
