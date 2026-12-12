# Cache the watch history

This document tells you how to download the watch history before users ask for it.

## Why you cache

Wrapperr downloads each day of the wrapped period with a separate request to Tautulli. A long period can take several minutes at the first load. If you cache the days first, users do not wait. Later, Wrapperr downloads only new days.

## Fill the cache

**Prerequisites:**
- The pages Tautulli, Settings and Customization are complete. The tile **Caching** on the page **Overview** is off until they are.
- **Cache results for later use** is on, on the page **Settings**.

**Procedure:**
1. In the sidebar, click **Caching**.
2. In **Save the cache every (days)**, enter a number. The default is 50.
3. Click **Cache**.
   Result: The area **Caching log** shows one line for each step.
4. Wait until the log shows `Finished caching request.`.
   Result: The button **Cache** is active again.

If the period is long, Wrapperr sends more than one request. The log shows `Requesting new cache from Wrapperr.` for each request.

Wrapperr saves the cache each time it downloads this number of days. If an error stops the process, the log shows `Error caching` and `Stopping.`. Click **Cache** again to continue.

To read more on the page, click **How caching works**.

> **NOTE:** Wrapperr always downloads the current day again. Data of the current day is not final.

## Keep the cache current

If the wrapped period ends in the future, or if it is dynamic, click **Cache** again before you tell users. Wrapperr downloads the new days only.

## Clear the cache

See [Settings](settings.md), section "Clear the cache".
