# API reference

This document describes the endpoints of the Wrapperr API under `/api`.

## General rules

- Each endpoint uses the HTTP method `POST`, except `GET /api/get/poster/:serverHash/:filename`.
- Requests and answers use JSON. The maximum size of a request body is 4 MiB. A larger body gets the status `413`.
- If `wrapperr_root` is set, put `/<wrapperr_root>` before `/api`.
- Most errors have the form `{"error": "<text>"}`.
- A successful answer has a `message` field. Many answers also have `"error": false` and a `data` field.
- Wrapperr has no CORS. A browser from another origin cannot call the API.

## Authentication

The API has four groups of endpoints.

| Group | Session necessary | Description |
|---|---|---|
| Open | None | Anyone can call these endpoints. |
| Both | A user session, only if `plex_auth` is `true` | The statistics and share link creation. |
| User | A Plex user session | Endpoints for a user who logged in with Plex Auth. |
| Admin | An admin session | All endpoints for the admin pages. |

A client sends the session in one of two ways:

- With the header `Authorization: Bearer <JWT>`. API clients use this method.
- With the cookie `wrapperr-admin` or `wrapperr-user`. A browser sends the cookie. Wrapperr accepts the cookie only for a request from the same origin. It examines the headers `Sec-Fetch-Site` and `Origin`.

The cookies are `HttpOnly` and `SameSite=Strict`. A session lasts three days.

With `basic_auth` set to `true`, `POST /api/login/admin` takes HTTP Basic credentials instead of a JSON body. No other endpoint accepts HTTP Basic.

## Rate limits

| Endpoint | Limit for each client IP address |
|---|---|
| `POST /api/get/statistics` | 30 requests each minute |
| `POST /api/create/share-link` | 10 requests each minute |
| `POST /api/download/poster` | 600 requests each minute |
| `POST /api/login/admin`, `POST /api/update/admin`, `POST /api/mfa/activate`, `POST /api/mfa/disable` | 10 failed password checks in 15 minutes |

A client that is over the limit gets the status `429`. For the first three limits, the answer has the header `Retry-After: 60`.

## Status codes

| Code | Meaning |
|---|---|
| `200` | The request succeeded. |
| `400` | The request body is wrong, or Wrapperr is not configured. |
| `401` | The session is missing or not valid, or the login failed. |
| `404` | The item does not exist. |
| `413` | The request body is too large. |
| `429` | The client made too many requests. |
| `500` | An error occurred in Wrapperr. Examine the log file. |

## Open endpoints

| Endpoint | Purpose |
|---|---|
| `POST /api/get/wrapperr-version` | Gets the version, the mode, the client key and the Plex URL. |
| `POST /api/get/admin-state` | Tells if the admin account exists. |
| `POST /api/get/functions` | Gets the texts and the switches of the wrapped page. |
| `POST /api/get/config-state` | Tells if Wrapperr is configured. |
| `POST /api/get/share-link` | Gets a share link by its hash. |
| `POST /api/login/plex-auth` | Starts a user session after a Plex Auth login. |
| `POST /api/logout` | Ends a session and clears the cookie. |
| `GET /api/get/poster/:serverHash/:filename` | Gets a poster image. |
| `POST /api/download/poster` | Asks Wrapperr to download a poster. |
| `POST /api/login/admin` | Starts an admin session. |
| `POST /api/create/admin` | Creates the admin account. |

### `POST /api/create/admin`

Creates the admin account and claims the server.

**Parameters:**

| Name | Type | Required | Default | Description |
|---|---|---|---|---|
| `admin_username` | string | Yes | None | The admin name. Four characters or more. |
| `admin_password` | string | Yes | None | The admin password. Eight characters or more. |

**Return value:** A message and a session cookie for the admin.

**Errors:**

| Code | Cause |
|---|---|
| `400` | The admin account exists already, the body is wrong, or a value is too short. |

### `POST /api/login/admin`

Starts an admin session.

**Parameters:**

| Name | Type | Required | Default | Description |
|---|---|---|---|---|
| `admin_username` | string | Yes, if `basic_auth` is `false` | None | The admin name. |
| `admin_password` | string | Yes, if `basic_auth` is `false` | None | The admin password. |
| `admin_mfa_code` | string | Yes, if MFA is on | None | The one-time code. |

With `basic_auth` set to `true`, send the name and the password in the `Authorization: Basic` header. Send `admin_mfa_code` in the JSON body.

**Return value:** A message and the cookie `wrapperr-admin`.

**Errors:**

| Code | Cause |
|---|---|
| `400` | The admin account does not exist, or the body is wrong. |
| `401` | The name or the password is wrong, or the MFA code is missing or wrong. |
| `429` | The client has 10 failed attempts in 15 minutes. |

**Example:**

```sh
curl -X POST http://localhost:8282/api/login/admin \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:8282" \
  -d '{"admin_username":"<admin-name>","admin_password":"<admin-password>"}'
```

### `POST /api/logout`

Ends a session and clears its cookie.

**Parameters:**

| Name | Type | Required | Default | Description |
|---|---|---|---|---|
| `session` | string | Yes | None | `admin` or `user`. |

If the session is `admin` and valid, Wrapperr ends all admin sessions.

**Errors:**

| Code | Cause |
|---|---|
| `400` | The value of `session` is not `admin` or `user`. |

### `GET /api/get/poster/:serverHash/:filename`

Gets a poster image from the poster cache.

Wrapperr examines `serverHash` and `filename` against a fixed pattern. Wrapperr also makes sure that the path stays in the poster directory. If the file does not exist, the status is `404`. The front end then calls `POST /api/download/poster`.

### `POST /api/download/poster`

Asks Wrapperr to download one poster from Tautulli.

**Parameters:**

| Name | Type | Required | Default | Description |
|---|---|---|---|---|
| `server_hash` | string | Yes | None | The hash of the Tautulli server. |
| `rating_key` | integer | Yes | None | The rating key of the item. |
| `thumb_path` | string | Yes | None | The thumb path that Wrapperr listed for the item. |

Wrapperr accepts only references that it listed for a statistics page or a share link. With `plex_auth` set to `true`, the call needs a user session.

## Endpoints for statistics and share links

### `POST /api/get/statistics`

Gets the statistics for one user and for the whole server.

**Parameters:**

| Name | Type | Required | Default | Description |
|---|---|---|---|---|
| `plex_identity` | string | Yes, if `plex_auth` is `false` | None | The Plex user name or e-mail address. |

With `plex_auth` set to `true`, the user session identifies the user. The body can be empty.

**Return value:** A JSON object that holds the statistics of the user and of the server. TODO: confirm with maintainer – list the fields of the statistics object.

**Errors:**

| Code | Cause |
|---|---|
| `400` | Wrapperr is not configured, or `plex_identity` is empty and `plex_auth` is `false`. |
| `401` | The session is not valid, or the user is not active. |
| `404` | No user matches `plex_identity`. |
| `429` | The client made more than 30 requests in one minute. |
| `500` | The user check or the download from Tautulli failed. |

### `POST /api/create/share-link`

Creates a share link for the statistics of one user.

**Parameters:** None are necessary. Wrapperr calculates the statistics again on the server. It does not accept statistics from the client.

**Return value:** A message and the data of the new link. TODO: confirm with maintainer – list the fields.

**Errors:**

| Code | Cause |
|---|---|
| `400` | `create_share_links` is `false`, or Wrapperr is not configured. |
| `429` | The client made more than 10 requests in one minute. |

With `plex_auth` set to `true`, the link name is the user ID. Without Plex Auth, the link name is a UUID. A share link stops to work after seven days. Housekeeping then removes the file.

### `POST /api/get/share-link`

Gets the saved statistics of a share link.

**Parameters:**

| Name | Type | Required | Default | Description |
|---|---|---|---|---|
| `hash` | string | Yes | None | The hash of the link. |

**Errors:**

| Code | Cause |
|---|---|
| `400` | The hash is not valid, or the link expired. |

## User endpoints

These endpoints need a Plex user session.

| Endpoint | Purpose |
|---|---|
| `POST /api/get/login-url` | Creates a Plex Auth PIN. The body has `home_url`. |
| `POST /api/validate/plex-auth` | Examines the user session and renews the cookie. |
| `POST /api/get/user-share-link` | Gets the share link of the user. |
| `POST /api/delete/user-share-link` | Deletes the share link of the user. |

## Admin endpoints

These endpoints need an admin session.

| Endpoint | Purpose |
|---|---|
| `POST /api/validate/admin` | Examines the admin session and renews the cookie. |
| `POST /api/get/tautulli-connection` | Tests the connection to one Tautulli server. |
| `POST /api/get/seerr-connection` | Tests the connection to the Seerr server. |
| `POST /api/get/config` | Gets the configuration. The answer hides the private key and the API keys. |
| `POST /api/set/config` | Changes the configuration. |
| `POST /api/update/admin` | Changes the admin name or password. It needs `admin_password_original`. |
| `POST /api/mfa/enroll` | Starts the MFA enrollment and gives a secret and a QR code. |
| `POST /api/mfa/activate` | Turns MFA on. The body has `secret`, `admin_mfa_code` and `admin_password`. |
| `POST /api/mfa/disable` | Turns MFA off. The body has `admin_password`. |
| `POST /api/get/log` | Gets the last lines of the log file. |
| `POST /api/get/timezones` | Gets the list of time zones. |
| `POST /api/get/themes` | Gets the list of themes. |
| `POST /api/get/cache-statistics` | Downloads days into the cache. The body has `cache_limit`. |
| `POST /api/get/users` | Gets all users. |
| `POST /api/get/users/:userId` | Gets one user. |
| `POST /api/get/users/:userId/statistics` | Gets the statistics of one user. |
| `POST /api/get/users/:userId/ignore` | Ignores or restores one user. The body has `user_ignore`. |
| `POST /api/sync/users` | Copies the Tautulli users into `config/users.json`. |
| `POST /api/clean/poster-cache` | Removes all posters. |

A password change, an MFA change and an admin logout end all admin sessions.

### `POST /api/get/cache-statistics`

Downloads days of watch history into the cache.

**Parameters:**

| Name | Type | Required | Default | Description |
|---|---|---|---|---|
| `cache_limit` | integer | Yes | None | The maximum number of days to download in this request. |

**Errors:**

| Code | Cause |
|---|---|
| `400` | `cache_limit` is less than `1`, or the body is wrong. |
| `500` | The download failed. |

Call this endpoint again until the answer shows that the caching is complete.

## Web pages

| Path | Page |
|---|---|
| `/` | The front page and the wrapped page. |
| `/admin` | The admin start page and login. |
| `/admin/tautulli` | The Tautulli servers. |
| `/admin/seerr` | The Seerr connection. |
| `/admin/settings` | The settings. |
| `/admin/customization` | The texts, the cards and the theme. |
| `/admin/caching` | The cache. |
| `/admin/logs` | The log file. |
| `/admin/users` | The users. |
| `/themes/<id>/<file>` | A file of a theme. |

If `disable_admin_page` is `true`, the paths under `/admin` do not exist. The admin API endpoints stay active.
