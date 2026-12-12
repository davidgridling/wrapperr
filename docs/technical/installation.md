# Installation

This document tells you how to install Wrapperr and how to do the first configuration.

## Prerequisites

- A Tautulli server that already records Plex watch history.
- The Tautulli API key. It is in the Tautulli settings, in the section for web interface.
- A network path from the Wrapperr host to the Tautulli server.
- For Plex Auth: a network path from the browser of each user to plex.tv.
- One of these: a Wrapperr release file, Go, or Docker.

## Start from a release

**Procedure:**
1. Download the release file for your operating system from the Wrapperr release page on GitHub.
2. Put all files of the release in one directory.
3. Start the program `wrapperr`.
   Result: The log shows `Starting using HTTP.` and the port number.
4. Open `http://localhost:8282` in a browser.
   Result: The front page of Wrapperr opens.

> **NOTE:** The operating system or the firewall can show a warning at the first start.

Wrapperr must start in the directory that holds the directory `web`. Wrapperr creates the config directory at the first start.

## Build from source

**Prerequisites:**
- Go. Use the version in the file `go.mod`.

**Procedure:**
1. Download the source code of the version that you want.
2. Open a terminal in the root directory of the source code.
3. Run `go build`.
4. Run `./wrapperr`. On Windows, run `wrapperr.exe`.
   Result: The log shows `Starting using HTTP.`.

## Run in Docker

The image runs the program `/app/wrapperr` through the script `/app/entrypoint.sh`. The config directory in the container is `/app/config`.

**Procedure:**
1. Create a directory on the host for the config directory, for example `./config`.
2. Find the owner of this directory with `ls -ln`.
3. Start the container with the volume and the same owner.

```sh
docker run -d --name wrapperr \
  -p 8282:8282 \
  -e PUID=1000 -e PGID=1000 \
  -e TIMEZONE=Europe/Paris \
  -v ./config:/app/config \
  aunefyren/wrapperr:latest
```

4. Open `http://localhost:8282` in a browser.
   Result: The front page of Wrapperr opens.

If the container starts as root, the entrypoint script changes the owner of `/app/config` to `PUID:PGID`. Then it runs Wrapperr as that user. If you start the container with `--user`, the script runs Wrapperr as that user and ignores `PUID` and `PGID`.

> **CAUTION:** Mount `/app/config` as a volume. If you do not, Wrapperr loses all settings and the cache when the container is removed.

## Do the first configuration

**Procedure:**
1. Open `http://localhost:8282/admin`.
   Result: The page asks you to create the admin account.
2. Enter an admin user name of four characters or more.
3. Enter an admin password of eight characters or more.
4. Click the button to create the admin account.
   Result: Wrapperr logs you in.
5. Open the Tautulli page.
6. Enter the address, the port and the API key of the Tautulli server.
7. Click the test button.
   Result: Wrapperr shows that the connection works.
8. Save the Tautulli server.
9. Open the page **Wrapperr Settings**.
10. Select the time zone and the timeframe.
11. Make sure that **Cache results for later use** is on.
12. Save the settings.
13. Open the page **Caching**.
14. Click **Cache** and wait until the caching ends.
    Result: The cache holds the days of the timeframe.

> **WARNING:** Create the admin account immediately after you start Wrapperr on a network that other people can reach. Until you do, any person who opens `/admin` can claim the server.

Next, read [Configuration](configuration.md), [Security](security.md) and [Operation](operation.md).
