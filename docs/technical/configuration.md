# Configuration

This document lists all settings of Wrapperr, the flags, and the environment variables.

## How configuration works

Wrapperr keeps its settings in `config/config.json`. The admin changes most settings on the admin pages. A part of the settings can also be set at start with a flag or an environment variable.

- Wrapperr applies a flag only if you give it. A start without flags does not change the saved settings.
- If you give a flag, Wrapperr writes the value to `config.json`. The value stays after a restart.
- The Docker entrypoint script changes each environment variable into a flag.
- A boolean value is `true` or `false`. Wrapperr ignores the case.
- Wrapperr fills missing values from a default file that is part of the program.

> **CAUTION:** Do not edit `config/config.json` while Wrapperr runs. Wrapperr holds the file in memory and can overwrite your change. Use the admin pages.

## Flags and environment variables

| Setting in `config.json` | Flag | Environment variable | Default | Valid values | Description |
|---|---|---|---|---|---|
| `wrapperr_port` | `--port` | `PORT` | `8282` | Integer | The port that Wrapperr listens on. `0` becomes `8282`. |
| `timezone` | `--timezone` | `TIMEZONE` | `Europe/Paris` | IANA name, for example `Europe/Paris` | The time zone for calendar days. |
| `application_name` | `--applicationname` | `APPLICATION_NAME` | `Wrapperr` | Text | The name of this Wrapperr server. |
| `application_url` | `--applicationurl` | `APPLICATION_URL` | Empty | URL | The external URL of Wrapperr. |
| `wrapperr_root` | `--wrapperrroot` | `WRAPPERR_ROOT` | Empty | Path without leading slash | The sub-path that Wrapperr is served from. |
| `create_share_links` | `--createsharelink` | `CREATE_SHARE_LINK` | `true` | `true`, `false` | Lets users create share links. |
| `plex_auth` | `--plexauth` | `PLEX_AUTH` | `true` | `true`, `false` | Makes users log in with Plex Auth. |
| `basic_auth` | `--basicauth` | `BASIC_AUTH` | `false` | `true`, `false` | Uses HTTP Basic for the admin login. |
| `use_cache` | `--usecache` | `USE_CACHE` | `true` | `true`, `false` | Saves downloaded watch history in the cache. |
| `use_logs` | `--uselogs` | `USE_LOGS` | `true` | `true`, `false` | Writes the log to the log file and to the console. |
| `disable_admin_page` | `--disableadminpage` | `DISABLE_ADMIN_PAGE` | `false` | `true`, `false` | Turns off all admin web pages. Restart to apply. |
| `trusted_proxies` | `--trustedproxies` | `TRUSTED_PROXIES` | Empty | Comma-separated IP addresses or CIDR ranges | The reverse proxies that Wrapperr trusts. Restart to apply. |
| None | `--wintertheme` | `WINTER_THEME` | None | Any | Obsolete. It has no effect. Wrapperr writes a warning to the log. |
| None | None | `PUID` | `1000` | Integer | The user ID for the process in Docker. |
| None | None | `PGID` | `1000` | Integer | The group ID for the process in Docker. |

The old lowercase names of the variables still work. They are the flag names without the leading dashes, for example `port` and `plexauth`. The `UPPER_SNAKE_CASE` name has priority.

The port, the sub-path and the setting `disable_admin_page` are read when Wrapperr starts. Restart Wrapperr after you change them.

## Settings on the admin pages

| Setting | Description |
|---|---|
| `tautulli_config` | A list of Tautulli servers. Each entry has an API key, an address, a port, a root path, a list of libraries, a name, and switches for HTTPS and grouping. |
| `seerr_config` | The optional Seerr connection: enabled, API key, address, port, root path, HTTPS. |
| `wrapped_start`, `wrapped_end` | The start and the end of the timeframe. |
| `wrapped_dynamic`, `wrapped_dynamic_days` | A timeframe that moves with the current date. |
| `wrapped_style` | The identifier of the theme. An unknown identifier gives the theme `colorful`. |
| `coming_soon` | Shows a notice on the front page instead of the statistics. |
| `wrapperr_customize` | All texts, the order of the cards, the switches for each statistic, and the poster settings. |

Important values in `wrapperr_customize`:

| Setting | Description |
|---|---|
| `enable_posters` | Downloads and shows posters. |
| `poster_cache_max_age_days` | The age after which housekeeping removes a poster. |
| `stats_top_list_length` | The number of entries in each top list. |
| `obfuscate_other_users` | How the statistics show other users. Valid values: `obfuscate` (random names), `plex_username`, `friendly_name`. The default is `obfuscate`. |
| `deck` | The cards that the wrapped page shows, and their order. |

Set `tautulli_libraries` in a Tautulli server to a comma-separated list of library numbers. Wrapperr downloads each library for each day.

> **NOTE:** The answer of `POST /api/get/config` shows each stored API key as `********`. The answer has no `private_key`. If the admin page sends `********` back, Wrapperr keeps the stored key.

## Private key

`private_key` signs all JWTs. The key must have 32 characters or more. If the key is shorter, Wrapperr cannot sign a session and the login fails.

> **WARNING:** Keep `private_key` secret. A person who knows it can create a valid session for any user or for the admin.

Change `private_key` to end all sessions of all users and of the admin.

## TLS

If both files `config/cert.pem` and `config/key.pem` exist at start, Wrapperr uses HTTPS. If one file is missing, Wrapperr uses HTTP. Wrapperr writes `Starting using HTTPS.` or `Starting using HTTP.` to the log.

## Security-relevant settings

| Setting | Default | Recommended | Risk of a change |
|---|---|---|---|
| `plex_auth` | `true` | `true` | If it is `false`, any person who knows a user name or an e-mail address can see the statistics of that user. |
| `trusted_proxies` | Empty | The addresses of your reverse proxy only | A wrong value lets a client forge its IP address and avoid the login rate limit. |
| `disable_admin_page` | `false` | `true` after the configuration, if you do not need the pages | If it is `false`, the login page of the admin is open to the network. |
| `basic_auth` | `false` | `false`, unless a reverse proxy needs it | With `true`, the browser sends the password with HTTP Basic at login. Use HTTPS. |
| `create_share_links` | `true` | `false` if you do not need it | Any link holder can see the saved statistics for seven days. |
| `use_logs` | `true` | `true` | If it is `false`, you have no log file to examine an incident. |

## Sub-path

Set `wrapperr_root` to `wrapperr` to serve Wrapperr at `/wrapperr`. The JavaScript finds the API base from the page URL. Configure the reverse proxy to forward the sub-path to Wrapperr without a change.
