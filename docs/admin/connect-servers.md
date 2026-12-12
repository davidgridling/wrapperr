# Connect Tautulli and Seerr

This document tells you how to connect Wrapperr to Tautulli servers and to a Seerr server.

## Connect a Tautulli server

Wrapperr needs at least one Tautulli server. It reads the watch history from Tautulli.

**Prerequisites:**
- The address and the port of the Tautulli server.
- The Tautulli API key. In Tautulli, open Settings, then Web Interface, then API Key.

**Procedure:**
1. In the sidebar, click **Tautulli**.
2. In **Tautulli server name**, enter a name for the server.
3. In **Tautulli API key**, enter the Tautulli API key.
4. In **IP or domain for Tautulli connection**, enter the address. Do not enter a sub-path.
5. In **Port for Tautulli**, enter the port. Use 80 or 443 if you use a domain.
6. If Tautulli uses HTTPS, turn on **Use HTTPS**.
7. If Tautulli is on a sub-path, enter it in **Tautulli URL base**. Do not enter slashes at the start or the end.
8. Click **Test Tautulli connection**.
   Result: The button shows **Connected to Tautulli.** If it fails, Wrapperr shows a message.
9. Click **Save**.

> **CAUTION:** Clear the cache after you change the name of a server. Wrapperr does not work correctly with old cache data. See [Settings](settings.md).

> **NOTE:** Wrapperr hides a saved API key. Leave the field unchanged to keep the key. You must enter the key again if you change the address, the port, the URL base or the HTTPS setting.

### Optional fields

| Label | Description |
|---|---|
| **Tautulli item length** | The maximum number of entries that Tautulli returns for one request. The default is 5000. Wrapperr does not load more entries than this number for one day. |
| **Library IDs to use** | A comma-separated list of library IDs. If the field is empty, Wrapperr uses all libraries. |
| **Use Tautulli grouping** | Makes Tautulli group related plays into one entry. |

## Add a second Tautulli server

Wrapperr can combine more than one Tautulli server.

**Procedure:**
1. Click **Add Tautulli server**.
   Result: The page shows a new section.
2. Enter the values and test the connection, as for the first server.
3. Click **Save**.

## Remove a Tautulli server

**Procedure:**
1. In the section of the server, click **Remove Tautulli server**.
2. Click **Save**.

The button **Remove Tautulli server** shows only if you have more than one server.

## Connect Seerr

Seerr is optional. It adds a card with request statistics.

**Procedure:**
1. In the sidebar, click **Seerr**.
2. Turn on **Use Seerr**.
3. Enter the **Seerr API key**.
4. In **IP or domain for Seerr connection**, enter the address.
5. In **Port for Seerr**, enter the port. The default is 5055.
6. If Seerr uses HTTPS, turn on **Use HTTPS**.
7. If Seerr is on a sub-path, enter it in **Seerr URL base**.
8. Click **Test Seerr connection**.
   Result: The button shows that the connection works.
9. Click **Save**.

Wrapperr adds the card **Requests (Seerr)** only for users who made requests. Make sure that the card is on in [Customization](customization.md).
