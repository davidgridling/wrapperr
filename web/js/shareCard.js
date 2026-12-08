// The share card: a picture of the user's highlights to post somewhere. It is
// drawn on a canvas in the browser from the statistics already on the page, so
// nothing is sent to the server and no extra permission is needed. It is the
// same summary the last card of the deck shows (designCards.js, cardOutro): the
// colours are fixed like that card's, and only the font follows the theme.

var SHARE_CARD_WIDTH = 1080;
var SHARE_CARD_HEIGHT = 1350;

var SHARE_CARD_COLOURS = {
    paper: '#F4EFE6',
    ink: '#121016',
    brand: '#5E5850',
    stripes: ['#FFB22E', '#6E1A2A', '#2A1740', '#0F1A3A', '#0F5257', '#FF6B4A', '#FF8FD0', '#9FE8B8'],
    lists: [
        { background: '#6E1A2A', accent: '#FFB22E', text: '#F4EFE6' },
        { background: '#2A1740', accent: '#FF8A6B', text: '#F4EFE6' }
    ],
    tiles: [
        { background: '#9DB2FF', text: '#121016', accent: '#121016' },
        { background: '#FF6B4A', text: '#121016', accent: '#121016' },
        { background: '#0F5257', text: '#F4EFE6', accent: '#7FE0D0' },
        { background: '#FF8FD0', text: '#121016', accent: '#121016' },
        { background: '#FFB22E', text: '#121016', accent: '#121016' },
        { background: '#9FE8B8', text: '#121016', accent: '#121016' }
    ]
};

var SHARE_CARD_MONO = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";

// The font of the card: --theme-share-font, else the theme's font.
function shareCardStyle() {
    var computed = window.getComputedStyle(document.body);
    var read = function(name) { return computed.getPropertyValue(name).trim(); };
    return { font: read('--theme-share-font') || read('--theme-font') || 'Roboto, sans-serif' };
}

// What the card shows, leaving out what the page does not show: the hours
// watched, up to two top-five lists (movies, shows) and a few tiles.
function shareCardData() {
    var user = results.user;
    var data = { title: pageText('wrapperr_share_card_title').replaceAll('{username}', function() { return results.user.name; }), brand: cardPlainText('share_brand'), hours: null, lists: [], tiles: [] };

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

    var activity = functions.get_user_activity_stats && user.user_activity && !user.user_activity.error ? user.user_activity.data : null;
    if(activity && activity.total_plays > 0) {
        var personality = activityPersonalities[activity.personality] || activityPersonalities.prime_time;
        data.tiles.push({ label: pageText('wrapperr_share_card_habit'), value: functions[personality.name] });
        if(activity.genres && activity.genres.length > 0) {
            data.tiles.push({ label: cardPlainText('kicker_ego'), value: cardPlainText('ego_name', { genre: activity.genres[0].genre }) });
        }
        data.tiles.push({ label: cardPlainText('share_top_day'), value: cardPlainText('habits_big', { weekday: activityWeekday(activity.favourite_weekday, 'long') }) });
        if(activity.top_binge && activity.top_binge.title) {
            data.tiles.push({ label: cardPlainText('shows_binge'), value: cardPlainText('share_binge_value', { episodes: activity.top_binge.episodes, title: activity.top_binge.title }) });
        }
    }
    if(results.seerr && results.seerr.available && results.seerr.total > 0) {
        data.tiles.push({ label: cardPlainText('kicker_requests'), value: String(results.seerr.total) });
    }
    var users = results.year_stats && !results.year_stats.error ? results.year_stats.year_users.data : null;
    if(users && users.user_rank > 0 && users.user_count > 1) {
        data.tiles.push({ label: cardPlainText('server_rank'), value: '#' + users.user_rank });
    }
    data.tiles = data.tiles.slice(0, 6);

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

function shareCardRound(context, x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
}

// The label of a list or tile: small mono capitals.
function shareCardLabel(context, text, x, y, maxWidth, colour, size) {
    context.fillStyle = colour;
    context.font = '700 ' + size + 'px ' + SHARE_CARD_MONO;
    context.fillText(shareCardFit(context, text.toUpperCase(), maxWidth), x, y);
}

function drawShareCard(data, style) {
    var colours = SHARE_CARD_COLOURS;
    var canvas = document.createElement('canvas');
    canvas.width = SHARE_CARD_WIDTH;
    canvas.height = SHARE_CARD_HEIGHT;
    var context = canvas.getContext('2d');
    var font = style.font;
    var margin = 60;
    var inner = SHARE_CARD_WIDTH - margin * 2;
    context.textBaseline = 'alphabetic';

    context.fillStyle = colours.paper;
    context.fillRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);

    var stripe = SHARE_CARD_WIDTH / colours.stripes.length;
    colours.stripes.forEach(function(colour, index) {
        context.fillStyle = colour;
        context.fillRect(Math.floor(index * stripe), 0, Math.ceil(stripe), 22);
    });

    // Title left, brand right.
    context.font = '700 24px ' + SHARE_CARD_MONO;
    var brand = data.brand.toUpperCase();
    var brandWidth = context.measureText(brand).width;
    context.fillStyle = colours.brand;
    context.fillText(brand, SHARE_CARD_WIDTH - margin - brandWidth, 130);
    context.fillStyle = colours.ink;
    context.fillText(shareCardText(context, data.title, 800, 58, 36, inner - brandWidth - 30, font), margin, 130);

    var y = 150;
    if(data.hours) {
        context.fillStyle = colours.ink;
        context.fillText(shareCardText(context, data.hours.value, 800, 230, 120, inner, font), margin, y + 210);
        y += 250;
    }

    // The two top-five lists, side by side in their own colours.
    if(data.lists.length > 0) {
        var gap = 24;
        var listWidth = (inner - gap) / 2;
        var listHeight = 64 + 5 * 58 + 20;
        data.lists.slice(0, 2).forEach(function(list, column) {
            var look = colours.lists[column];
            var x = margin + column * (listWidth + gap);
            context.fillStyle = look.background;
            shareCardRound(context, x, y, listWidth, listHeight, 40);
            context.fill();
            shareCardLabel(context, list.label, x + 36, y + 56, listWidth - 72, look.accent, 24);
            list.items.slice(0, 5).forEach(function(item, row) {
                var line = y + 120 + row * 58;
                context.fillStyle = look.accent;
                context.font = '700 24px ' + SHARE_CARD_MONO;
                context.fillText(String(row + 1).padStart(2, '0'), x + 36, line);
                context.fillStyle = look.text;
                context.fillText(shareCardText(context, item, 700, 32, 24, listWidth - 72 - 56, font), x + 36 + 56, line);
            });
        });
        y += listHeight + 24;
    }

    // Tiles, two across, each in its own colour, in the space that is left.
    var rows = Math.ceil(data.tiles.length / 2);
    if(rows > 0) {
        var tileGap = 20;
        var tileWidth = (inner - tileGap) / 2;
        var tileHeight = Math.min(150, (SHARE_CARD_HEIGHT - margin - y - tileGap * (rows - 1)) / rows);
        data.tiles.forEach(function(tile, index) {
            var look = colours.tiles[index];
            var x = margin + (index % 2) * (tileWidth + tileGap);
            var top = y + Math.floor(index / 2) * (tileHeight + tileGap);
            context.fillStyle = look.background;
            shareCardRound(context, x, top, tileWidth, tileHeight, 32);
            context.fill();
            shareCardLabel(context, tile.label, x + 30, top + 46, tileWidth - 60, look.accent, 22);
            context.fillStyle = look.text;
            context.fillText(shareCardText(context, tile.value, 800, 40, 26, tileWidth - 60, font), x + 30, top + tileHeight - 30);
        });
    }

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
    var fonts = document.fonts ? Promise.all([document.fonts.load('700 62px ' + style.font), document.fonts.load('800 62px ' + style.font), document.fonts.load('700 24px ' + SHARE_CARD_MONO)]) : Promise.resolve();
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
