# Architecture

This document describes the components of Wrapperr, the data flow between them, and the trust boundaries.

## Overview

Wrapperr is a web application that is written in Go. It reads the Plex watch history from one or more Tautulli servers. It builds statistics for a timeframe and shows them on the wrapped page. The front end is static HTML, CSS and JavaScript in the directory `web/`. There is no build step for the front end.

## Components

| Component | Directory | Purpose |
|---|---|---|
| Entry point | `main.go` | Reads flags, builds the router and starts the server. |
| Routes | `routes/` | Thin handlers for the endpoints of the API. |
| Modules | `modules/` | Statistics logic and the clients for Tautulli, Plex and Seerr. |
| Files | `files/` | All persistence in the config directory. |
| Middlewares | `middlewares/` | Session checks, rate limits, security headers and request size limits. |
| Models | `models/` | The shared data structures. |
| Utilities | `utilities/` | Time zone, URL building and trusted proxy functions. |
| Web | `web/` | HTML pages, JavaScript, CSS, images and themes. |

The layers depend on each other in one direction: `main.go`, then `routes/`, then `modules/` and `files/`, then `models/`.

## Data flow

1. The user opens the front page and searches for a name, or logs in with Plex Auth.
2. The browser sends a request to `POST /api/get/statistics`.
3. Wrapperr loads the cache if the setting `use_cache` is `true`.
4. Wrapperr downloads each missing day from each Tautulli server, one day at a time.
5. Wrapperr keeps only movies, episodes and tracks, and removes the ignored users.
6. Wrapperr calculates the statistics of the user and of the whole server.
7. Wrapperr sends the statistics to the browser as JSON.
8. The browser shows the statistics as cards, one card at a time.

Wrapperr marks the current day and each partly downloaded day as incomplete. It downloads these days again at the next request.

## Persistent state

Wrapperr keeps all state as files in the config directory. No database is necessary.

| File or directory | Content |
|---|---|
| `config/config.json` | Settings, Tautulli servers, texts, `private_key`. |
| `config/admin.json` | Hash of the admin password, MFA secret, admin session epoch. |
| `config/cache.json` | Watch history that Wrapperr already downloaded. |
| `config/metadata.json` | Genres and episode counts for each title. |
| `config/users.json` | Users that Wrapperr found in Tautulli. |
| `config/links/` | One JSON file for each share link. |
| `config/posters/<server-hash>/` | Downloaded poster images. |
| `config/themes/<id>/` | Themes that the admin added. |
| `config/wrapperr.log` | The log file. |
| `config/cert.pem`, `config/key.pem` | Optional TLS certificate and key. |

Wrapperr holds `config.json` in memory and writes each change as an atomic file replacement. The server starts without a restart after most changes. The exceptions are in [Configuration](configuration.md).

## Background work

- A housekeeping task removes expired share links, old poster files and old temporary files. It runs at start and then once each day.
- A queue downloads poster images from Tautulli when `enable_posters` is `true`.
- A queue downloads genre and episode data from Tautulli for the Alter ego card.

## Identity

Tautulli identifies each user with a `user_id`. This number is the same as the Plex account ID.

- With Plex Auth, the user logs in at plex.tv. Wrapperr asks plex.tv for the account of the user.
- Without Plex Auth, Wrapperr compares the name or e-mail address that the user typed with the user list of Tautulli.

## Trust boundaries

| Boundary | Rule |
|---|---|
| Browser to Wrapperr | Wrapperr sets a strict Content-Security-Policy. Only scripts from the same origin run. |
| Wrapperr to Tautulli | Wrapperr uses the API key of the Tautulli server. It does not follow redirects. |
| Wrapperr to plex.tv | Wrapperr validates the Plex token of the user. |
| Reverse proxy to Wrapperr | Wrapperr reads forwarding headers only from `trusted_proxies`. |
| Share link to the public | A share link holds statistics that the server calculated again. It does not hold the data of the client. |

See [Security](security.md) for details.
