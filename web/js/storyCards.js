// The wrapped page as a deck of cards (STYLE_GUIDE.md §4.1). Each card is one
// full-screen slide with the colour of its section; the viewer steps through
// them with the Next and Back buttons, the progress bar, the arrow keys or a
// swipe. A card is an entry of storyCards: it says when it applies and builds
// its slide as one `.boks.section` element (a string of HTML, with every
// untrusted value already escaped by the builder).
//
// Adding a card is adding an entry here and a builder that returns its HTML.

// The time, clock and habits cards all read the user's activity numbers.
function hasActivity() {
    var activity = results.user.user_activity;
    return functions.get_user_activity_stats && activity && !activity.error && activity.data.total_plays > 0;
}

var storyCards = [
    {
        id: "intro",
        enabled: function() { return true; },
        build: function() { return cardIntro(); }
    },
    {
        id: "time",
        enabled: function() { return hasActivity(); },
        build: function() { return cardTime(); }
    },
    {
        id: "movies",
        enabled: function() { return !results.user.user_movies.error && functions.get_user_movie_stats && results.user.user_movies.data.movie_plays > 0; },
        build: function() { return cardMovies(); }
    },
    {
        id: "shows",
        enabled: function() { return !results.user.user_shows.error && functions.get_user_show_stats && results.user.user_shows.data.show_plays > 0; },
        build: function() { return cardShows(); }
    },
    {
        id: "music",
        enabled: function() { return !results.user.user_music.error && functions.get_user_music_stats && results.user.user_music.data.track_plays > 0; },
        build: function() { return cardMusic(); }
    },
    {
        id: "clock",
        enabled: function() { return hasActivity(); },
        build: function() { return cardClock(); }
    },
    {
        id: "habits",
        enabled: function() { return hasActivity(); },
        build: function() { return cardHabits(); }
    },
    {
        id: "ego",
        enabled: function() { return hasActivity() && (results.user.user_activity.data.genres || []).length > 0; },
        build: function() { return cardEgo(); }
    },
    {
        id: "requests",
        enabled: function() { return results.seerr && results.seerr.available && results.seerr.total > 0; },
        build: function() { return cardRequests(); }
    },
    {
        id: "server",
        enabled: function() {
            return !results.year_stats.error && (functions.get_year_stats_movies || functions.get_year_stats_shows || functions.get_year_stats_music);
        },
        build: function() { return cardServer(); }
    },
    {
        id: "outro",
        enabled: function() { return true; },
        build: function() { return cardOutro(); }
    }
];

// storyDeck is the cards in the order the admin chose (functions.deck, a list
// of {id, enabled}), without the ones switched off. A card the deck does not
// list yet (a share link made before it existed) comes after the listed ones.
function storyDeck() {
    var deck = Array.isArray(functions.deck) ? functions.deck : [];
    var byId = {};
    storyCards.forEach(function(card) { byId[card.id] = card; });

    var shown = [];
    var listed = {};
    deck.forEach(function(entry) {
        if(!entry || !byId[entry.id] || listed[entry.id]) {
            return;
        }
        listed[entry.id] = true;
        if(entry.enabled !== false) {
            shown.push(byId[entry.id]);
        }
    });
    storyCards.forEach(function(card) {
        if(!listed[card.id]) {
            shown.push(card);
        }
    });
    return shown;
}

var storySlides = [];
var storyIndex = 0;

// renderStory builds the slides of every card that applies and shows the first.
// A builder may return "" when it finds nothing to show: the card is skipped.
function renderStory() {
    var html = "";
    storyDeck().forEach(function(card) {
        if(card.enabled()) {
            html += card.build() || "";
        }
    });

    var container = document.getElementById("search_results");
    container.innerHTML = html;
    document.body.classList.add("story");

    storySlides = Array.prototype.slice.call(container.querySelectorAll(":scope > .boks"));
    storySlides.forEach(function(slide) {
        slide.classList.add("story-slide");
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "slide");
        slide.setAttribute("tabindex", "-1");
        if(!slide.hasAttribute("data-kicker")) {
            var heading = slide.querySelector("h1");
            slide.setAttribute("data-kicker", heading ? heading.textContent : "");
        }
    });

    storyBuildChrome();
    storyGoTo(0, false);
}

function storyBuildChrome() {
    var old = document.getElementById("story_chrome");
    if(old) {
        old.remove();
    }

    var segments = "";
    storySlides.forEach(function(slide, index) {
        segments += "<button type='button' class='story-seg' data-action='story_goto' data-index='" + index + "' aria-label='" + (index + 1) + " / " + storySlides.length + "'></button>";
    });

    var html = "<div class='story-top'>";
        html += "<div class='story-progress'>" + segments + "</div>";
        html += "<div class='story-meta'><span id='story_kicker'></span><span id='story_counter'></span></div>";
    html += "</div>";
    html += "<div class='story-nav'>";
        html += buttonHtml({label: pageText("wrapperr_story_previous"), icon: "arrow-left.svg", id: "story_previous", action: "story_previous", type: "button"});
        html += buttonHtml({label: pageText("wrapperr_story_next"), icon: "arrow-right.svg", id: "story_next", action: "story_next", type: "button"});
    html += "</div>";

    var chrome = document.createElement("div");
    chrome.id = "story_chrome";
    chrome.innerHTML = html;
    document.body.appendChild(chrome);
}

// storyGoTo shows the slide at index. Moving by a button or key puts focus on
// the new slide so a screen reader starts reading there; the first slide is
// shown without taking focus.
function storyGoTo(index, moveFocus) {
    if(storySlides.length === 0) {
        return;
    }
    index = Math.max(0, Math.min(storySlides.length - 1, index));
    storyIndex = index;

    storySlides.forEach(function(slide, position) {
        slide.classList.toggle("story-slide-active", position === index);
    });
    var slide = storySlides[index];
    slide.scrollTop = 0;
    if(moveFocus) {
        slide.focus({preventScroll: true});
    }

    // The page background follows the card's colour (theme backdrops and the
    // classic body colours both key off body.color-*).
    Array.prototype.slice.call(document.body.classList).forEach(function(name) {
        if(name.indexOf("color-") === 0) {
            document.body.classList.remove(name);
        }
    });
    document.body.classList.add("color-" + slide.getAttribute("data-color"));
    // Themes that give every card its own colours key off this.
    document.body.setAttribute("data-card", slide.getAttribute("data-card") || "");

    document.getElementById("story_kicker").textContent = slide.getAttribute("data-kicker");
    document.getElementById("story_counter").textContent = storyPad(index + 1) + " / " + storyPad(storySlides.length);

    var segments = document.querySelectorAll(".story-seg");
    segments.forEach(function(segment, position) {
        segment.classList.toggle("story-seg-done", position <= index);
        if(position === index) {
            segment.setAttribute("aria-current", "step");
        } else {
            segment.removeAttribute("aria-current");
        }
    });

    document.getElementById("story_previous").disabled = index === 0;
    document.getElementById("story_next").disabled = index === storySlides.length - 1;
}

function storyPad(number) {
    return (number < 10 ? "0" : "") + number;
}

function storyStep(direction) {
    storyGoTo(storyIndex + direction, true);
}

registerActions({
    story_next: function() { storyStep(1); },
    story_previous: function() { storyStep(-1); },
    story_goto: function(button) { storyGoTo(parseInt(button.getAttribute("data-index"), 10), true); }
});

// Arrow keys step through the deck, except while typing or on a control that
// uses them itself.
document.addEventListener("keydown", function(event) {
    if(!document.body.classList.contains("story") || event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }
    var tag = event.target && event.target.tagName;
    if(tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        return;
    }
    if(event.key === "ArrowRight") {
        storyStep(1);
    } else if(event.key === "ArrowLeft") {
        storyStep(-1);
    }
});

// A swipe sideways steps too. Mostly vertical moves are the slide scrolling.
var storyTouchStart = null;

document.addEventListener("touchstart", function(event) {
    if(!document.body.classList.contains("story") || event.touches.length !== 1) {
        storyTouchStart = null;
        return;
    }
    storyTouchStart = {x: event.touches[0].clientX, y: event.touches[0].clientY};
}, {passive: true});

document.addEventListener("touchend", function(event) {
    if(!storyTouchStart || event.changedTouches.length !== 1) {
        return;
    }
    var dx = event.changedTouches[0].clientX - storyTouchStart.x;
    var dy = event.changedTouches[0].clientY - storyTouchStart.y;
    storyTouchStart = null;
    if(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        storyStep(dx < 0 ? 1 : -1);
    }
}, {passive: true});
