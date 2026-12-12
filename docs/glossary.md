# Glossary

This glossary lists the technical names and technical verbs for this project. All documentation must use these terms.

| Term | Type | Definition | Do not use |
|---|---|---|---|
| admin | Technical name | The one person who manages Wrapperr through the admin pages. | administrator, superuser |
| admin page | Technical name | A web page under `/admin` where the admin changes settings. | dashboard, control panel |
| API | Technical name | The HTTP interface under `/api` that the web pages and other clients use. | backend, web service |
| cache | Technical name | The file `config/cache.json`, which holds watch history that Wrapperr already downloaded. | store, buffer |
| config directory | Technical name | The directory `config`, where Wrapperr keeps all its files. | data folder, data directory |
| configuration file | Technical name | The file `config/config.json`, which holds the settings. | settings file |
| container | Technical name | A Docker process that runs Wrapperr. | pod, instance |
| cookie | Technical name | A small value that the browser sends with each request to keep the session. | token (for the browser value) |
| endpoint | Technical name | One URL path of the API, together with its HTTP method. | route, call |
| flag | Technical name | A command-line option, for example `--port`. | switch, argument |
| HTTP Basic | Technical name | A login method where the browser asks for a user name and a password. | basic login |
| JWT | Technical name | A signed value that proves a session. The server writes it into a cookie. | session token |
| MFA | Technical name | Multi-factor authentication. Wrapperr uses a time-based one-time code (TOTP). | two-factor, 2FA |
| Plex Auth | Technical name | The login method where the user signs in with a Plex account. | Plex login, Plex SSO |
| poster | Technical name | A cover image of a movie, a show or an album. | thumbnail, artwork |
| private key | Technical name | The secret value in the configuration file that signs each JWT. | signing secret |
| reverse proxy | Technical name | A server in front of Wrapperr that forwards requests to it. | gateway, load balancer |
| Seerr | Technical name | An optional request manager that Wrapperr can read for request statistics. | Overseerr, Jellyseerr |
| session | Technical name | The period in which a user or the admin stays logged in. A session lasts three days. | login period |
| share link | Technical name | A URL that shows a saved copy of the statistics of one user. | shareable link, shared link |
| statistics | Technical name | The summary that Wrapperr builds from the watch history of one user or of all users. | stats, wrap, recap |
| Tautulli | Technical name | The program that records the Plex watch history. Wrapperr reads it. | Tautulli instance |
| Tautulli server | Technical name | One Tautulli connection in the Wrapperr configuration. | Tautulli connection |
| timeframe | Technical name | The period that the statistics cover. It has a start and an end. | date range, period |
| trusted proxy | Technical name | A reverse proxy whose forwarding headers Wrapperr accepts. | allowed proxy |
| user | Technical name | A person who looks at the statistics. Tautulli identifies this person with a `user_id`. | viewer, customer |
| wrapped page | Technical name | The page that shows the statistics as a series of cards. | wrapped site |
| back up | Technical verb | To copy files to a safe place. | save a copy |
| cache (verb) | Technical verb | To download watch history and save it in the cache. | prefetch, pre-load |
| configure | Technical verb | To change settings. | set up, customize |
| download | Technical verb | To get data from a server. | fetch, pull |
| log in | Technical verb | To start a session. | sign in, authenticate |
| log out | Technical verb | To end a session. | sign out |
| restart | Technical verb | To stop Wrapperr and start it again. | reboot, bounce |
