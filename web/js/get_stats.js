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
        html = html.replaceAll('{' + key + '}', function() { return '<b>' + escapeHtml(values[key]) + '</b>'; });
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

function activityPeakHour(hours) {
    if(!Array.isArray(hours) || Math.max.apply(null, hours) <= 0) {
        return -1;
    }
    return hours.indexOf(Math.max.apply(null, hours));
}

//SEERR (the user's requests)
// Time between two events, given in hours by the server.
function seerrDuration(hours) {
    return seconds_to_time(Math.max(hours, 1) * 3600, false);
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

// Poster images that fail to load are retried (error events do not bubble,
// so this listens in the capture phase).
document.addEventListener('error', function(event) {
    var img = event.target;
    if(img && img.tagName === 'IMG' && img.hasAttribute('data-poster-hash')) {
        handlePosterError(img);
    }
}, true);

registerActions({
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
        string = string.replaceAll('{user}', function() { return escapeHtml(username); })
    } catch (e) {
        console.log('{user} replace failed')
    }

    try {
        string = string.replaceAll('{username}', function() { return escapeHtml(results.user.name); })
    } catch (e) {
        console.log('{username} replace failed')
    }

    try {
        string = string.replaceAll('{user_id}', function() { return escapeHtml(results.user.id); })
    } catch (e) {
        console.log('{user_id} replace failed')
    }

    try {
        string = string.replaceAll('{wrapperr_version}', function() { return escapeHtml(wrapperr_version); })
    } catch (e) {
        console.log('{wrapperr_version} replace failed')
    }

    try {
        string = string.replaceAll('{application_name}', function() { return escapeHtml(application_name); })
    } catch (e) {
        console.log('{application_name} replace failed')
    }

    try {
        const splits = results.date.split('-');
        string = string.replaceAll('{current_year}', function() { return escapeHtml(splits[0]); })
    } catch (e) {
        console.log('{current_year} replace failed')
    }

    try {
        string = string.replaceAll('{current_date}', function() { return escapeHtml(results.date); })
    } catch (e) {
        console.log('{current_date} replace failed')
    }

    return string

  }

