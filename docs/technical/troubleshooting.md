# Troubleshooting

This document lists symptoms of Wrapperr, their possible causes and the corrective actions.

## Before you start

Read the last lines of the log on the admin page **Logs**, or open `config/wrapperr.log`. The text after `Error:` usually gives the cause.

## Start problems

| Symptom | Possible cause | Corrective action |
|---|---|---|
| Wrapperr stops at start and writes `Failed to load log file.` | The process cannot write to the config directory. | Make the user of the process the owner of `config`. In Docker, set `PUID` and `PGID` to the owner of the mounted directory. |
| Wrapperr stops and writes `Failed to load configuration file.` | `config/config.json` is not valid JSON. | Restore `config.json` from a backup. If you have no backup, move the file away and start again. |
| Wrapperr stops and writes `Failed to parse input flags.` | A flag value is not valid, for example in `--trustedproxies`. | Correct the value. Start Wrapperr again. |
| The port is in use. | Another process uses the port. | Stop the other process, or start Wrapperr with `--port <number>`. |
| The log shows `Failed to set time zone from config.` | The time zone name is not valid. | Select a valid time zone on the page **Wrapperr Settings**. |
| The pages show no style or no script. | The directory `web` is not in the working directory. | Start Wrapperr from the directory that holds `web`. |
| Wrapperr uses HTTP, but you expect HTTPS. | `config/cert.pem` or `config/key.pem` is missing. | Put both files in the config directory. Restart Wrapperr. |

## Login problems

| Symptom | Possible cause | Corrective action |
|---|---|---|
| The admin login gives status `401`. | The name, the password or the MFA code is wrong. | Enter the correct values. Make sure that the clock of your authenticator is correct. |
| The admin login gives status `429`. | The client IP address had 10 failed attempts in 15 minutes. | Wait 15 minutes. Then try again. |
| Each admin request gives status `401` after a password change. | The change ended all admin sessions. | Log in again. |
| All users must log in again. | Someone changed `private_key`. | Log in again. |
| The login gives status `401` behind a reverse proxy, and the cookie is not saved. | The proxy changes the `Origin` header or the cookie path. | Forward the `Origin` header without change. If you use a sub-path, set `wrapperr_root`. |
| The log shows many failed logins from one address, which is the proxy. | `trusted_proxies` is empty. | Set `trusted_proxies` to the address of the proxy. Restart Wrapperr. |
| You lost the admin password. | No recovery function exists. | Stop Wrapperr. Move `config/admin.json` away. Start Wrapperr. Create a new admin account. TODO: confirm with maintainer – confirm this procedure. |
| The Plex Auth popup does not open. | The browser blocks popups. | Allow popups for the Wrapperr site. |

> **WARNING:** Create the new admin account immediately after you move `admin.json` away. Until you do, any client can claim the server.

## Statistics problems

| Symptom | Possible cause | Corrective action |
|---|---|---|
| The page says that Wrapperr is not configured. | No Tautulli server or no admin account is configured. | Complete the first configuration. See [Installation](installation.md). |
| The Tautulli test fails. | The address, the port, the root path or the API key is wrong. | Correct the values. Make sure that Wrapperr can reach the Tautulli server. |
| The statistics are empty. | The timeframe has no watch history, or `tautulli_libraries` has no valid library. | Change the timeframe. Correct the list of libraries. |
| The statistics are empty for one user. | The admin set the user to ignored. | Open the page **Users**. Restore the user. |
| The user is not found. | Without Plex Auth, the name does not match a Tautulli user. | Enter the Plex user name or the e-mail address of the user. |
| The first load takes minutes. | The cache is empty. | Fill the cache on the page **Caching**. |
| The server answers with status `429`. | The client made more than 30 statistics requests in a minute. | Wait one minute. |
| New watch history does not show. | The cache holds the old data for the day. | Clear the cache on the page **Caching**. The current day is always downloaded again. |
| The statistics show wrong days. | The time zone is wrong. | Select the correct time zone. Clear the cache. |

## Poster problems

| Symptom | Possible cause | Corrective action |
|---|---|---|
| No posters show. | `enable_posters` is `false`. | Turn on posters on the page **Customization**. |
| Some posters are missing. | The download from Tautulli failed. | Examine the log. Make sure that Tautulli can reach the Plex server. |
| Posters use much disk space. | The poster cache is large. | Reduce `poster_cache_max_age_days`, or clear the poster cache. |

## Share link problems

| Symptom | Possible cause | Corrective action |
|---|---|---|
| The page says that the link expired. | The link is seven days old or older. | Create a new link. |
| A user cannot create a link. | `create_share_links` is `false`, or the client made more than 10 requests in a minute. | Turn on share links. Or wait one minute. |

## Admin page problems

| Symptom | Possible cause | Corrective action |
|---|---|---|
| `/admin` gives status `404`. | `disable_admin_page` is `true`. | Start Wrapperr with `--disableadminpage false`. |
| The admin pages do not work under a sub-path. | `wrapperr_root` does not match the proxy path. | Make both values the same. |
