# Users and log

This document describes the pages **Users** and **Log**.

## Users

The page **Users** lists the people that Wrapperr knows from Tautulli. Wrapperr adds a user when the user opens the wrapped page. You can also synchronize the list.

| Column | Description |
|---|---|
| **ID** | The Tautulli user ID. It is the same as the Plex account ID. |
| **Username** | The Plex user name. |
| **Friendly name** | The name in Tautulli. |
| **Email** | The e-mail address, if known. |
| **Active** | Shows if the user is active in Tautulli. |
| **Tautulli servers** | The Tautulli servers that know the user. |
| **Ignore user** | Excludes the user from the statistics. |
| **History** | Shows when the user opened the wrapped page. |
| **View as user** | Shows the wrapped page of this user. |

### Synchronize the users

**Procedure:**
1. In the sidebar, click **Users**.
2. Click **Sync with Tautulli**.
   Result: The list shows all Tautulli users.

### Ignore a user

**Procedure:**
1. In the sidebar, click **Users**.
2. In the row of the user, select **Ignore user**.
   Result: Wrapperr removes the user from the statistics.

To include the user again, clear the check box.

### View the wrapped page of a user

**Procedure:**
1. In the sidebar, click **Users**.
2. In the row of the user, click the gift icon.
   Result: The wrapped page of the user opens.

The gift icon shows only for active users. It works if **Not ready yet (coming soon mode)** is on.

### Show the history of a user

**Procedure:**
1. In the row of the user, click the document icon in the column **History**.
   Result: A window shows the date and the IP address of each time that the user opened the wrapped page.

> **NOTE:** The document icon shows only if the user opened the wrapped page at least one time.

## Log

The page **Log** shows the last lines of the log file. It has the columns **Date**, **Time** and **Message**.

**Prerequisites:**
- **Log to file** is on, on the page **Settings**.

**Procedure:**
1. In the sidebar, click **Log**.
   Result: The page shows the last 200 lines.
2. To read new lines, click **Refresh**.

If **Log to file** is off, the tile **Log** on the page **Overview** is off. See [Operation](../technical/operation.md) for the meaning of common log messages.
