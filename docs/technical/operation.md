# Operation

This document tells you how to start, stop, back up, restore, upgrade and monitor Wrapperr.

## Start Wrapperr

**Prerequisites:**
- The directory `web` is in the working directory of Wrapperr.
- The user of the process can write to the config directory.

**Procedure:**
1. Start the program `wrapperr`. Add flags if necessary, for example `--port 9090`.
2. Read the log.
   Result: The log shows `Running version <version>.` and `Starting Wrapperr on port <port>.`.
3. Read the next log line.
   Result: The log shows `Starting using HTTP.` or `Starting using HTTPS.`.

If the program cannot open `config/wrapperr.log` or `config/config.json`, it writes an error and stops.

## Stop Wrapperr

Stop the process with a normal stop signal, or stop the container with `docker stop wrapperr`. Wrapperr writes each file as an atomic replacement. A stop does not cause a partly written file.

## Restart Wrapperr

Restart Wrapperr after you change one of these settings: `wrapperr_port`, `wrapperr_root`, `disable_admin_page`, `trusted_proxies`, or the TLS files.

## Back up the data

All state is in the config directory.

**Procedure:**
1. Stop Wrapperr. This step is the safest way to get a consistent copy.
2. Copy the complete config directory to a safe place.
3. Start Wrapperr.

> **WARNING:** Keep the backup private. It holds `private_key`, the hash of the admin password, the MFA secret, the Tautulli API keys and the log file.

The directory `config/posters` and the file `config/cache.json` are not necessary for a backup. Wrapperr can download them again, but this can take a long time.

## Restore the data

**Procedure:**
1. Stop Wrapperr.
2. Put the backup files in the config directory.
3. Make sure that the user of the process owns the files.
4. Start Wrapperr.
   Result: The log shows the version and the port.

## Upgrade Wrapperr

**Procedure:**
1. Back up the data. See "Back up the data".
2. Replace the program and the directory `web` with the new version. In Docker, pull the new image.
3. Start Wrapperr.
   Result: The log shows the new version.

On load, Wrapperr changes an old `config.json` to the new format. It keeps your values. Wrapperr fills missing values from its default file.

> **CAUTION:** Do not start an older version with a `config.json` of a newer version. The older version cannot read the new format.

## Cache the watch history

Caching makes the first page load of a user fast.

**Procedure:**
1. Log in to the admin page.
2. Open the page **Caching**.
3. Click **Cache**.
   Result: Wrapperr downloads the days of the timeframe.
4. Wait until the page shows that the caching is complete.

Wrapperr downloads each day with one request for each Tautulli server and each library. A long timeframe takes a long time. The field `cache_limit` in the request sets the maximum number of days that Wrapperr downloads in one request.

## Clear the cache

Use the admin page **Settings** to clear the cache.

**Procedure:**
1. Open the page **Settings**.
2. In the section Caching, select **Clear cache now**.
3. Click **Save**.
   Result: Wrapperr removes the cached days. The next statistics request downloads them again.

The option **Clear photo cache now** removes all posters. Wrapperr downloads them again when it needs them.

## Housekeeping

Wrapperr does these tasks at start and then each 24 hours:

- It removes share links that are seven days old or older.
- It removes temporary files that a crash or a failed write left behind.
- If `enable_posters` is `true`, it removes posters that are older than `poster_cache_max_age_days`.

## Monitor Wrapperr

Wrapperr writes a log to `config/wrapperr.log`, and to the console if `use_logs` is `true`. The file is readable only by its owner. The log has the client IP addresses and the user names. Each line starts with a time stamp in the configured time zone.

You can read the last lines on the admin page **Log**.

Examine the log for these items:

| Log text | Meaning |
|---|---|
| `Admin logged out.` | An admin session ended. |
| `New admin account created.` | The server was claimed. |
| `Failed to ...` | An operation failed. The text after `Error:` gives the cause. |
| `WARNING: ...` | A setting is obsolete or not valid. |
| `[Housekeeping] ...` | A message from the cleanup task. |

The page **Log** shows the last 200 lines. The code shows no rotation of the file. Use an external tool to rotate `config/wrapperr.log` if you need it.

## Run behind a reverse proxy

**Procedure:**
1. Configure the reverse proxy to forward requests to the Wrapperr port.
2. Make the reverse proxy send the headers `X-Forwarded-For` and `X-Forwarded-Proto`.
3. Set `trusted_proxies` to the address of the reverse proxy, for example `172.18.0.0/16`.
4. Restart Wrapperr.
5. If you use a sub-path, set `wrapperr_root`. Restart Wrapperr.

Wrapperr uses the forwarded headers for the client IP address and for the `Secure` attribute of the cookie. It trusts them only from `trusted_proxies`.

## Add a theme

**Procedure:**
1. Copy the theme directory to `config/themes/<id>/`. The directory must have a `theme.json` file.
2. Open the admin page **Customization**.
3. Select the theme and save.
   Result: The wrapped page uses the theme.

Examples are in `docs/themes-examples/`. If the saved theme is not installed, Wrapperr uses `colorful` and writes a warning to the log.
