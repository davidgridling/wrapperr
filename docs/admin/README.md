# Admin guide

This guide tells the admin how to configure and operate Wrapperr with the admin pages.

## Pages of the admin

The sidebar on the left shows the admin pages. After you log in, you see the sidebar on each page.

| Page | Purpose | Guide |
|---|---|---|
| Overview | Shows each page and which pages need setup. | This document |
| Tautulli | Connects Wrapperr to the Tautulli servers. | [Connect Tautulli and Seerr](connect-servers.md) |
| Seerr | Adds request statistics. | [Connect Tautulli and Seerr](connect-servers.md) |
| Settings | Sets the period, the time zone, the sign-in method and the cache. | [Settings](settings.md) |
| Customization | Sets the look, the cards, the texts and the language. | [Customization](customization.md) |
| Caching | Downloads the watch history before users ask for it. | [Cache the watch history](caching.md) |
| Log | Shows the log file. | [Users and log](users-and-log.md) |
| Users | Shows the users and lets you preview their statistics. | [Users and log](users-and-log.md) |
| Account | Changes the admin name and password, and sets MFA. | This document |

The button **Sign out** is at the bottom of the sidebar.

## Set up Wrapperr in the correct order

**Prerequisites:**
- Wrapperr runs. See [Installation](../technical/installation.md).

**Procedure:**
1. Create the admin account. See "Create the admin account".
2. Connect a Tautulli server. See [Connect Tautulli and Seerr](connect-servers.md).
3. Set the period and the time zone. See [Settings](settings.md).
4. Change the look and the texts. See [Customization](customization.md).
5. Fill the cache. See [Cache the watch history](caching.md).
6. Open the front page and make sure that your own statistics show.

The page **Overview** helps you. A tile shows the badge **Needs setup** if the page is not complete. The tile for **Caching** stays off until the pages Tautulli, Settings and Customization are complete. The tile for **Log** stays off if **Log to file** is off.

## Create the admin account

**Procedure:**
1. Open `/admin` in a browser.
   Result: The page shows **Create admin**.
2. In **Set an admin username**, enter a name of four characters or more.
3. In **Set an admin password**, enter a password of eight characters or more.
4. In **Repeat the password**, enter the password again.
5. Click **Create account**.
   Result: Wrapperr logs you in and shows the page **Overview**.

> **WARNING:** Do this step directly after the first start. Until you do, any person who can reach `/admin` can create the admin account.

## Log in

**Procedure:**
1. Open `/admin` in a browser.
   Result: The page shows **Admin login**.
2. Enter your **Username** and your **Password**.
3. If MFA is on, enter the 6-digit code in **MFA code**.
4. Click **Log in**.
   Result: The page shows **Overview**.

If you enter a wrong password 10 times in 15 minutes, Wrapperr blocks more attempts from your IP address. Wait 15 minutes.

If **Use HTTP Basic auth** is on, the browser first asks for the name and the password. Then the page asks for the MFA code, if MFA is on.

## Change the admin name or password

**Procedure:**
1. In the sidebar, click **Account**.
2. In the section Username and password, enter the new name in **Update admin username**.
3. Enter the new password in **Update admin password**.
4. Enter the password again in **Repeat the password**.
5. Enter your present password in **Current password**.
6. Click **Update account**.
   Result: Wrapperr ends all admin sessions. You must log in again.

## Turn on MFA

**Prerequisites:**
- An authenticator app that makes time-based codes.

**Procedure:**
1. In the sidebar, click **Account**.
2. In the section Multi-factor authentication, click **Enable MFA**.
   Result: The page shows a secret and a QR code.
3. Add the account to your authenticator app. Scan the QR code, or enter the secret.
4. Enter the code from the app in **Authenticator code**.
5. Enter your password in **Current admin password**.
6. Click **Activate**.
   Result: The section shows that MFA is on. Wrapperr ends all admin sessions.

To cancel the enrollment, click **Cancel**.

## Turn off MFA

**Procedure:**
1. In the sidebar, click **Account**.
2. In **Confirm admin password to disable**, enter your password.
3. Click **Disable MFA**.
   Result: The section shows that MFA is off. Wrapperr ends all admin sessions.

> **CAUTION:** Keep a way to log in if you lose your phone. Wrapperr has no recovery code. See [Troubleshooting](../technical/troubleshooting.md).

## Sign out

Click **Sign out** in the sidebar. Wrapperr ends all admin sessions, not only the session of this browser.
