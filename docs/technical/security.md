# Security

This document describes how Wrapperr protects access and data, and how to harden an installation.

## Authentication model

Wrapperr has two kinds of session: the admin session and the user session. Each session is a JWT in an `HttpOnly` cookie. The JWT uses the algorithm HS256 and the `private_key`. A session lasts three days.

| Cookie | Holds |
|---|---|
| `wrapperr-admin` | The admin JWT. It has the admin session epoch. |
| `wrapperr-user` | The user JWT. With Plex Auth, it has the encrypted Plex token. |

Page scripts cannot read the cookies. The cookie has `SameSite=Strict`. A client that is not a browser can send the JWT in an `Authorization: Bearer` header.

## Admin account

- The first caller of `POST /api/create/admin` becomes the admin. After that, the endpoint refuses all calls.
- Wrapperr stores a hash of the admin password. It does not store the password.
- An admin can turn on MFA with a time-based one-time code. To change the password or the MFA state, the admin must enter the current password again.
- A password change, an MFA change and a logout raise the admin session epoch. This step ends all admin sessions. It does not end user sessions.
- Wrapperr limits failed password checks to 10 for each client IP address in 15 minutes.
- If a JWT has no epoch claim, Wrapperr refuses it. JWTs from versions before 3.4.0 have no epoch.

> **WARNING:** Create the admin account immediately after the first start. Before that, any client that can reach `/admin` can claim the server.

## User identity

- With `plex_auth` set to `true`, the user logs in at plex.tv. Wrapperr gets the account from plex.tv and uses the account ID as the user ID. A user can see only their own statistics.
- With `plex_auth` set to `false`, a user types a name or an e-mail address. Anyone who knows this value can see the statistics of that user.

Wrapperr encrypts the Plex token in the user JWT with AES-GCM.

## Cross-site protection

- The routes that log in, log out or claim the server accept only requests from the same origin. This rule prevents login CSRF.
- A request with a cookie must come from the same origin.
- Wrapperr has no CORS headers.
- Each response has a strict Content-Security-Policy. It allows scripts from the same origin only. Inline scripts and `on*` attributes do not run.
- Each response has the header `X-Frame-Options: DENY`.

## Outbound requests

- Wrapperr builds Tautulli and Seerr URLs with a host check.
- Wrapperr does not follow redirects from Tautulli. The timeout is 30 seconds.
- Wrapperr writes upstream answers to the log with the API key removed. It does not send them to the client.
- A development option can point Wrapperr to another Plex server. It is in memory only. The admin API cannot set it. Do not use it in production.

## Files and share links

- Wrapperr writes `config/wrapperr.log` with the permission `0600`.
- Share link names and poster file names must match fixed patterns. Wrapperr also makes sure that each path stays in its base directory.
- A share link holds statistics that the server calculated. It does not hold data that a client sent.
- Wrapperr removes a share link after seven days.

## Request limits

| Limit | Value |
|---|---|
| Maximum request body | 4 MiB |
| Header read timeout | 10 seconds |
| Request read timeout | 60 seconds |
| Idle connection timeout | 120 seconds |

Wrapperr has no write timeout, because a cold cache can need minutes to build the statistics.

## Hardening checklist

**Procedure:**
1. Create the admin account at the first start.
2. Turn on MFA for the admin.
3. Use a long admin password.
4. Use HTTPS. Put a reverse proxy with TLS in front of Wrapperr, or add `config/cert.pem` and `config/key.pem`.
5. Set `plex_auth` to `true`.
6. Set `trusted_proxies` to the address of your reverse proxy. Leave it empty if you have no reverse proxy.
7. Set `disable_admin_page` to `true` when you do not need the admin pages. Restart Wrapperr.
8. Set `create_share_links` to `false` if you do not need share links.
9. Limit the access to the config directory to the user of the process.
10. Keep `use_logs` set to `true`, and examine the log file.

## Secrets in the config directory

| File | Secret |
|---|---|
| `config/config.json` | `private_key`, Tautulli API keys, Seerr API key. |
| `config/admin.json` | Hash of the admin password, MFA secret. |
| `config/key.pem` | The TLS private key. |
| `config/wrapperr.log` | Client IP addresses and user names. |

> **WARNING:** Do not put the config directory in a public repository or a shared folder. The files give full control of the server.

## Report a vulnerability

Do not open a public issue or pull request for a vulnerability. Use a GitHub Security Advisory for the repository.
