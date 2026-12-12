# Settings

This document describes the page **Settings** and tells you how to change each setting.

Open the page with **Settings** in the sidebar. Click **Save** at the end of the page to keep your changes.

## Wrapped period

The wrapped period is the timeframe that the statistics cover.

| Label | Description |
|---|---|
| **Dynamic time frame** | If on, the period is the last number of days. If off, the period has a fixed start and a fixed end. |
| **Start of wrapped period** | The first day of a fixed period. |
| **End of wrapped period** | The last day of a fixed period. Wrapperr uses all data until this point. |
| **Days in the past to include** | The number of days of a dynamic period. |
| **Not ready yet (coming soon mode)** | If on, visitors see a "still cooking" message. Wrapperr does not give statistics. You can still preview a page from the page **Users**. Change the message on the page **Customization**. |

### Set a fixed period

**Procedure:**
1. Open the page **Settings**.
2. Turn off **Dynamic time frame**.
3. Enter the day in **Start of wrapped period**.
4. Enter the day in **End of wrapped period**.
5. Click **Save**.
6. Fill the cache. See [Cache the watch history](caching.md).

## Server

| Label | Description |
|---|---|
| **Timezone** | The IANA time zone name, for example `Europe/Oslo`. Wrapperr uses it to decide the start and the end of each day. |
| **Application name** | The name that the pages show instead of Wrapperr. It is optional. |
| **Wrapperr URL** | The external address of Wrapperr. It is optional. |
| **Wrapperr URL base** | The sub-path of Wrapperr behind a reverse proxy, without slashes at the start or the end. It is optional. |
| **Trusted reverse proxies** | The IP addresses or CIDR ranges of your reverse proxies. Restart Wrapperr after a change. Leave it empty if you have no reverse proxy. |
| **Allow shareable URL creation** | Lets users create a share link. A link works for seven days. |
| **Log to file** | Writes the log to `config/wrapperr.log`. Restart Wrapperr after a change. |
| **Use HTTP Basic auth** | Makes the browser ask for the admin name and password. MFA still applies. |
| **Use Plex Auth** | If on, users must log in with Plex. If off, users enter any Plex user name or e-mail address. |

> **WARNING:** Turn on **Use Plex Auth** if the statistics are private. If it is off, any person can see the statistics of a user. The person must know only the user name or the e-mail address.

> **CAUTION:** Set **Trusted reverse proxies** to the address of your reverse proxy only. A wrong value lets a client forge its IP address.

### Select the time zone

**Procedure:**
1. Open the page **Settings**.
2. In **Timezone**, type the name of your time zone. Select a name from the list that the field shows.
3. Click **Save**.
   Result: Wrapperr uses the new time zone at once.

Clear the cache after you change the time zone. Cached days use the old time zone.

## Caching

| Label | Description |
|---|---|
| **Cache results for later use** | Saves downloaded watch history in `config/cache.json`. Keep it on. |
| **Clear cache now** | Removes all cached days when you click **Save**. |
| **Clear photo cache now** | Removes all downloaded posters when you click **Save**. |

### Clear the cache

**Procedure:**
1. Open the page **Settings**.
2. Select **Clear cache now**.
3. Click **Save**.
   Result: Wrapperr removes the cached days. The next statistics request downloads them again.

> **NOTE:** After you clear the cache, the first user must wait for the download. Fill the cache again on the page **Caching** to avoid this wait.

## Settings that you can also set at start

Some settings also have a flag and an environment variable. See [Configuration](../technical/configuration.md).
