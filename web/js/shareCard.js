// The share card: a picture of the user's highlights to post somewhere. It is
// drawn on a canvas in the browser from the statistics already on the page, so
// nothing is sent to the server and no extra permission is needed.

var SHARE_CARD_WIDTH = 1080;
var SHARE_CARD_HEIGHT = 1350;

// The look of the classic card: the flat palette of STYLE_GUIDE.md §2.1, with
// a stripe in the colours of the page's sections. A theme changes any of it
// with the --theme-share-* variables (see shareCardStyle).
var SHARE_CARD_DEFAULTS = {
    background: ['#414141'],
    stripes: ['#F94144', '#F3722C', '#F8961E', '#F9C74F', '#90BE6D', '#43AA8B', '#577590'],
    accent: '#F9C74F',
    text: '#f1f1f1',
    muted: '#d3d3d3',
    font: 'Roboto, sans-serif'
};

// Splits "a, rgba(1, 2, 3, 0.5), b" at the commas outside parentheses.
function shareCardList(value) {
    var items = [];
    var depth = 0;
    var current = '';
    for(var i = 0; i < value.length; i++) {
        var character = value[i];
        if(character === '(') { depth++; }
        if(character === ')') { depth--; }
        if(character === ',' && depth === 0) {
            items.push(current.trim());
            current = '';
        } else {
            current += character;
        }
    }
    items.push(current.trim());
    return items.filter(function(item) { return item !== ''; });
}

// The look of the card: the --theme-share-* variables of the active theme
// (themes/README.md), and the defaults above for what it does not set.
//   --theme-share-bg       one colour, or several for a diagonal gradient
//   --theme-share-stripes  the colours of the band on top; "none" for no band
//   --theme-share-accent, --theme-share-text, --theme-share-muted
//   --theme-share-font     falls back to --theme-font
function shareCardStyle() {
    var computed = window.getComputedStyle(document.body);
    var read = function(name) { return computed.getPropertyValue(name).trim(); };

    var style = {};
    Object.keys(SHARE_CARD_DEFAULTS).forEach(function(key) { style[key] = SHARE_CARD_DEFAULTS[key]; });

    var background = shareCardList(read('--theme-share-bg'));
    if(background.length > 0) { style.background = background; }
    var stripes = read('--theme-share-stripes');
    if(stripes === 'none') {
        style.stripes = [];
    } else if(stripes !== '') {
        style.stripes = shareCardList(stripes);
    }
    style.accent = read('--theme-share-accent') || style.accent;
    style.text = read('--theme-share-text') || style.text;
    style.muted = read('--theme-share-muted') || style.muted;
    style.font = read('--theme-share-font') || read('--theme-font') || style.font;

    return style;
}

// What the card shows, leaving out what the page does not show: the hours
// watched, up to two top-five lists (movies, shows) and a few tiles.
function shareCardData() {
    var user = results.user;
    var data = { hours: null, lists: [], tiles: [] };

    var seconds = 0;
    var movies = functions.get_user_movie_stats && !user.user_movies.error ? user.user_movies.data : null;
    var shows = functions.get_user_show_stats && !user.user_shows.error ? user.user_shows.data : null;
    var music = functions.get_user_music_stats && !user.user_music.error ? user.user_music.data : null;
    if(movies) { seconds += movies.movie_duration || 0; }
    if(shows) { seconds += shows.show_duration || 0; }
    if(music) { seconds += music.track_duration || 0; }
    if(seconds > 0) {
        data.hours = { value: number_with_spaces(Math.round(seconds / 3600)) + ' h', label: pageText('wrapperr_share_card_time') };
    }

    if(movies && movies.movies_duration && movies.movies_duration.length > 0) {
        data.lists.push({
            label: pageText('wrapperr_share_card_movies'),
            items: movies.movies_duration.slice(0, 5).map(function(movie) { return movie.title; })
        });
    }
    if(shows && shows.shows_duration && shows.shows_duration.length > 0) {
        data.lists.push({
            label: pageText('wrapperr_share_card_shows'),
            items: shows.shows_duration.slice(0, 5).map(function(show) { return show.grandparent_title; })
        });
    }

    if(music && music.artists_duration && music.artists_duration.length > 0) {
        data.tiles.push({ label: pageText('wrapperr_share_card_artist'), value: music.artists_duration[0].grandparent_title });
    }
    var activity = functions.get_user_activity_stats && user.user_activity && !user.user_activity.error ? user.user_activity.data : null;
    if(activity && activity.total_plays > 0) {
        var personality = activityPersonalities[activity.personality] || activityPersonalities.prime_time;
        data.tiles.push({ label: pageText('wrapperr_share_card_habit'), value: functions[personality.name] });
        if(activity.longest_streak && activity.longest_streak.days > 1) {
            data.tiles.push({ label: pageText('wrapperr_share_card_streak'), value: pageText('wrapperr_share_card_streak_value').replaceAll('{days}', activity.longest_streak.days) });
        }
    }

    return data;
}

// Shortens text with "..." until it fits the width. Done by hand because the
// canvas has no text-overflow.
function shareCardFit(context, text, maxWidth) {
    if(context.measureText(text).width <= maxWidth) {
        return text;
    }
    while(text.length > 1 && context.measureText(text + '...').width > maxWidth) {
        text = text.slice(0, -1);
    }
    return text.trimEnd() + '...';
}

// Text that gets a smaller font first, and "..." only when even the smallest
// size does not fit.
function shareCardText(context, text, weight, size, minSize, maxWidth, font) {
    context.font = weight + ' ' + size + 'px ' + font;
    while(size > minSize && context.measureText(text).width > maxWidth) {
        size -= 2;
        context.font = weight + ' ' + size + 'px ' + font;
    }
    return shareCardFit(context, text, maxWidth);
}

function drawShareCard(data, style) {
    var canvas = document.createElement('canvas');
    canvas.width = SHARE_CARD_WIDTH;
    canvas.height = SHARE_CARD_HEIGHT;
    var context = canvas.getContext('2d');
    var margin = 90;
    var textWidth = SHARE_CARD_WIDTH - margin * 2;
    var font = style.font;

    if(style.background.length > 1) {
        var gradient = context.createLinearGradient(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);
        style.background.forEach(function(colour, index) {
            gradient.addColorStop(index / (style.background.length - 1), colour);
        });
        context.fillStyle = gradient;
    } else {
        context.fillStyle = style.background[0];
    }
    context.fillRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);

    var stripe = SHARE_CARD_WIDTH / Math.max(style.stripes.length, 1);
    style.stripes.forEach(function(colour, index) {
        context.fillStyle = colour;
        context.fillRect(Math.floor(index * stripe), 0, Math.ceil(stripe), 40);
    });

    context.textBaseline = 'alphabetic';
    context.fillStyle = style.text;
    var title = pageText('wrapperr_share_card_title').replaceAll('{username}', results.user.name);
    context.fillText(shareCardText(context, title, 700, 72, 48, textWidth, font), margin, 170);

    var y = 250;

    // The hours watched, big.
    if(data.hours) {
        context.fillStyle = style.accent;
        context.fillText(shareCardText(context, data.hours.value, 700, 220, 120, textWidth, font), margin, y + 190);
        context.fillStyle = style.muted;
        context.font = '400 38px ' + font;
        context.fillText(shareCardFit(context, data.hours.label, textWidth), margin, y + 250);
        y += 330;
    }

    // Top five lists side by side.
    if(data.lists.length > 0) {
        var gap = 60;
        var columnWidth = (textWidth - gap * (data.lists.length - 1)) / data.lists.length;
        data.lists.forEach(function(list, column) {
            var x = margin + column * (columnWidth + gap);
            context.fillStyle = style.muted;
            context.font = '400 32px ' + font;
            context.fillText(shareCardFit(context, list.label, columnWidth), x, y);
            list.items.forEach(function(item, row) {
                var line = y + 62 + row * 62;
                context.fillStyle = style.accent;
                context.font = '700 36px ' + font;
                context.fillText(String(row + 1), x, line);
                context.fillStyle = style.text;
                context.fillText(shareCardText(context, item, 700, 36, 28, columnWidth - 50, font), x + 50, line);
            });
        });
        y += 62 * 5 + 110;
    }

    // Tiles, up to three across, in the space that is left above the footer.
    var tiles = data.tiles.slice(0, 3);
    if(tiles.length > 0) {
        var tileGap = 30;
        var tileWidth = (textWidth - tileGap * (tiles.length - 1)) / tiles.length;
        var tileTop = Math.min(y, SHARE_CARD_HEIGHT - 340);
        tiles.forEach(function(tile, index) {
            var x = margin + index * (tileWidth + tileGap);
            context.fillStyle = style.accent;
            context.fillRect(x, tileTop, tileWidth, 8);
            context.fillStyle = style.muted;
            context.font = '400 28px ' + font;
            context.fillText(shareCardFit(context, tile.label, tileWidth), x, tileTop + 54);
            context.fillStyle = style.text;
            context.fillText(shareCardText(context, tile.value, 700, 44, 28, tileWidth, font), x, tileTop + 114);
        });
    }

    context.fillStyle = style.muted;
    context.font = '400 32px ' + font;
    context.fillText(window.location.host, margin, SHARE_CARD_HEIGHT - 70);

    return canvas;
}

// Draws the card and hands it over: the share sheet on touch devices that
// can share files, otherwise a download.
function saveShareCard() {
    var button = document.getElementById('share_card_button');
    button.disabled = true;
    showFormMessage('share_card_button_message', '');

    var fail = function(error) {
        console.log('Share card failed: ', error);
        showFormMessage('share_card_button_message', pageText('wrapperr_share_card_failed'), 'error');
        button.disabled = false;
    };

    // The font may not be loaded yet if the card is made right away.
    var style = shareCardStyle();
    var fonts = document.fonts ? Promise.all([document.fonts.load('700 62px ' + style.font), document.fonts.load('400 34px ' + style.font)]) : Promise.resolve();
    fonts.catch(function() {}).then(function() {
        var canvas = drawShareCard(shareCardData(), style);
        canvas.toBlob(function(blob) {
            if(!blob) {
                fail('no image');
                return;
            }

            var file = new File([blob], 'wrapped.png', { type: 'image/png' });
            // Phones and tablets get the share sheet; on a computer a file
            // in the downloads folder is what people expect.
            var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
            if(touch && navigator.canShare && navigator.canShare({ files: [file] })) {
                navigator.share({ files: [file] }).catch(function(error) {
                    // Closing the share sheet is not an error.
                    if(error && error.name !== 'AbortError') { fail(error); }
                }).then(function() { button.disabled = false; });
                return;
            }

            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = 'wrapped.png';
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(function() { URL.revokeObjectURL(url); }, 10000);
            button.disabled = false;
        }, 'image/png');
    }).catch(fail);
}
