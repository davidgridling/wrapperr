# Customization

This document describes the page **Customization**. Use it to change the look, the cards, the texts and the language of the wrapped pages.

Open the page with **Customization** in the sidebar. Click **Save** at the end of the page to keep your changes.

## Look

The section Look lists the available themes. A theme changes the colors and the style of the front page, the wrapped page and share links.

**Procedure:**
1. Open the page **Customization**.
2. In the section Look, select a theme in the column **Use**.
3. Click **Save**.
   Result: The front page uses the theme.

Wrapperr has the theme `colorful` built in. It is the default. If a saved theme is not installed, Wrapperr uses `colorful` and writes a warning to the log.

### Add a theme

**Procedure:**
1. Copy the theme directory to `config/themes/<id>/`. It must have a `theme.json` file.
2. Open the page **Customization**.
   Result: The section Look lists the new theme.
3. Select the theme and click **Save**.

Examples are in `docs/themes-examples/`. See also `web/assets/themes/README.md`.

## Cards

The wrapped page shows one card at a time. The section Cards lists all cards in the order that users see them.

| Card | What it shows |
|---|---|
| **Introduction** | The welcome card. |
| **Time (hours watched)** | The time that the user watched. |
| **Movies** | The movie statistics. |
| **TV shows** | The show statistics. |
| **Music** | The music statistics. |
| **Clock (when you watch)** | The hours of the day in which the user watches. |
| **Habits (days and months)** | The days and the months in which the user watches. |
| **Alter ego (genres, finished shows)** | The genres and the finished shows of the user. |
| **Requests (Seerr)** | The request statistics. |
| **Server-wide statistics** | The statistics of the whole server. |
| **Final card (share buttons)** | The last card, with the share buttons. |

**Procedure:**
1. Open the page **Customization**.
2. In the section Cards, clear the check box of a card to leave it out.
3. Click the up arrow or the down arrow of a card to move it.
4. Click **Save**.
   Result: The wrapped page shows the cards in the new order.

> **NOTE:** Wrapperr skips a card that has nothing to show, even if the card is on.

## List size and names

| Label | Description |
|---|---|
| **Maximum length of top lists** | The number of entries in each top list. Enter `0` for no limit. |
| **Display other usernames as** | How the lists show other users. Choose **Plex username**, **Tautulli friendly name** or **Obfuscated (random names)**. |

> **WARNING:** Do not choose **Plex username** if the statistics must stay private. The lists then show the real names of other users.

## Posters

| Label | Description |
|---|---|
| **Enable posters** | Shows posters of movies, shows and albums. Wrapperr downloads them from Tautulli and saves them in `config/posters`. |
| **Poster cache age (days)** | The age at which Wrapperr downloads a poster again. The range is 1 to 365. The default is 30. |

## Switches for statistics

| Label | Description |
|---|---|
| **Show movie viewing age** | Shows the estimated viewing age in the movie section. |
| **Show the show buddy** | Shows the user who watches the same shows. The show statistics must be on. |
| **Show show viewing age** | Shows the estimated viewing age in the show section. |
| **Show server-wide movie statistics** | Includes the movie statistics of the server. |
| **Show server-wide show statistics** | Includes the show statistics of the server. |
| **Show server-wide music statistics** | Includes the music statistics of the server. |
| **Show the server-wide leaderboard** | Shows a leaderboard of users. |
| **Show numbers on the leaderboard** | Shows the numbers of each user on the leaderboard. |

## Custom text

The sections under Custom text change the words on the pages. Each field in the section Custom text has a default. You can use variables in the text. A variable has the form `{name}`.

| Section | Fields |
|---|---|
| Front page | **Introduction title for the front page**, **Introduction subtitle for the front page**, **Search field title (without Plex Auth)**. |
| Statistics intro | **Introduction title for statistics page**, **Introduction subtitle for statistics page**. |
| Habits, clock and hidden gem texts | Click **Custom text** to show the fields. An empty field means the default. |

The default texts use these variables, among others: `{user}`, `{username}`, `{current_year}`, `{next_year}`, `{peak_hour}`, `{plays}`, `{hours}`, `{days}`, `{count}`, `{title}`, `{genre}`. Hover over a field to see its variables.

### Change a text

**Procedure:**
1. Open the page **Customization**.
2. Find the field. Click **Custom text** if the fields are hidden.
3. Enter your text. Keep the variables that you want to show.
4. Click **Save**.
5. Open the front page and make sure that the text shows.

## Language

The section Language changes small words and the texts of buttons and messages. Use it to translate the pages.

| Button | Fields |
|---|---|
| **Custom language** | The words for "and", "play", "day", "hour", "minute" and "second", with their plural forms. |
| **Custom page text** | The texts of the front page, the wrapped page and share links, for example the loading message and the button labels. An empty field means the default. |

**Procedure:**
1. Open the page **Customization**.
2. In the section Language, click **Custom language**.
3. Enter the words in your language.
4. Click **Custom page text**.
5. Enter the texts in your language.
6. Click **Save**.
7. Open the front page and make sure that the texts show.

## Preview your changes

Use the page **Users**. Click the gift icon of a user to see the wrapped page of that user. See [Users and log](users-and-log.md).
