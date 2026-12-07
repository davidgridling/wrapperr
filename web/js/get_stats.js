var loaded = false;

function get_stats() {

    var loading_icon = document.getElementById("loading_icon");

    stats_form = {
						"caching" : false,
                        "cache_limit": 0,
                        "plex_identity": plex_identity
                   };

    var stats_data = JSON.stringify(stats_form);

    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4) {
			try {
				var result= JSON.parse(this.responseText);
			} catch(error) {
                console.log('Error: ' + error);
                console.log(this.responseText);
                loading_icon.style.display = "none";
                document.getElementById("search_wrapped_button").disabled = false;
                document.getElementById("plex_signout_button").disabled = false;
                showFormMessage('results_error', pageText('wrapperr_api_error'), 'error');
                return;
			}
            if(result.error) {
                loading_icon.style.display = "none";
                document.getElementById("search_wrapped_button").disabled = false;
                document.getElementById("plex_signout_button").disabled = false;
                showFormMessage('results_error', result.error, 'error');

            } else {
                results = result;
                load_page(results);
            }
        }
    };
    xhttp.withCredentials = true;
    xhttp.open("post", api_url + "get/statistics");
    xhttp.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
    xhttp.send(stats_data);

    loading_icon.style.display = "inline";
}

// --- Poster lazy-loading helpers ---------------------------------------------
// Posters are downloaded by the backend in the background, so a freshly requested
// poster may 404 on first paint. posterImgTag() emits an <img> with data-poster-*
// attributes; a document-level error listener passes failed ones to
// handlePosterError(), which asks the backend to fetch the poster, retries a few
// times, then applies the element's fallback (hide / hide parent / illustration).

// posterImgTag builds an <img> HTML string for a cached poster.
// opts: { className, alt, fallback } where fallback is "hide",
// "hide-parent", or a URL to an illustration to swap in on final failure.
// posterFileKey is the name of the cached file: the metadata ID in the thumb
// path (the server names files after the image, not the rating key).
function posterFileKey(thumbPath, ratingKey) {
    var match = /^\/library\/metadata\/(\d+)\/thumb(\/\d+)?$/.exec(thumbPath || "");
    return match ? match[1] : String(ratingKey);
}

// hasPoster reports whether an item carries a poster reference the server can
// serve: the same allowlists as routes/open.go (validServerHash,
// validThumbPath). Anything else is answered with 400, so it is not requested
// and the item's illustration or hide fallback is used straight away.
function hasPoster(item) {
    return !!item && !!item.rating_key &&
        /^[a-f0-9]{16}$/.test(String(item.tautulli_server_hash || "")) &&
        /^\/library\/metadata\/\d+\/thumb(\/\d+)?$/.test(String(item.thumb || ""));
}

function posterImgTag(serverHash, ratingKey, thumbPath, opts) {
    opts = opts || {};
    var url = api_url + "get/poster/" + encodeURIComponent(serverHash) + "/" + encodeURIComponent(posterFileKey(thumbPath, ratingKey)) + ".jpg";
    var attrs = "";
    attrs += " class='" + escapeHtml(opts.className || "") + "'";
    attrs += " alt='" + escapeHtml(opts.alt || "Poster") + "'";
    attrs += " data-poster-hash='" + escapeHtml(serverHash) + "'";
    attrs += " data-poster-key='" + escapeHtml(ratingKey) + "'";
    attrs += " data-poster-thumb='" + escapeHtml(encodeURIComponent(thumbPath || "")) + "'";
    attrs += " data-poster-fallback='" + escapeHtml(opts.fallback || "hide") + "'";
    attrs += " data-poster-retry='0'";
    return "<img src='" + escapeHtml(url) + "'" + attrs + "  />";
}

// requestPosterDownload asks the backend to fetch a missing poster (best effort).
function requestPosterDownload(serverHash, ratingKey, thumbPath) {
    if (!thumbPath) { return; }
    try {
        var xhttp = new XMLHttpRequest();
        xhttp.open("post", api_url + "download/poster");
        xhttp.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
        xhttp.send(JSON.stringify({
            server_hash: serverHash,
            rating_key: parseInt(ratingKey, 10),
            thumb_path: thumbPath
        }));
    } catch (e) { /* best effort, ignore */ }
}

var POSTER_MAX_RETRIES = 4;

// handlePosterError retries a failed poster load, then applies its fallback.
function handlePosterError(img) {
    var serverHash = img.getAttribute("data-poster-hash");
    var ratingKey = img.getAttribute("data-poster-key");
    var thumbPath = decodeURIComponent(img.getAttribute("data-poster-thumb") || "");
    var fallback = img.getAttribute("data-poster-fallback") || "hide";
    var attempts = parseInt(img.getAttribute("data-poster-retry") || "0", 10);

    if (attempts === 0) {
        // First failure: trigger a background download before retrying.
        requestPosterDownload(serverHash, ratingKey, thumbPath);
    }

    if (attempts < POSTER_MAX_RETRIES) {
        img.setAttribute("data-poster-retry", attempts + 1);
        setTimeout(function() {
            img.src = api_url + "get/poster/" + encodeURIComponent(serverHash) + "/" + encodeURIComponent(posterFileKey(thumbPath, ratingKey)) + ".jpg?r=" + (attempts + 1);
        }, 1200 * (attempts + 1));
        return;
    }

    // Out of retries: apply the fallback, and stop treating the element as a
    // poster so a failing illustration does not start the retries again.
    img.removeAttribute("data-poster-hash");
    if (fallback === "hide-parent" && img.parentElement) {
        img.parentElement.style.display = "none";
    } else if (fallback === "hide") {
        img.style.display = "none";
    } else {
        // Treat fallback as an illustration URL.
        img.classList.remove("special-poster");
        img.classList.add("illustration");
        img.alt = "";
        img.src = fallback;
    }
}
// -----------------------------------------------------------------------------

function load_page(data){

    // Remove snow and background
    document.getElementById('snowflakes').style.display = 'none';
    document.getElementById('snowflakes2').style.display = 'none';
    document.getElementById('background_image').style.display = 'none';

    // Set body background color to introduction
    document.getElementById("body").classList.add('color-red');
    
    // Enable changing background colors JS
    loaded = true;

    if(results.error) {
        showFormMessage('results_error', results.message, 'error');
        loading_icon.style.display = "none";
        search_button("SEARCH");
        return
    }

    // Find HTML elements and hide them
    var search_box = document.getElementById("search_input");
    var login_content = document.getElementById("login_content");
    search_box.style.display = "none";
    login_content.style.display = "none";

    // One card at a time (storyCards.js)
    renderStory();
}

//INTRODUCTION
function load_introduction() {
    var text = "";
    text += "<div class='boks section section-bookend' data-color='red'>";

        text += "<div class='boks3'>";

            text += "<div class='boks2'>";
                text += '<img src="assets/img/finished-illustration.svg" class="illustration-full" alt="">';
            text += "</div>";

            text += "<div class='boks2 bookend-text'>";
                text += "<h1>" + ReplaceStandardStrings(functions.stats_intro_title) + "</h1>";
                text += "<h2>" + ReplaceStandardStrings(functions.stats_intro_subtitle) + "</h2>";
            text += "</div>";

        text += "</div>";

    text += "</div>";

    return text;
}

// Toggle list to plays or duration
// Sort toggles of the top lists, keyed by button id. Each holds functions that
// return the list sorted by plays and by duration. A list with a toggle starts
// sorted by duration, so the first click sorts it by plays.
var topListSorts = {};

function register_top_list_sort(button_id, sort) {
    sort.by_plays = false;
    topListSorts[button_id] = sort;
}

function sort_top_list(button) {
    var sort = topListSorts[button.id];
    if(!sort) {
        return;
    }
    sort.by_plays = !sort.by_plays;
    var array = sort.by_plays ? sort.plays() : sort.duration();
    if(sort.names) {
        top_list_names_sort_by(array, sort.title, sort.div_id, button.id, functions);
    } else {
        top_list_sort_by(array, sort.title, sort.music, sort.show, sort.year, sort.div_id, button.id, functions);
    }
}

function top_list_sort_by(array, title, music, show, year, div_id, button_id, functions_data) {
    document.getElementById(div_id).outerHTML = top_list(array, title, music, show, year, div_id);

    var button_text = document.getElementById(button_id + '_text');
    if(button_text.textContent.includes(functions_data.wrapperr_sort_plays)) {
        button_text.textContent = functions_data.wrapperr_sort_duration;
    } else {
        button_text.textContent = functions_data.wrapperr_sort_plays;
    }

}

//MOVIES
function load_movies() {
    var text = "";

    if(results.user.user_movies.data.movie_plays > 1) {

        text += "<div class='boks section' data-color='orangered'>";

            // Get custom text fron functions
            text += "<div class='boks3'>";
                text += "<h1>" + escapeHtml(functions.get_user_movie_stats_title) + "</h1>";
            text += "</div>";

            // Replace custom string with movie plays
            text += "<div class='boks3'>";
                text += "<h2>" + ReplaceStandardStrings(functions.get_user_movie_stats_subtitle) + "</h2>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<p>" + ReplaceStandardStrings(functions.get_user_movie_stats_subsubtitle) + "</p>";
            text += "</div>";

            // Place stats
            text += "<div class='boks3'>";

                text += "<div class='boks2'>";

                    if(functions.stats_order_by_plays !== false && functions.stats_order_by_duration !== false) {
                        register_top_list_sort('user_movies_data_movies_button', { plays: function() { return results.user.user_movies.data.movies_plays; }, duration: function() { return results.user.user_movies.data.movies_duration; }, title: functions.get_user_movie_stats_top_movie_plural, music: false, show: false, year: true, div_id: 'user_movies_data_movies' });
                        text += buttonHtml({label: functions.wrapperr_sort_plays, icon: "tweak.svg", id: "user_movies_data_movies_button", action: "sort_top_list", className: "btn-compact"});
                    }
                    
                    if(functions.stats_order_by_duration !== false) {
                        text += top_list(results.user.user_movies.data.movies_duration, functions.get_user_movie_stats_top_movie_plural, false, false, true, 'user_movies_data_movies');
                    } else {
                        text += top_list(results.user.user_movies.data.movies_plays, functions.get_user_movie_stats_top_movie_plural, false, false, true, 'user_movies_data_movies');
                    }

                text += "</div>";

                text += "<div class='boks2 boks2-flush'>";

                    text += "<div class='boks2'>";
                        text += completion_movie(results.user.user_movies.data.user_movie_finishing_percent, false, functions);
                    text += "</div>";

                    text += "<div class='boks2'>";
                        text += paused_movie(results.user.user_movies.data.user_movie_most_paused, false, functions);
                    text += "</div>";

                    if(!results.user.user_movies.data.user_movie_oldest.error) {
                        text += "<div class='boks2'>";
                            text += oldest_movie(results.user.user_movies.data.user_movie_oldest, functions);
                        text += "</div>";
                    }

                    text += "<div class='boks2'>";
                        text += you_spent(results.user.user_movies.data.movie_duration, 'movies', functions);
                    text += "</div>";

                    if(functions.get_user_movie_stats_birth_decade) {
                        text += "<div class='boks2'>";
                            text += movie_birth_decade_card(results.user.user_movies.data.user_movie_birth_decade, functions);
                        text += "</div>";
                    }

                text += "</div>";

            text += "</div>";
        text += "</div>";

    } else if(results.user.user_movies.data.movie_plays == 1) {

        text += "<div class='boks section' data-color='orangered'>";

            text += "<div class='boks3'>";
                text += "<h1>" + ReplaceStandardStrings(functions.get_user_movie_stats_title) + "</h1>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<h2>" + ReplaceStandardStrings(functions.get_user_movie_stats_subtitle_one) + "</h2>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<p>" + ReplaceStandardStrings(functions.get_user_movie_stats_subsubtitle_one) + "</p>";
            text += "</div>";

            text += "<div class='boks3'>";

                text += "<div class='boks2'>";
                    text += top_list(results.user.user_movies.data.movies_duration, functions.get_user_movie_stats_top_movie, false, false, true);
                text += "</div>";

                text += "<div class='boks2 boks2-flush'>";

                    text += "<div class='boks2'>";
                        text += completion_movie(results.user.user_movies.data.user_movie_finishing_percent, true, functions);
                    text += "</div>";

                    text += "<div class='boks2'>";
                        text += paused_movie(results.user.user_movies.data.user_movie_most_paused, true, functions);
                    text += "</div>";

                    if(functions.get_user_movie_stats_birth_decade && !results.user.user_movies.data.user_movie_birth_decade.error) {
                        text += "<div class='boks2'>";
                            text += movie_birth_decade_card(results.user.user_movies.data.user_movie_birth_decade, functions);
                        text += "</div>";
                    }

                text += "</div>";

            text += "</div>";
        text += "</div>";

    } else {

        text += empty_section_html('orangered', functions.get_user_movie_stats_title, functions.get_user_movie_stats_subtitle_none, functions.get_user_movie_stats_subsubtitle_none);
    }
    return text;
}

// empty_section_html builds a section with nothing to show (0 movies, shows
// or tracks) the same way as the others (STYLE_GUIDE.md §4.1): the heading
// block on the section colour, then one panel with the "nothing here"
// illustration.
function empty_section_html(color, title, subtitle, subsubtitle) {
    var text = "<div class='boks section' data-color='" + color + "'>";
        text += "<div class='boks3'><h1>" + escapeHtml(title) + "</h1></div>";
        text += "<div class='boks3'><h2>" + ReplaceStandardStrings(subtitle) + "</h2></div>";
        text += "<div class='boks3'><p>" + ReplaceStandardStrings(subsubtitle) + "</p></div>";
        text += "<div class='boks3'>";
            text += "<div class='boks2'>";
                text += "<div class='status fact-panel'>";
                    text += '<img src="assets/img/bored.svg" class="illustration illustration-spaced" alt="">';
                text += "</div>";
            text += "</div>";
        text += "</div>";
    text += "</div>";
    return text;
}

//SHOWS
function load_shows() {
    var text = "";

    if(results.user.user_shows.data.show_plays > 1) {
        text += "<div class='boks section' data-color='orangeyellow'>";

            text += "<div class='boks3'>";
                text += "<h1>" + escapeHtml(functions.get_user_show_stats_title) + "</h1>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<h2>" + ReplaceStandardStrings(functions.get_user_show_stats_subtitle) + "</h2>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<p>" + ReplaceStandardStrings(functions.get_user_show_stats_subsubtitle) + "</p>";
            text += "</div>";

            text += "<div class='boks3'>";

                text += "<div class='boks2'>";

                    if(functions.stats_order_by_plays !== false && functions.stats_order_by_duration !== false) {
                        register_top_list_sort('user_shows_data_shows_button', { plays: function() { return results.user.user_shows.data.shows_plays; }, duration: function() { return results.user.user_shows.data.shows_duration; }, title: functions.get_user_show_stats_top_show_plural, music: false, show: true, year: false, div_id: 'user_shows_data_shows' });
                        text += buttonHtml({label: functions.wrapperr_sort_plays, icon: "tweak.svg", id: "user_shows_data_shows_button", action: "sort_top_list", className: "btn-compact"});
                    }
                    
                    if(functions.stats_order_by_duration !== false) {
                        text += top_list(results.user.user_shows.data.shows_duration, functions.get_user_show_stats_top_show_plural, false, true, false, 'user_shows_data_shows');
                    } else {
                        text += top_list(results.user.user_shows.data.shows_plays, functions.get_user_show_stats_top_show_plural, false, true, false, 'user_shows_data_shows');
                    }
                
                text += "</div>";

                text += "<div class='boks2 boks2-flush'>";

                    if(results.user.user_shows.data.shows_duration.length > 0 && !results.user.user_shows.data.show_buddy.error && functions.get_user_show_stats_buddy) {
                        text += "<div class='boks2'>";
                            text += load_showbuddy(results.user.user_shows.data.show_buddy, results.user.user_shows.data.shows_duration[0], functions);
                        text += "</div>";
                    }
					
					if(results.user.user_shows.data.episode_duration_longest.plays != 0 && results.user.user_shows.data.episode_duration_longest.duration != 0) {
                        text += "<div class='boks2'>";
                            text += load_longest_episode(results.user.user_shows.data.episode_duration_longest, functions);
                        text += "</div>";
                    }

                    text += "<div class='boks2'>";
                        text += you_spent(results.user.user_shows.data.show_duration, 'shows', functions);
                    text += "</div>";

                    if(functions.get_user_show_stats_birth_decade) {
                        text += "<div class='boks2'>";
                            text += show_birth_decade_card(results.user.user_shows.data.user_show_birth_decade, functions);
                        text += "</div>";
                    }

                text += "</div>";

            text += "</div>";
        text += "</div>";

    } else if(results.user.user_shows.data.show_plays == 1) {

        text += "<div class='boks section' data-color='orangeyellow'>";

            text += "<div class='boks3'>";
                text += "<h1>" + ReplaceStandardStrings(functions.get_user_show_stats_title) + "</h1>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<h2>" + ReplaceStandardStrings(functions.get_user_show_stats_subtitle_one) + "</h2>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<p>" + ReplaceStandardStrings(functions.get_user_show_stats_subsubtitle_one) + "</p>";
            text += "</div>";

            text += "<div class='boks3'>";

                text += "<div class='boks2'>";
                    text += top_list(results.user.user_shows.data.shows_duration, functions.get_user_show_stats_top_show, false, true, false);
                text += "</div>";

                if(results.user.user_shows.data.shows_duration.length > 0 && !results.user.user_shows.data.show_buddy.error && functions.get_user_show_stats_buddy) {
                    text += "<div class='boks2'>";
                        text += load_showbuddy(results.user.user_shows.data.show_buddy, results.user.user_shows.data.shows_duration[0], functions);
                    text += "</div>";
                }
				
				if(results.user.user_shows.data.episode_duration_longest.plays != 0 && results.user.user_shows.data.episode_duration_longest.duration != 0) {
					text += "<div class='boks2'>";
						text += load_longest_episode(results.user.user_shows.data.episode_duration_longest, functions);
					text += "</div>";
				}

                if(functions.get_user_show_stats_birth_decade) {
                    text += "<div class='boks2'>";
                        text += show_birth_decade_card(results.user.user_shows.data.user_show_birth_decade, functions);
                    text += "</div>";
                }

            text += "</div>";
        text += "</div>";

    } else {

        text += empty_section_html('orangeyellow', functions.get_user_show_stats_title, functions.get_user_show_stats_subtitle_none, functions.get_user_show_stats_subsubtitle_none);
    }

    return text;
}

//MUSIC
function load_music() {
	var text = "";

    if(results.user.user_music.data.track_plays > 1) {
        text += "<div class='boks section' data-color='mango'>";

            text += "<div class='boks3'>";
                text += "<h1>" + ReplaceStandardStrings(functions.get_user_music_stats_title) + "</h1>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<h2>" + ReplaceStandardStrings(functions.get_user_music_stats_subtitle.replaceAll('{track_count}', number_with_spaces(results.user.user_music.data.track_plays))) + "</h2>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<p>" + ReplaceStandardStrings(functions.get_user_music_stats_subsubtitle) + "</p>";
            text += "</div>";

            text += "<div class='boks3'>";

                text += "<div class='boks2'>";

                    if(functions.stats_order_by_plays !== false && functions.stats_order_by_duration !== false) {
                        register_top_list_sort('user_music_data_tracks_button', { plays: function() { return results.user.user_music.data.tracks_plays; }, duration: function() { return results.user.user_music.data.tracks_duration; }, title: functions.get_user_music_stats_top_track_plural, music: 'track', show: false, year: false, div_id: 'user_music_data_tracks' });
                        text += buttonHtml({label: functions.wrapperr_sort_plays, icon: "tweak.svg", id: "user_music_data_tracks_button", action: "sort_top_list", className: "btn-compact"});
                    }

                    if(functions.stats_order_by_duration !== false) {
                        text += top_list(results.user.user_music.data.tracks_duration, functions.get_user_music_stats_top_track_plural, "track", false, false, 'user_music_data_tracks');
                    } else {
                        text += top_list(results.user.user_music.data.tracks_plays, functions.get_user_music_stats_top_track_plural, "track", false, false, 'user_music_data_tracks');
                    }

                text += "</div>";
				
				text += "<div class='boks2'>";

                    if(functions.stats_order_by_plays !== false && functions.stats_order_by_duration !== false) {
                        register_top_list_sort('user_music_data_albums_button', { plays: function() { return results.user.user_music.data.albums_plays; }, duration: function() { return results.user.user_music.data.albums_duration; }, title: functions.get_user_music_stats_top_album_plural, music: 'album', show: false, year: false, div_id: 'user_music_data_albums' });
                        text += buttonHtml({label: functions.wrapperr_sort_plays, icon: "tweak.svg", id: "user_music_data_albums_button", action: "sort_top_list", className: "btn-compact"});
                    }
                    
                    if(functions.stats_order_by_duration !== false) {
                        text += top_list(results.user.user_music.data.albums_duration, functions.get_user_music_stats_top_album_plural, "album", false, false, 'user_music_data_albums');
                    } else {
                        text += top_list(results.user.user_music.data.albums_plays, functions.get_user_music_stats_top_album_plural, "album", false, false, 'user_music_data_albums');
                    }

                text += "</div>";
				
				text += "<div class='boks2'>";

                    if(functions.stats_order_by_plays !== false && functions.stats_order_by_duration !== false) {
                        register_top_list_sort('user_music_data_artists_button', { plays: function() { return results.user.user_music.data.artists_plays; }, duration: function() { return results.user.user_music.data.artists_duration; }, title: functions.get_user_music_stats_top_artist_plural, music: 'artist', show: false, year: false, div_id: 'user_music_data_artists' });
                        text += buttonHtml({label: functions.wrapperr_sort_plays, icon: "tweak.svg", id: "user_music_data_artists_button", action: "sort_top_list", className: "btn-compact"});
                    }

                    if(functions.stats_order_by_duration !== false) {
                        text += top_list(results.user.user_music.data.artists_duration, functions.get_user_music_stats_top_artist_plural, "artist", false, false, 'user_music_data_artists');
                    } else {
                        text += top_list(results.user.user_music.data.artists_plays, functions.get_user_music_stats_top_artist_plural, "artist", false, false, 'user_music_data_artists');
                    }
                    
                text += "</div>";

            text += "</div>";

            text += "<div class='boks3'>";
				
				text += "<div class='boks2 boks2-flush'>";

                    if(!results.user.user_music.data.user_album_oldest.error) {
                        text += "<div class='boks2'>";
                            text += oldest_album(results.user.user_music.data.user_album_oldest, functions);
                        text += "</div>";
					}

					text += "<div class='boks2'>";
						text += you_spent(results.user.user_music.data.track_duration, 'music', functions);
					text += "</div>";
				
				text += "</div>";

            text += "</div>";
        text += "</div>";

    } else if(results.user.user_music.data.track_plays == 1) {

        text += "<div class='boks section' data-color='mango'>";

            text += "<div class='boks3'>";
                text += "<h1>" + ReplaceStandardStrings(functions.get_user_music_stats_title) + "</h1>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<h2>" + ReplaceStandardStrings(functions.get_user_music_stats_subtitle_one) + "</h2>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<p>" + ReplaceStandardStrings(functions.get_user_music_stats_subsubtitle_one) + "</p>";
            text += "</div>";

            text += "<div class='boks3'>";
                text += "<div class='boks2'>";
                    text += top_list(results.user.user_music.data.tracks_duration, functions.get_user_music_stats_top_track, true, false, false);
                text += "</div>";
            text += "</div>";

        text += "</div>";

        } else {

        text += empty_section_html('mango', functions.get_user_music_stats_title, functions.get_user_music_stats_subtitle_none, functions.get_user_music_stats_subsubtitle_none);
        }
	
	return text;
}

function oldest_movie(array, functions_data) {
    var html = "";

    html += "<div class='status fact-panel'>";
        html += "<div class='stats'>";
            html += ReplaceStandardStrings(functions_data.get_user_movie_stats_oldest_title).replaceAll('{movie_title}', '<b>' + escapeHtml(array.title) + "</b> (" + escapeHtml(array.year) + ")");
            
            html += '<br>';
            html += '<br>';

            // Add poster
            if(functions_data.enable_posters && hasPoster(array)) {
                html += posterImgTag(array.tautulli_server_hash, array.rating_key, array.thumb, {
                    className: "special-poster", alt: "Movie Poster", fallback: "assets/img/old-man.svg"
                });
            } else {
                // Fallback to original illustration
                html += '<img src="assets/img/old-man.svg" class="illustration" alt="">';
            }

            if(array.year < 1950) {
                html += ReplaceStandardStrings(functions_data.get_user_movie_stats_oldest_subtitle_pre_1950);
            } else if(array.year < 1975) {
                html += ReplaceStandardStrings(functions_data.get_user_movie_stats_oldest_subtitle_pre_1975);
            } else if(array.year < 2000) {
                html += ReplaceStandardStrings(functions_data.get_user_movie_stats_oldest_subtitle_pre_2000);
            } else {
                html += ReplaceStandardStrings(functions_data.get_user_movie_stats_oldest_subtitle);
            }
        html += "</div>";
    html += "</div>";

    return html;
}

function oldest_album(album, functions_data) {
    var html = "";

    html += "<div class='status fact-panel'>";
        html += "<div class='stats'>";
            html += ReplaceStandardStrings(functions_data.get_user_music_stats_oldest_album_title).replaceAll('{album_title}', '<b>' + escapeHtml(album.parent_title) + "</b> (" + escapeHtml(album.year) + ")</b>").replaceAll('{album_artist}', escapeHtml(album.grandparent_title));
			html += "<br><br>";
            html += ReplaceStandardStrings(functions_data.get_user_music_stats_oldest_album_subtitle); 
			html += '<br><img src="assets/img/old-man.svg" class="illustration" alt="">';
            
        html += "</div>";
    html += "</div>";

    return html;
}

function completion_movie(user_movie_finishing_percent, single, functions_data) {
    var html = "";

    html += "<div class='status fact-panel'>";
        html += "<div class='stats'>";
            var str = JSON.stringify(user_movie_finishing_percent);

            if(str.includes('.')) {
                var percent = str.split('.');
                percent = percent[0] + '.' + percent[1].slice(0, 2);
            } else {
                var percent = str;
            }

            if(!single) {
                html += "<b>" + ReplaceStandardStrings(functions_data.get_user_movie_stats_movie_completion_title_plural.replaceAll('{movie_finish_percent}', percent)) + "</b>";
            } else {
                html += "<b>" + ReplaceStandardStrings(functions_data.get_user_movie_stats_movie_completion_title.replaceAll('{movie_finish_percent}', percent)) + "</b>";
            }
            
            if(user_movie_finishing_percent >= 90.0) {
                html += '<img src="assets/img/champion.svg" class="illustration illustration-spaced" alt="">';
            } else {
                html += '<br><br>';
            }
            html += escapeHtml(functions_data.get_user_movie_stats_movie_completion_subtitle);
        html += "</div>";
    html += "</div>";

    return html;
}

function paused_movie(array, single, functions_data) {
    var html = "";

    html += "<div class='status fact-panel'>";
        if(array.paused_counter > 0) {
            var pause_time = seconds_to_time(array.paused_counter, false);
            if(!single) {
                html += "<div class='stats'>";
                    html += ReplaceStandardStrings(functions_data.get_user_movie_stats_pause_title).replaceAll('{movie_title}', '<b>' + escapeHtml(array.title) + '</b>' + ' (' + escapeHtml(array.year) + ')');
                    html += "<br>";
                    html += "<br>";

                    // Add poster
                    if(functions_data.enable_posters && hasPoster(array)) {
                        html += posterImgTag(array.tautulli_server_hash, array.rating_key, array.thumb, {
                            className: "special-poster", alt: "Movie Poster", fallback: "hide"
                        });
                    }

                    html += ReplaceStandardStrings(functions_data.get_user_movie_stats_pause_subtitle.replaceAll('{pause_duration}', pause_time));
                html += "</div>";
            } else {
                html += "<div class='stats'>";
                    html += ReplaceStandardStrings(functions_data.get_user_movie_stats_pause_title_one);
                    html += "<br>";
                    html += "<br>";

                    // Add poster
                    if(functions_data.enable_posters && hasPoster(array)) {
                        html += posterImgTag(array.tautulli_server_hash, array.rating_key, array.thumb, {
                            className: "special-poster", alt: "Movie Poster", fallback: "hide"
                        });
                    }

                    html += ReplaceStandardStrings(functions_data.get_user_movie_stats_pause_subtitle_one.replaceAll('{pause_duration}', pause_time));
                html += "</div>";
            }
        } else {
            html += "<div class='stats'>";
                html += '<b>' + ReplaceStandardStrings(functions_data.get_user_movie_stats_pause_title_none) + '</b>';
                html += '<br><img src="assets/img/awards.svg" class="illustration" alt="">';
                html += "<br>";
                html += ReplaceStandardStrings(functions_data.get_user_movie_stats_pause_subtitle_none);
            html += "</div>";
        }
    html += "</div>";

    return html;
}

function load_showbuddy(buddy_object, top_show, functions_data) {
    var html = "";

    html += "<div class='status fact-panel'>";
        html += "<div class='stats'>";
            if(!buddy_object.error) {
                if(!buddy_object.buddy_found) {
                    html += ReplaceStandardStrings(functions_data.get_user_show_stats_buddy_title_none).replaceAll('{top_show_title}', '<b>' + escapeHtml(top_show.grandparent_title) + '</b>');
                    html += '<br>';

                    // Add show poster if available
                    if(functions_data.enable_posters && hasPoster(top_show)) {
                        html += posterImgTag(top_show.tautulli_server_hash, top_show.rating_key, top_show.thumb, {
                            className: "special-poster", alt: "Show Poster", fallback: "assets/img/quest.svg"
                        });
                    } else {
                        html += '<img src="assets/img/quest.svg" class="illustration" alt="">';
                    }

                    html += '<br>';
                    html += ReplaceStandardStrings(functions_data.get_user_show_stats_buddy_subtitle_none);
                } else {
                    html += ReplaceStandardStrings(functions_data.get_user_show_stats_buddy_title).replaceAll('{top_show_title}', '<b>' + escapeHtml(top_show.grandparent_title) + '</b>').replaceAll('{buddy_username}', '<b>' + escapeHtml(buddy_object.buddy_name) + '</b>');
                    html += '<br>';

                    // Add show poster if available
                    if(functions_data.enable_posters && hasPoster(top_show)) {
                        html += posterImgTag(top_show.tautulli_server_hash, top_show.rating_key, top_show.thumb, {
                            className: "special-poster", alt: "Show Poster", fallback: "assets/img/social-event.svg"
                        });
                    } else {
                        html += '<img src="assets/img/social-event.svg" class="illustration" alt="">';
                    }

                    var combined = parseInt(top_show.duration) + parseInt(buddy_object.buddy_duration);
                    var combined_2 = seconds_to_time(combined);
                    html += ReplaceStandardStrings(functions_data.get_user_show_stats_buddy_subtitle).replaceAll('{buddy_duration_sum}', '<b>' + escapeHtml(combined_2) + '</b>').replaceAll('{top_show_title}', '<b>' + escapeHtml(top_show.grandparent_title) + '</b>');
                }
            }
        html += "</div>";
    html += "</div>";

    return html;
}

function load_longest_episode(array, functions_data) {
    var html = "";

    html += "<div class='status fact-panel'>";
        html += "<div class='stats'>";
            html += ReplaceStandardStrings(functions_data.get_user_show_stats_most_played_title).replaceAll('{show_episode}', '<b>' + escapeHtml(array.title) + '</b>').replaceAll('{show_title}', escapeHtml(array.grandparent_title));
			html += '<br><br>';

            // Add show poster if available
            if(functions_data.enable_posters && hasPoster(array)) {
                html += posterImgTag(array.tautulli_server_hash, array.rating_key, array.thumb, {
                    className: "special-poster", alt: "Show Poster", fallback: "hide"
                });
                html += '<br>';
            }

            html += ReplaceStandardStrings(functions_data.get_user_show_stats_most_played_subtitle.replaceAll('{episode_play_sum}', play_plays(array.plays)).replaceAll('{episode_duration_sum}', seconds_to_time(array.duration, false)));
        html += "</div>";
    html += "</div>";

    return html;
}

/**
 * Renders a birth decade age prediction card with media-specific text strings.
 * @param {Object} birthDecadeData - The birth decade calculation results
 * @param {Object} configStrings - Config strings object containing media-specific text
 * @param {string} mediaType - Either 'movie' or 'show'
 * @returns {string} HTML string for the card
 */
function renderBirthDecadeCard(birthDecadeData, configStrings, mediaType) {
    var html = "";

    // Build config key prefix based on media type
    var prefix = 'get_user_' + mediaType + '_stats_birth_decade_';

    html += "<div class='status fact-panel'>";
        html += "<div class='stats'>";

        if(!birthDecadeData.error) {
            var birth_year = birthDecadeData.estimated_birth_year;
            var age = birthDecadeData.estimated_age;
            var birth_decade = birthDecadeData.estimated_birth_decade;
            var peak_year = birthDecadeData.nostalgia_peak_year;

            if(birth_year >= 2010) {
                // Recent/future birth year case
                html += "<b>" + ReplaceStandardStrings(
                    configStrings[prefix + 'title_recent']
                        .replaceAll('{peak_year}', peak_year)
                ).replaceAll('{age}', '<span class="stat-emphasis">' + escapeHtml(age) + '</span>') + "</b>";
                html += '<br><br>';
                html += ReplaceStandardStrings(
                    configStrings[prefix + 'subtitle_recent']
                        .replaceAll('{peak_year}', peak_year)
                );
            } else if(birth_year < 1920) {
                // Ancient birth year case
                html += "<b>" + ReplaceStandardStrings(
                    configStrings[prefix + 'title_ancient']
                ).replaceAll('{age}', '<span class="stat-emphasis">' + escapeHtml(age) + '</span>') + "</b>";
                html += '<br><br>';
                html += ReplaceStandardStrings(
                    configStrings[prefix + 'subtitle_ancient']
                        .replaceAll('{peak_year}', peak_year)
                );
            } else {
                // Normal case
                html += "<b>" + ReplaceStandardStrings(
                    configStrings[prefix + 'title']
                ).replaceAll('{age}', '<span class="stat-emphasis">' + escapeHtml(age) + '</span>') + "</b>";
                html += '<br><br>';
                html += ReplaceStandardStrings(
                    configStrings[prefix + 'subtitle']
                ).replaceAll('{birth_decade}', '<b>' + escapeHtml(birth_decade) + '</b>');
            }

            // Add visualization chart if we have year distribution data
            if(birthDecadeData.raw_year_distribution && Object.keys(birthDecadeData.raw_year_distribution).length > 0) {
                html += '<br><div class="decade-chart">';
                var chartTitle = configStrings[prefix + 'chart_title'];
                var chartLegend = configStrings[prefix + 'chart_legend'];
                html += renderNostalgiaChart(birthDecadeData, chartTitle, chartLegend);
                html += '</div>';
            }

        } else {
            // Error case
            html += "<b>" + ReplaceStandardStrings(configStrings[prefix + 'title_error']) + "</b>";
            html += '<br><br>';
            html += ReplaceStandardStrings(configStrings[prefix + 'subtitle_error']);
        }

        html += "</div>";
    html += "</div>";

    return html;
}

/**
 * Renders the movie birth decade age prediction card
 */
function movie_birth_decade_card(birth_decade_data, functions_data) {
    return renderBirthDecadeCard(birth_decade_data, functions_data, 'movie');
}

/**
 * Renders the TV show birth decade age prediction card
 */
function show_birth_decade_card(birth_decade_data, functions_data) {
    return renderBirthDecadeCard(birth_decade_data, functions_data, 'show');
}

function renderNostalgiaChart(birth_decade_data, chartTitle, chartLegend) {
    var html = "";
    var yearDist = birth_decade_data.raw_year_distribution;

    // Convert to array and sort by year
    var dataYears = Object.keys(yearDist).map(function(year) {
        return {
            year: parseInt(year),
            percentage: yearDist[year]
        };
    }).sort(function(a, b) {
        return a.year - b.year;
    });

    if(dataYears.length === 0) return "";

    var minYear = dataYears[0].year;
    var maxYear = dataYears[dataYears.length - 1].year;

    // Fill in all intermediate years with 0% if no data
    var years = [];
    for(var y = minYear; y <= maxYear; y++) {
        var existingData = dataYears.find(function(item) { return item.year === y; });
        if(existingData) {
            years.push(existingData);
        } else {
            years.push({ year: y, percentage: 0 });
        }
    }

    // Find max percentage for scaling
    var maxPercentage = Math.max.apply(Math, years.map(function(y) { return y.percentage; }));

    // Get peak year for highlighting
    var peakYear = birth_decade_data.nostalgia_peak_year;

    html += '<div class="decade-chart-title">' + escapeHtml(chartTitle) + '</div>';

    // Compact histogram container
    html += '<div class="decade-chart-frame">';

    // Create histogram bars
    html += '<div class="decade-chart-bars">';

    for(var i = 0; i < years.length; i++) {
        var year = years[i].year;
        var percentage = years[i].percentage;

        // Use logarithmic scale for visualization of raw watch data
        var barHeight;
        if(percentage === 0) {
            barHeight = 2; // Small visible bar for no data
        } else {
            // Log scale: log(x+1) to compress large values and show small values
            var logMax = Math.log(maxPercentage + 1);
            var logValue = Math.log(percentage + 1);
            barHeight = (logValue / logMax) * 100;
        }

        // Determine bar color based on position
        var barColor = 'rgba(100, 150, 200, 0.7)';
        var highlightColor = 'rgba(100, 150, 200, 1)';

        if(percentage === 0) {
            // Gray out bars with no data
            barColor = 'rgba(80, 80, 80, 0.3)';
            highlightColor = 'rgba(100, 100, 100, 0.5)';
        } else if(year === peakYear) {
            barColor = 'rgba(255, 200, 50, 0.8)';
            highlightColor = 'rgba(255, 200, 50, 1)';
        }

        // Height and colour come from the data, so they stay inline (STYLE_GUIDE.md §10).
        html += '<div class="decade-chart-bar" style="height: ' + barHeight + '%; background: ' + barColor + ';" ';
        html += 'data-bar-color="' + barColor + '" data-highlight-color="' + highlightColor + '">';

        // Tooltip
        html += '<div class="tooltip">';
        html += '<div class="tooltip-year">' + year + '</div>';
        if(percentage > 0) {
            html += '<div class="tooltip-value">' + percentage.toFixed(1) + '%</div>';
        } else {
            html += '<div class="tooltip-empty">No data</div>';
        }
        // Add triangle pointer
        html += '<div class="tooltip-pointer"></div>';
        html += '</div>';

        html += '</div>';
    }

    html += '</div>';

    // X-axis with year labels
    html += '<div class="decade-chart-axis">';
    html += '<div>' + minYear + '</div>';
    if(maxYear - minYear > 10) {
        html += '<div>' + Math.floor((minYear + maxYear) / 2) + '</div>';
    }
    html += '<div>' + maxYear + '</div>';
    html += '</div>';

    html += '</div>';

    // Legend
    html += '<div class="decade-chart-legend">';
    html += '<span>● ' + escapeHtml(chartLegend) + '</span>';
    html += '</div>';

    return html;
}

function you_spent(time, category, functions_data) {
    var html = "";

    var time_str = seconds_to_time(time, false);

    if(category === 'movies') {
        html += "<div class='status fact-panel'>";
            html += "<div class='stats'>";

                html += ReplaceStandardStrings(functions_data.get_user_movie_stats_spent_title.replaceAll('{movie_sum_duration}', time_str));

                html += '<br><img src="assets/img/watching-tv.svg" class="illustration" alt="">';

            html += "</div>";
        html += "</div>";
    } else if(category === 'shows') {
        html += "<div class='status fact-panel'>";
            
            html += ReplaceStandardStrings(functions_data.get_user_show_stats_spent_title.replaceAll('{show_sum_duration}', time_str));

            html += '<br><img src="assets/img/watching-tv.svg" class="illustration" alt="">';

        html += "</div>";
    } else if(category === 'music') {
        html += "<div class='status fact-panel'>";
            html += "<div class='stats'>";
                html += ReplaceStandardStrings(functions_data.get_user_music_stats_spent_title.replaceAll('{music_sum_duration}', time_str));
                if(time > 3600) {
                    var time_min = Math.floor(time / 60);
                    html += '<br><br>';
                    html += ReplaceStandardStrings(functions_data.get_user_music_stats_spent_subtitle.replaceAll('{music_sum_minutes}', number_with_spaces(time_min)));
                }
                html += '<br><img src="assets/img/music.svg" class="illustration" alt="">';
                html += "</div>";
        html += "</div>";
    } else {
        html += "<div class='status fact-panel'>";
            html += "Unknown category.";
        html += "</div>";
    }

    return html;
}

function top_list(array, title, music, show, year, div_id) {
    var html = "";

    html += "<div class='status' id='" + div_id + "'>";
        html += "<div class='stats'>";
            html += "<div class='status-title'>" + ReplaceStandardStrings(title) + "</div>";
            html += "<div class='stats-list'>";
                for(i = 0; (i < array.length); i++) {
                    html += "<div class='item'>";

                        html += "<div class='number'>";
                            html += i+1 + ". ";
                        html += "</div>";

                        // Add poster thumbnail if enabled (skip music - posters are not downloaded for music)
                        if(!music && functions.enable_posters && hasPoster(array[i])) {
                            html += "<div class='poster-thumbnail'>";
                                html += posterImgTag(array[i].tautulli_server_hash, array[i].rating_key, array[i].thumb, {
                                    alt: "Poster", fallback: "hide-parent"
                                });
                            html += "</div>";
                        }

                        html += "<div class='movie_name'>";
							if(music === "track" || music === "album") {
								html+= escapeHtml(array[i].grandparent_title) + "<br>";
							} else if(show) {
                                html+= "<b>" + escapeHtml(array[i].grandparent_title) + "</b>";
                            }
							
                            if(!show) {

                                html += "<b>";

                                if(music === "album") {
                                    html += escapeHtml(array[i].parent_title);
                                } else if(music === "artist") {
                                    html += escapeHtml(array[i].grandparent_title);
                                } else {
                                    html += escapeHtml(array[i].title);
                                }
                            
                            }

                                html += "</b>";
                                var movie_hour = seconds_to_time(array[i].duration, true);

                                if(typeof(array[i].year) !== "undefined" && year) {
                                    html += " (" + escapeHtml(array[i].year) + ")";
                                }

                            html += "<br>" + escapeHtml(movie_hour) + "<br>" + escapeHtml(play_plays(array[i].plays));
                        html += "</div>";
                    html += "</div>";
                }
            html += "</div>";
        html += "</div>";
    html += "</div>";

    return html;
}

function top_list_names(array, title, div_id) {
    var html = "";

    html += "<div class='status' id='" + div_id + "'>";
        html += "<div class='stats'>";
            html += "<div class='status-title'>" + ReplaceStandardStrings(title) + "</div>";
            html += "<div class='stats-list'>";
            for(i = 0; i < array.length; i++) {
                if(i == 0) {
                    html += "<div class='item gold'>";
                } else if(i == 1) {
                    html += "<div class='item silver'>";
                } else if(i == 2) {
                    html += "<div class='item bronze'>";
                } else {
                    html += "<div class='item'>";
                }
                    html += "<div class='number'>";
                        html += i+1 + ". ";
                    html += "</div>";
 
                    html += "<div class='name'>";
                    
                        html += escapeHtml(array[i].user);

                        if(array[i].duration !== 0 && array[i].plays !== 0) {
                            var duration_string = seconds_to_time(array[i].duration, true);
                            html += "<br>"
                            html += escapeHtml(duration_string)

                            html += "<br>"
                            html += escapeHtml(play_plays(array[i].plays))
                        }

                    html += "</div>";

                html += "</div>";
            }
            html += "</div>";
        html += "</div>";
    html += "</div>";

    return html;
}

// Toggle names list to plays or duration
function top_list_names_sort_by(array, title, div_id, button_id, functions_data) {
    document.getElementById(div_id).outerHTML = top_list_names(array, title, div_id);

    var button_text = document.getElementById(button_id + '_text');
    if(button_text.textContent.includes(functions_data.wrapperr_sort_plays)) {
        button_text.textContent = functions_data.wrapperr_sort_duration;
    } else {
        button_text.textContent = functions_data.wrapperr_sort_plays;
    }

}

//ACTIVITY (when and how often the user watched)
var activityPersonalities = {
    night_owl: { name: "get_user_activity_stats_personality_night_owl", subtitle: "get_user_activity_stats_personality_night_owl_subtitle" },
    early_bird: { name: "get_user_activity_stats_personality_early_bird", subtitle: "get_user_activity_stats_personality_early_bird_subtitle" },
    daytime: { name: "get_user_activity_stats_personality_daytime", subtitle: "get_user_activity_stats_personality_daytime_subtitle" },
    prime_time: { name: "get_user_activity_stats_personality_prime_time", subtitle: "get_user_activity_stats_personality_prime_time_subtitle" },
    weekend_warrior: { name: "get_user_activity_stats_personality_weekend", subtitle: "get_user_activity_stats_personality_weekend_subtitle" }
};

// Fills the {placeholders} of a page text. The text itself is escaped by
// ReplaceStandardStrings, the values are escaped here and set in bold.
function activityText(template, values) {
    var html = ReplaceStandardStrings(template);
    Object.keys(values).forEach(function(key) {
        html = html.replaceAll('{' + key + '}', '<b>' + escapeHtml(values[key]) + '</b>');
    });
    return html;
}

// Day, month and hour names come from the browser, so they follow the
// visitor's language. Dates are "YYYY-MM-DD" or "YYYY-MM" calendar dates and
// are formatted in UTC so that no time zone shifts them to another day.
function activityDate(date, options) {
    var parts = date.split('-');
    var utc = new Date(Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parts.length > 2 ? parseInt(parts[2], 10) : 1));
    options.timeZone = 'UTC';
    return utc.toLocaleDateString(undefined, options);
}

function activityWeekday(index, style) {
    // 2024-01-01 was a Monday, and the weekday data starts on Monday.
    return new Date(Date.UTC(2024, 0, 1 + index)).toLocaleDateString(undefined, { weekday: style, timeZone: 'UTC' });
}

function activityHour(hour) {
    return new Date(Date.UTC(2000, 0, 1, hour)).toLocaleTimeString(undefined, { hour: 'numeric', timeZone: 'UTC' });
}

// A small bar chart (STYLE_GUIDE.md §5.15): items are {label, value, title,
// highlight}, scaled to the largest value. An empty label leaves that bar
// unlabelled.
function activityBarChart(items) {
    var max = 0;
    items.forEach(function(item) { max = Math.max(max, item.value); });

    var bars = "";
    var labels = "";
    items.forEach(function(item) {
        var height = 0;
        if(max > 0 && item.value > 0) {
            height = Math.max(Math.round(item.value / max * 100), 4);
        }

        bars += "<div class='habit-bar" + (item.highlight ? " habit-bar-peak" : "") + "' style='height: " + height + "%;' title='" + escapeHtml(item.title) + "'></div>";
        labels += "<span>" + escapeHtml(item.label) + "</span>";
    });

    var html = "<div class='habit-chart'>";
        html += "<div class='decade-chart-frame'><div class='decade-chart-bars'>" + bars + "</div></div>";
        html += "<div class='habit-chart-axis'>" + labels + "</div>";
    html += "</div>";

    return html;
}

function activityPersonalityCard(activity) {
    var personality = activityPersonalities[activity.personality] || activityPersonalities.prime_time;
    var name = functions[personality.name];
    var peakHour = activityHour(activity.peak_hour);

    var items = [];
    for(var hour = 0; hour < 24; hour++) {
        items.push({
            label: hour % 6 === 0 ? activityHour(hour) : "",
            value: activity.hour_duration[hour],
            title: activityHour(hour) + ": " + seconds_to_time(activity.hour_duration[hour], false),
            highlight: hour === activity.peak_hour
        });
    }

    var html = "<div class='status fact-panel'>";
        html += "<h3>" + activityText(functions.get_user_activity_stats_personality_title, { personality: name }) + "</h3>";
        html += "<p>" + activityText(functions[personality.subtitle], { peak_hour: peakHour, weekend_share: Math.round(activity.weekend_share * 100) }) + "</p>";
        html += activityBarChart(items);
    html += "</div>";

    return html;
}

function activityBusiestDayCard(activity, spansYears) {
    var dateOptions = spansYears ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' };

    var html = "<div class='status fact-panel'>";
        html += "<h3>" + activityText(functions.get_user_activity_stats_busiest_day_title, { busiest_date: activityDate(activity.busiest_day.date, dateOptions) }) + "</h3>";
        html += "<p>" + activityText(functions.get_user_activity_stats_busiest_day_subtitle, { busiest_duration: seconds_to_time(activity.busiest_day.duration, false) }) + "</p>";
    html += "</div>";

    return html;
}

function activityWeekdayCard(activity) {
    var items = [];
    for(var day = 0; day < 7; day++) {
        items.push({
            label: activityWeekday(day, 'short'),
            value: activity.weekday_duration[day],
            title: activityWeekday(day, 'long') + ": " + seconds_to_time(activity.weekday_duration[day], false),
            highlight: day === activity.favourite_weekday
        });
    }

    var html = "<div class='status fact-panel'>";
        html += "<h3>" + activityText(functions.get_user_activity_stats_weekday_title, { weekday: activityWeekday(activity.favourite_weekday, 'long') }) + "</h3>";
        html += "<p>" + ReplaceStandardStrings(functions.get_user_activity_stats_weekday_subtitle) + "</p>";
        html += activityBarChart(items);
    html += "</div>";

    return html;
}

function activityStreakCard(activity, spansYears) {
    var streak = activity.longest_streak;
    var dateOptions = spansYears ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' };

    var html = "<div class='status fact-panel'>";
        if(streak.days > 1) {
            html += "<h3>" + activityText(functions.get_user_activity_stats_streak_title, { streak_days: streak.days }) + "</h3>";
            html += "<p>" + activityText(functions.get_user_activity_stats_streak_subtitle, {
                streak_start: activityDate(streak.start, dateOptions),
                streak_end: activityDate(streak.end, dateOptions)
            }) + "</p>";
        } else {
            html += "<h3>" + ReplaceStandardStrings(functions.get_user_activity_stats_streak_title_one) + "</h3>";
            html += "<p>" + ReplaceStandardStrings(functions.get_user_activity_stats_streak_subtitle_one) + "</p>";
        }
    html += "</div>";

    return html;
}

// Longest sitting, first and last play, most rewatched. Each returns an empty
// string when there is nothing to show (replies from before these existed, or
// too few plays), and the page leaves the card out.
function activitySittingCard(activity, spansYears) {
    var sitting = activity.longest_sitting;
    if(!sitting || sitting.plays < 2) {
        return "";
    }
    var dateOptions = spansYears ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' };

    var html = "<div class='status fact-panel'>";
        html += "<h3>" + activityText(functions.get_user_activity_stats_sitting_title, { sitting_duration: seconds_to_time(sitting.duration, false) }) + "</h3>";
        html += "<p>" + activityText(functions.get_user_activity_stats_sitting_subtitle, { sitting_plays: sitting.plays, sitting_date: activityDate(sitting.date, dateOptions) }) + "</p>";
    html += "</div>";

    return html;
}

function activityFirstLastCard(activity, spansYears) {
    if(!activity.first_play || !activity.first_play.title) {
        return "";
    }
    var dateOptions = { day: 'numeric', month: 'long', year: 'numeric' };

    var html = "<div class='status fact-panel'>";
        html += "<h3>" + activityText(functions.get_user_activity_stats_first_last_title, { first_title: activity.first_play.title }) + "</h3>";
        html += "<p>" + activityText(functions.get_user_activity_stats_first_last_subtitle, {
            first_date: activityDate(activity.first_play.date, dateOptions),
            last_title: activity.last_play.title,
            last_date: activityDate(activity.last_play.date, dateOptions)
        }) + "</p>";
    html += "</div>";

    return html;
}

function activityRewatchedCard(activity) {
    var rewatched = activity.most_rewatched;
    if(!rewatched || rewatched.plays < 2) {
        return "";
    }

    var html = "<div class='status fact-panel'>";
        html += "<h3>" + activityText(functions.get_user_activity_stats_rewatched_title, { rewatched_title: rewatched.title }) + "</h3>";
        html += "<p>" + activityText(functions.get_user_activity_stats_rewatched_subtitle, { rewatched_plays: rewatched.plays }) + "</p>";
    html += "</div>";

    return html;
}

function activityMonthsCard(activity, spansYears) {
    // With more than a year of months, label every third one and add the year.
    var labelOptions = spansYears ? { month: 'short', year: '2-digit' } : { month: 'short' };
    var titleOptions = spansYears ? { month: 'long', year: 'numeric' } : { month: 'long' };

    var items = activity.months.map(function(month, index) {
        return {
            label: !spansYears || index % 3 === 0 ? activityDate(month.month, labelOptions) : "",
            value: month.duration,
            title: activityDate(month.month, titleOptions) + ": " + seconds_to_time(month.duration, false),
            highlight: month.month === activity.busiest_month
        };
    });

    var html = "<div class='status fact-panel'>";
        html += "<h3>" + activityText(functions.get_user_activity_stats_months_title, { busiest_month: activityDate(activity.busiest_month, titleOptions) }) + "</h3>";
        html += activityBarChart(items);
    html += "</div>";

    return html;
}

function loadActivity() {
    var activity = results.user.user_activity.data;
    var spansYears = activity.months.length > 12;

    var text = "<div class='boks section' data-color='orangered'>";

        text += "<div class='boks3'>";
            text += "<h1>" + ReplaceStandardStrings(functions.get_user_activity_stats_title) + "</h1>";
        text += "</div>";

        text += "<div class='boks3'>";
            text += "<h2>" + activityText(functions.get_user_activity_stats_subtitle, { active_days: number_with_spaces(activity.active_days) }) + "</h2>";
        text += "</div>";

        text += "<div class='boks3'>";
            text += "<p>" + ReplaceStandardStrings(functions.get_user_activity_stats_subsubtitle) + "</p>";
        text += "</div>";

        text += "<div class='boks3'>";
            // A card is left out when its switch is off (older configs have no
            // switches, so only an explicit false hides one) or it has nothing to show.
            [
                ["busiest_day", function() { return activityBusiestDayCard(activity, spansYears); }],
                ["weekday", function() { return activityWeekdayCard(activity); }],
                ["streak", function() { return activityStreakCard(activity, spansYears); }],
                ["sitting", function() { return activitySittingCard(activity, spansYears); }],
                ["rewatched", function() { return activityRewatchedCard(activity); }],
                ["first_last", function() { return activityFirstLastCard(activity, spansYears); }],
                ["months", function() { return activityMonthsCard(activity, spansYears); }]
            ].forEach(function(card) {
                if(functions["get_user_activity_stats_show_" + card[0]] === false) {
                    return;
                }
                var html = card[1]();
                if(html !== "") {
                    text += "<div class='boks2'>" + html + "</div>";
                }
            });
        text += "</div>";

    text += "</div>";

    return text;
}

// TIME and CLOCK: the habits data split into its own cards. Both builders
// return "" when the reply has no plays (or is from before the split fields
// existed), and the card is skipped.
function activityTile(value, label) {
    return "<div class='status fact-panel stat-tile'>" +
        "<h3>" + escapeHtml(value) + "</h3>" +
        "<p>" + escapeHtml(label) + "</p>" +
    "</div>";
}

function activityPeakHour(hours) {
    if(!Array.isArray(hours) || Math.max.apply(null, hours) <= 0) {
        return -1;
    }
    return hours.indexOf(Math.max.apply(null, hours));
}

function loadTime() {
    var activity = results.user.user_activity.data;

    var tiles = "";
    [
        [activity.movie_duration, functions.get_user_activity_stats_time_movies],
        [activity.show_duration, functions.get_user_activity_stats_time_shows],
        [activity.music_duration, functions.get_user_activity_stats_time_music]
    ].forEach(function(tile) {
        if(tile[0] > 0) {
            tiles += "<div class='boks2'>" + activityTile(number_with_spaces(Math.round(tile[0] / 3600)) + " h", tile[1]) + "</div>";
        }
    });

    var text = "<div class='boks section' data-color='mango'>";
        text += "<div class='boks3'><h1>" + ReplaceStandardStrings(functions.get_user_activity_stats_time_title) + "</h1></div>";
        text += "<div class='boks3'><h2>" + activityText(functions.get_user_activity_stats_time_subtitle, { hours: number_with_spaces(Math.round(activity.total_duration / 3600)) }) + "</h2></div>";
        text += "<div class='boks3'><p>" + activityText(functions.get_user_activity_stats_time_subsubtitle, { active_days: number_with_spaces(activity.active_days) }) + "</p></div>";
        if(tiles !== "") {
            text += "<div class='boks3 stat-tiles'>" + tiles + "</div>";
        }
    text += "</div>";

    return text;
}

// BINGE: what the user's episodes say about how they watch. Each sentence is
// left out when the reply has no such habit (or is from before it existed).
function bingeSentences(activity) {
    var dateOptions = { day: 'numeric', month: 'long' };
    var sentences = [];
    var binge = activity.top_binge;
    if(binge && binge.title) {
        sentences.push(activityText(functions.get_user_activity_stats_binge_top, { episodes: binge.episodes, title: binge.title, date: activityDate(binge.date, dateOptions) }));
    }
    var comfort = activity.comfort_show;
    if(comfort && comfort.title) {
        sentences.push(activityText(functions.get_user_activity_stats_binge_comfort, { title: comfort.title, days: comfort.days }));
    }
    var pause = activity.longest_pause;
    if(pause && pause.title && pause.days > 1) {
        sentences.push(activityText(functions.get_user_activity_stats_binge_pause, { title: pause.title, days: pause.days, from: activityDate(pause.from, dateOptions), to: activityDate(pause.to, dateOptions) }));
    }
    return sentences;
}

function loadBinge() {
    var sentences = bingeSentences(results.user.user_activity.data);

    var text = "<div class='boks section' data-color='orangeyellow'>";
        text += "<div class='boks3'><h1>" + ReplaceStandardStrings(functions.get_user_activity_stats_binge_title) + "</h1></div>";
        text += "<div class='boks3'><h2>" + ReplaceStandardStrings(functions.get_user_activity_stats_binge_subtitle) + "</h2></div>";
        text += "<div class='boks3'>";
        sentences.forEach(function(sentence) {
            text += "<div class='boks2'><div class='status fact-panel'><p>" + sentence + "</p></div></div>";
        });
        text += "</div>";
    text += "</div>";

    return text;
}

// ALTER EGO: the top genres and the shows watched to the last episode. The
// genres come from metadata the server fetches in the background, so a first
// visit may show only part of it (the pending sentence says so).
function egoSentences(activity) {
    var sentences = [];
    var genres = activity.genres || [];
    if(genres.length > 0) {
        sentences.push(activityText(functions.get_user_activity_stats_ego_subtitle, { genre: genres[0].genre }));
        sentences.push(activityText(functions.get_user_activity_stats_ego_genres, { genres: genres.map(function(genre) { return genre.genre; }).join(", ") }));
    }
    var finished = activity.finished_shows;
    if(finished && finished.count > 0) {
        sentences.push(activityText(functions.get_user_activity_stats_ego_finished, { count: finished.count, titles: finished.titles.join(", ") }));
    }
    return sentences;
}

function loadEgo() {
    var activity = results.user.user_activity.data;
    var sentences = egoSentences(activity);
    if(!activity.genres_complete) {
        sentences.push(ReplaceStandardStrings(functions.get_user_activity_stats_ego_pending));
    }

    var text = "<div class='boks section' data-color='orangered'>";
        text += "<div class='boks3'><h1>" + ReplaceStandardStrings(functions.get_user_activity_stats_ego_title) + "</h1></div>";
        text += "<div class='boks3'>";
        sentences.forEach(function(sentence) {
            text += "<div class='boks2'><div class='status fact-panel'><p>" + sentence + "</p></div></div>";
        });
        text += "</div>";
    text += "</div>";

    return text;
}

function loadClock() {
    var activity = results.user.user_activity.data;

    var tiles = "";
    [
        [activityPeakHour(activity.movie_hour_duration), functions.get_user_activity_stats_clock_movie],
        [activityPeakHour(activity.show_hour_duration), functions.get_user_activity_stats_clock_show]
    ].forEach(function(tile) {
        if(tile[0] >= 0) {
            tiles += "<div class='boks2'>" + activityTile(activityHour(tile[0]), tile[1]) + "</div>";
        }
    });

    var text = "<div class='boks section' data-color='pistach'>";
        text += "<div class='boks3'><h1>" + ReplaceStandardStrings(functions.get_user_activity_stats_clock_title) + "</h1></div>";
        text += "<div class='boks3'><h2>" + activityText(functions.get_user_activity_stats_clock_subtitle, { peak_hour: activityHour(activity.peak_hour) }) + "</h2></div>";
        if(tiles !== "") {
            text += "<div class='boks3 stat-tiles'>" + tiles + "</div>";
        }
        if(functions.get_user_activity_stats_show_personality !== false) {
            text += "<div class='boks3'><div class='boks2'>" + activityPersonalityCard(activity) + "</div></div>";
        }
    text += "</div>";

    return text;
}

//SEERR (the user's requests)
// Time between two events, given in hours by the server.
function seerrDuration(hours) {
    return seconds_to_time(Math.max(hours, 1) * 3600, false);
}

// Each card returns "" when there is nothing to show, and the page leaves it out.
function seerrOverviewCard(seerr) {
    if(functions.seerr_stats_show_overview === false) {
        return "";
    }
    return "<div class='status fact-panel'>" +
        "<h3>" + activityText(functions.seerr_stats_overview_title, { total: number_with_spaces(seerr.total) }) + "</h3>" +
        "<p>" + activityText(functions.seerr_stats_overview_subtitle, { movies: number_with_spaces(seerr.movies), shows: number_with_spaces(seerr.shows), four_k: number_with_spaces(seerr.four_k) }) + "</p>" +
    "</div>";
}

function seerrOthersCard(seerr) {
    if(functions.seerr_stats_show_others === false || seerr.others_plays < 1) {
        return "";
    }
    return "<div class='status fact-panel'>" +
        "<h3>" + ReplaceStandardStrings(functions.seerr_stats_others_title) + "</h3>" +
        "<p>" + activityText(functions.seerr_stats_others_subtitle, {
            others_plays: number_with_spaces(seerr.others_plays),
            others_viewers: number_with_spaces(seerr.others_viewers),
            top_title: seerr.top_request.title,
            top_plays: number_with_spaces(seerr.top_request.value)
        }) + "</p>" +
    "</div>";
}

function seerrSpeedCard(seerr) {
    if(functions.seerr_stats_show_speed === false || !seerr.fastest_watch.title) {
        return "";
    }
    var html = "<div class='status fact-panel'>";
        html += "<h3>" + ReplaceStandardStrings(functions.seerr_stats_speed_title) + "</h3>";
        html += "<p>" + activityText(functions.seerr_stats_speed_fastest, { title: seerr.fastest_watch.title, time: seerrDuration(seerr.fastest_watch.value) }) + "</p>";
        if(seerr.slowest_watch.title && seerr.slowest_watch.title !== seerr.fastest_watch.title) {
            html += "<p>" + activityText(functions.seerr_stats_speed_slowest, { title: seerr.slowest_watch.title, time: seerrDuration(seerr.slowest_watch.value) }) + "</p>";
        }
    html += "</div>";
    return html;
}

function seerrUnwatchedCard(seerr) {
    if(functions.seerr_stats_show_unwatched === false || seerr.unwatched < 1) {
        return "";
    }
    return "<div class='status fact-panel'>" +
        "<h3>" + ReplaceStandardStrings(functions.seerr_stats_unwatched_title) + "</h3>" +
        "<p>" + activityText(functions.seerr_stats_unwatched_subtitle, {
            unwatched: number_with_spaces(seerr.unwatched),
            title: seerr.longest_unwatched.title,
            days: number_with_spaces(seerr.longest_unwatched.value)
        }) + "</p>" +
    "</div>";
}

// Share of the approved requests that someone played afterwards.
function seerrRealityCard(seerr) {
    if(functions.seerr_stats_show_reality === false || seerr.approved < 1) {
        return "";
    }
    var played = Math.max(seerr.approved - seerr.unwatched, 0);
    return "<div class='status fact-panel'>" +
        "<h3>" + ReplaceStandardStrings(functions.seerr_stats_reality_title) + "</h3>" +
        "<p>" + activityText(functions.seerr_stats_reality_subtitle, { percent: Math.round(played / seerr.approved * 100) + "%" }) + "</p>" +
    "</div>";
}

function seerrHabitCard(seerr) {
    if(functions.seerr_stats_show_habit === false || seerr.busiest_hour < 0 || seerr.busiest_weekday < 0) {
        return "";
    }
    // The server counts weekdays from Sunday, activityWeekday from Monday.
    return "<div class='status fact-panel'>" +
        "<h3>" + ReplaceStandardStrings(functions.seerr_stats_habit_title) + "</h3>" +
        "<p>" + activityText(functions.seerr_stats_habit_subtitle, {
            weekday: activityWeekday((seerr.busiest_weekday + 6) % 7, 'long'),
            hour: activityHour(seerr.busiest_hour)
        }) + "</p>" +
    "</div>";
}

function seerrStatusCard(seerr) {
    if(functions.seerr_stats_show_status === false || seerr.declined < 1 && seerr.pending < 1) {
        return "";
    }
    var html = "<div class='status fact-panel'>";
        html += "<h3>" + ReplaceStandardStrings(functions.seerr_stats_status_title) + "</h3>";
        html += "<p>" + activityText(functions.seerr_stats_status_subtitle, { declined: number_with_spaces(seerr.declined), pending: number_with_spaces(seerr.pending) }) + "</p>";
        if(seerr.longest_pending.title) {
            html += "<p>" + activityText(functions.seerr_stats_status_pending, { title: seerr.longest_pending.title, days: number_with_spaces(seerr.longest_pending.value) }) + "</p>";
        }
    html += "</div>";
    return html;
}

function seerrBingerCard(seerr) {
    if(functions.seerr_stats_show_binger === false || seerr.season_binger.value < 2) {
        return "";
    }
    return "<div class='status fact-panel'>" +
        "<h3>" + ReplaceStandardStrings(functions.seerr_stats_binger_title) + "</h3>" +
        "<p>" + activityText(functions.seerr_stats_binger_subtitle, { title: seerr.season_binger.title, seasons: number_with_spaces(seerr.season_binger.value) }) + "</p>" +
    "</div>";
}

function loadSeerr() {
    var seerr = results.seerr;
    var cards = [seerrOverviewCard(seerr), seerrOthersCard(seerr), seerrSpeedCard(seerr), seerrUnwatchedCard(seerr), seerrRealityCard(seerr), seerrHabitCard(seerr), seerrStatusCard(seerr), seerrBingerCard(seerr)].filter(function(card) {
        return card !== "";
    });

    // Every card switched off or empty: leave the whole section out.
    if(cards.length === 0) {
        return "";
    }

    var text = "<div class='boks section' data-color='orangeyellow'>";

        text += "<div class='boks3'>";
            text += "<h1>" + ReplaceStandardStrings(functions.seerr_stats_title) + "</h1>";
        text += "</div>";

        text += "<div class='boks3'>";
            text += "<h2>" + ReplaceStandardStrings(functions.seerr_stats_subtitle) + "</h2>";
        text += "</div>";

        if(functions.seerr_stats_subsubtitle) {
            text += "<div class='boks3'>";
                text += "<p>" + ReplaceStandardStrings(functions.seerr_stats_subsubtitle) + "</p>";
            text += "</div>";
        }

        text += "<div class='boks3'>";
            cards.forEach(function(card) {
                text += "<div class='boks2'>" + card + "</div>";
            });
        text += "</div>";

    text += "</div>";

    return text;
}

//TOP USERS
function load_users() {
    var text = "";

    text += "<div class='boks section' data-color='pistach'>";
        text += "<h1>" + ReplaceStandardStrings(functions.get_year_stats_title) + "</h1>";
        text += "<h2>" + ReplaceStandardStrings(functions.get_year_stats_subtitle) + "</h2>";
        text += "<p>" + ReplaceStandardStrings(functions.get_year_stats_subsubtitle) + "</p>";

        text += "<div class='boks3'>";

            if(functions.get_year_stats_leaderboard) {

                text += "<div class='boks2'>";

                    if(functions.stats_order_by_plays !== false && functions.stats_order_by_duration !== false) {
                        register_top_list_sort('year_stats_year_users_button', { names: true, plays: function() { return results.year_stats.year_users.data.users_plays; }, duration: function() { return results.year_stats.year_users.data.users_duration; }, title: 'Top users', div_id: 'year_stats_year_users' });
                        text += buttonHtml({label: functions.wrapperr_sort_plays, icon: "tweak.svg", id: "year_stats_year_users_button", action: "sort_top_list", className: "btn-compact"});
                    }
                    
                    if(functions.stats_order_by_duration !== false) {
                        text += top_list_names(results.year_stats.year_users.data.users_duration, functions.get_year_stats_leaderboard_title, 'year_stats_year_users');
                    } else {
                        text += top_list_names(results.year_stats.year_users.data.users_plays, functions.get_year_stats_leaderboard_title, 'year_stats_year_users');
                    }

                text += "</div>";

                var users = results.year_stats.year_users.data;
                if(users.user_rank > 0 && users.user_count > 1 && functions.get_user_activity_stats_rank) {
                    text += "<div class='boks2'><div class='status fact-panel'><p>" + activityText(functions.get_user_activity_stats_rank, { rank: "#" + users.user_rank, users: users.user_count }) + "</p></div></div>";
                }

                if(users.hidden_gem && users.hidden_gem.title && functions.get_user_activity_stats_hidden_gem) {
                    text += "<div class='boks2'><div class='status fact-panel'><p>" + activityText(functions.get_user_activity_stats_hidden_gem, { title: users.hidden_gem.title, plays: users.hidden_gem.plays }) + "</p></div></div>";
                }

                var time_movies = seconds_to_time(results.year_stats.year_movies.data.movie_duration, false);
                var time_shows = seconds_to_time(results.year_stats.year_shows.data.show_duration, false);
                var time_artists = seconds_to_time(results.year_stats.year_music.data.music_duration, false);
				var function_sum = 0;
                var time = 0;

                text += "<div class='boks2'>";
                    text += "<div class='status fact-panel'>";
                        text += "<div class='stats'>";

                            if(functions.get_year_stats_movies && results.year_stats.year_movies.data.movie_plays > 0) {
                                text += ReplaceStandardStrings(functions.get_year_stats_movies_duration_title).replaceAll('{movie_duration_sum}', '<b>' + escapeHtml(time_movies) + '</b>');
                                text += "<br><br>";
								function_sum += 1;
                                time += results.year_stats.year_movies.data.movie_duration;
                            }

                            if(functions.get_year_stats_shows && results.year_stats.year_shows.data.show_plays > 0) {
                                text += ReplaceStandardStrings(functions.get_year_stats_shows_duration_title).replaceAll('{show_duration_sum}', '<b>' + escapeHtml(time_shows) + '</b>');
                                text += "<br><br>";
								function_sum += 1;
                                time += results.year_stats.year_shows.data.show_duration;
                            }

                            if(functions.get_year_stats_music && results.year_stats.year_music.data.music_plays > 0) {
                                text += ReplaceStandardStrings(functions.get_year_stats_music_duration_title).replaceAll('{music_duration_sum}', '<b>' + escapeHtml(time_artists) + '</b>');
                                text += "<br><br>";
								function_sum += 1;
                                time += results.year_stats.year_music.data.music_duration;
                            }

                            if(function_sum > 1) {
                                var time_all = seconds_to_time(Math.floor(time), false);
                                text += ReplaceStandardStrings(functions.get_year_stats_duration_sum_title).replaceAll('{all_duration_sum}', '<b>' + escapeHtml(time_all) + '</b>');
                            }

                            text += '<img src="assets/img/home.svg" class="illustration" alt="">';

                        text += "</div>";
                    text += "</div>";
                text += "</div>";

            }

        text += "</div>";
        text += "<div class='boks3'>";

            if(functions.get_year_stats_movies && results.year_stats.year_movies.data.movie_plays > 0) {
                text += "<div class='boks2'>";

                    if(functions.stats_order_by_plays !== false && functions.stats_order_by_duration !== false) {
                        register_top_list_sort('year_stats_year_movies_button', { plays: function() { return results.year_stats.year_movies.data.movies_plays; }, duration: function() { return results.year_stats.year_movies.data.movies_duration; }, title: 'Top movies', music: false, show: false, year: true, div_id: 'year_stats_year_movies' });
                        text += buttonHtml({label: functions.wrapperr_sort_plays, icon: "tweak.svg", id: "year_stats_year_movies_button", action: "sort_top_list", className: "btn-compact"});
                    }

                    if(functions.stats_order_by_duration !== false) {
                        text += top_list(results.year_stats.year_movies.data.movies_duration, functions.get_year_stats_movies_title, false, false, true, 'year_stats_year_movies');
                    } else {
                        text += top_list(results.year_stats.year_movies.data.movies_plays, functions.get_year_stats_movies_title, false, false, true, 'year_stats_year_movies');
                    }

                text += "</div>";
            }

            if(functions.get_year_stats_shows && results.year_stats.year_shows.data.show_plays > 0) {
                text += "<div class='boks2'>";

                    if(functions.stats_order_by_plays !== false && functions.stats_order_by_duration !== false) {
                        register_top_list_sort('year_stats_year_shows_button', { plays: function() { return results.year_stats.year_shows.data.shows_plays; }, duration: function() { return results.year_stats.year_shows.data.shows_duration; }, title: 'Top shows', music: false, show: true, year: false, div_id: 'year_stats_year_shows' });
                        text += buttonHtml({label: functions.wrapperr_sort_plays, icon: "tweak.svg", id: "year_stats_year_shows_button", action: "sort_top_list", className: "btn-compact"});
                    }
                    
                    if(functions.stats_order_by_duration !== false) {
                        text += top_list(results.year_stats.year_shows.data.shows_duration, functions.get_year_stats_shows_title, false, true, false, 'year_stats_year_shows');
                    } else {
                        text += top_list(results.year_stats.year_shows.data.shows_plays, functions.get_year_stats_shows_title, false, true, false, 'year_stats_year_shows');
                    }

                text += "</div>";
            }

            if(functions.get_year_stats_music && results.year_stats.year_music.data.music_plays > 0) {
                text += "<div class='boks2'>";

                    if(functions.stats_order_by_plays !== false && functions.stats_order_by_duration !== false) {
                        register_top_list_sort('year_stats_year_music_button', { plays: function() { return results.year_stats.year_music.data.artists_plays; }, duration: function() { return results.year_stats.year_music.data.artists_duration; }, title: 'Top artists', music: 'artist', show: false, year: false, div_id: 'year_stats_year_music' });
                        text += buttonHtml({label: functions.wrapperr_sort_plays, icon: "tweak.svg", id: "year_stats_year_music_button", action: "sort_top_list", className: "btn-compact"});
                    }
                    
                    if(functions.stats_order_by_duration !== false) {
                        text += top_list(results.year_stats.year_music.data.artists_duration, functions.get_year_stats_music_title, "artist", false, false, 'year_stats_year_music');
                    } else {
                        text += top_list(results.year_stats.year_music.data.artists_plays, functions.get_year_stats_music_title, "artist", false, false, 'year_stats_year_music');
                    }
                
                text += "</div>";
            }

        text += "</div>";
    text += "</div>";

    return text;
}

//Outro
function load_outro() {
    var text = "";

    text += "<div class='boks section section-bookend' data-color='charcoal'>";
        text += "<div class='boks3'>";
            
            text += "<div class='boks2 bookend-text'>";
                text += '<img src="assets/img/new-years.svg" class="illustration-full" alt="">';
            text += "</div>";

            text += "<div class='boks2 bookend-text'>";
                text += "<h1>" + ReplaceStandardStrings(functions.stats_outro_title) + "</h1>";
                text += "<h2>" + ReplaceStandardStrings(functions.stats_outro_subtitle) + "</h2>";
            text += "</div>";
        
        text += "</div>";
        text += "<div class='boks3'>";

            text += "<div class='boks2 section-actions'>";

            text += "<div class='form-group' id='share_card_div'>";
                text += buttonHtml({label: pageText("wrapperr_share_card"), icon: "share.svg", id: "share_card_button", action: "save_share_card"});
                text += "<div class='form-message' id='share_card_button_message'></div>";
            text += "</div>";

            if(!link_mode && functions.create_share_links) {

                text += "<div class='form-group' id='share_wrapped_div'>";
                    text += buttonHtml({label: pageText("wrapperr_share_button"), icon: "share.svg", id: "share_wrapped_button", action: "create_wrapped_link"});
                    text += "<div class='form-message' id='share_wrapped_button_message'></div>";
                text += "</div>";

                text += shareLinkHtml('wrapped_link', functions.plex_auth ? 'delete_new_link_user' : '');

            }

                var url_home = window.location.href.split('?')[0];

                text += "<div class='form-group' id='return_home_div'>";
                    text += buttonHtml({label: pageText("wrapperr_return"), icon: "restart.svg", id: "return_home_button", action: "go_to", data: {href: url_home}});
                text += "</div>";

            text += "</div>";

        text += "</div>";
    text += "</div>";

    return text;
}

function create_wrapped_link() {

    document.getElementById("share_wrapped_button").disabled = true;

    // The server builds the shared statistics again and adds its own page
    // text, so only the user is sent.
    wrapped_form = {
                        "data" : {
                            "user" : {
                                "id" : results.user.id,
                                "name" : results.user.name
                            }
                        }
                    };

    var wrapped_data = JSON.stringify(wrapped_form);

    // Debug lines
    // console.log(wrapped_data);
    // return;
    
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
    if (this.readyState == 4) {
        try {
            var result= JSON.parse(this.responseText);
        } catch(error) {
            showFormMessage('share_wrapped_button_message', pageText('wrapperr_api_error'), 'error');
            console.log('Error: ' + error);
            console.log(this.responseText);
            document.getElementById("share_wrapped_button").disabled = false;
            return;
        }

        if(result.error) {
            showFormMessage('share_wrapped_button_message', result.error, 'error');
            document.getElementById("share_wrapped_button").disabled = false;

        } else {
            showFormMessage('share_wrapped_button_message', '');
            showShareLink('wrapped_link', window.location.href.split('?')[0] + '?hash=' + result.data);

            document.getElementById("share_wrapped_button").disabled = true;
        }
    }
    };
    xhttp.withCredentials = true;
    xhttp.open("post", api_url + "create/share-link");
    xhttp.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
    xhttp.send(wrapped_data);
}

//Converting seconds to time in string
var seconds_in_day = 86400;
var seconds_in_hour = 3600;
var seconds_in_minute = 60;

function seconds_to_time(seconds, comma) {

    if(seconds >= seconds_in_day) {
        var time = seconds_to_days(seconds, comma, functions);
    } else if(seconds >= seconds_in_hour) {
        var time = seconds_to_hours(seconds, comma, functions);
    } else if(seconds >= seconds_in_minute) {
        var time = seconds_to_minutes(seconds, comma, functions);
    } else {
        var time = seconds_to_seconds(seconds, functions);
    }

    return time;
}

function delete_new_link_user() {

    if(!confirm(pageText('wrapperr_share_link_delete_confirm'))) {
        return;
    }

    cookie_form = {};
    var cookie_data = JSON.stringify(cookie_form);

    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4 && this.status == 200) {

            try {
                var result= JSON.parse(this.responseText);
            } catch(error) {
                console.log('Failed to parse Wrapperr response. Response: ' + this.responseText)
                showFormMessage('wrapped_link_message', pageText('wrapperr_api_error'), 'error');
                return;
            }
            
            if(!result.error) {
                showShareLink('wrapped_link', '');

                document.getElementById("share_wrapped_button").disabled = false;
            } else {
                showFormMessage('wrapped_link_message', result.error, 'error');
            }

        }
    };
    xhttp.withCredentials = true;
    xhttp.open("post", api_url + "delete/user-share-link");
    xhttp.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
    xhttp.send(cookie_data);
    return;
}

// Change the background color to match the stats section in view.
function update_background_color() {
    // The story shell sets the colour itself (storyCards.js).
    if(!loaded || document.body.classList.contains('story')) {
        return;
    }

    // Change 33% earlier than the scroll position so the colour is there when
    // the section arrives.
    var scroll = window.scrollY + (window.innerHeight / 3);
    var body = document.body;

    document.querySelectorAll('.boks').forEach(function(panel) {
        var top = panel.offsetTop;
        if(top <= scroll && top + panel.offsetHeight > scroll) {
            Array.prototype.slice.call(body.classList).forEach(function(name) {
                if(name.indexOf('color-') === 0) {
                    body.classList.remove(name);
                }
            });
            body.classList.add('color-' + panel.getAttribute('data-color'));
        }
    });
}

window.addEventListener('scroll', update_background_color);

// Hovering a bar of the decade chart highlights it and shows its tooltip.
function decade_bar_hover(event, entering) {
    var bar = event.target.closest('[data-highlight-color]');
    if(!bar || bar.contains(event.relatedTarget)) {
        return;
    }
    bar.style.background = bar.getAttribute(entering ? 'data-highlight-color' : 'data-bar-color');
    bar.style.transform = entering ? 'scaleY(1.1)' : 'scaleY(1)';
    var tooltip = bar.querySelector('.tooltip');
    if(tooltip) {
        tooltip.classList.toggle('tooltip-visible', entering);
    }
}

document.addEventListener('mouseover', function(event) { decade_bar_hover(event, true); });
document.addEventListener('mouseout', function(event) { decade_bar_hover(event, false); });

// Poster images that fail to load are retried (error events do not bubble,
// so this listens in the capture phase).
document.addEventListener('error', function(event) {
    var img = event.target;
    if(img && img.tagName === 'IMG' && img.hasAttribute('data-poster-hash')) {
        handlePosterError(img);
    }
}, true);

registerActions({
    sort_top_list: function(button) { sort_top_list(button); },
    create_wrapped_link: function() { create_wrapped_link(); },
    save_share_card: function() { saveShareCard(); },
    delete_new_link_user: function() { delete_new_link_user(); }
});

  // Returns HTML: the text and every value placed into it are escaped.
  function ReplaceStandardStrings(string) {

    var currentTime = new Date()

    string = escapeHtml(string)

    try {
        string = string.replaceAll('{track_count}', number_with_spaces(results.user.user_music.data.track_plays))
    } catch (e) {
        console.log('{track_count} replace failed')
    }

    try {
        string = string.replaceAll('{movie_count}', number_with_spaces(results.user.user_movies.data.movie_plays))
    } catch (e) {
        console.log('{movie_count} replace failed')
    }

    try {
        string = string.replaceAll('{show_count}', number_with_spaces(results.user.user_shows.data.show_plays))
    } catch (e) {
        console.log('{show_count} replace failed')
    }

    try {
        var username = results.user.name
        if(results.user.friendlyname !== "") {
            username = results.user.friendlyname
        }
        string = string.replaceAll('{user}', escapeHtml(username))
    } catch (e) {
        console.log('{user} replace failed')
    }

    try {
        string = string.replaceAll('{username}', escapeHtml(results.user.name))
    } catch (e) {
        console.log('{username} replace failed')
    }

    try {
        string = string.replaceAll('{user_id}', escapeHtml(results.user.id))
    } catch (e) {
        console.log('{user_id} replace failed')
    }

    try {
        string = string.replaceAll('{wrapperr_version}', escapeHtml(wrapperr_version))
    } catch (e) {
        console.log('{wrapperr_version} replace failed')
    }

    try {
        string = string.replaceAll('{application_name}', escapeHtml(application_name))
    } catch (e) {
        console.log('{application_name} replace failed')
    }

    try {
        const splits = results.date.split('-');
        string = string.replaceAll('{current_year}', escapeHtml(splits[0]))
    } catch (e) {
        console.log('{current_year} replace failed')
    }

    try {
        string = string.replaceAll('{current_date}', escapeHtml(results.date))
    } catch (e) {
        console.log('{current_date} replace failed')
    }

    return string

  }

