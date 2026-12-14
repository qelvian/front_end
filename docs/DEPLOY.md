# Deploying qelvian.net

The site is a set of static pages plus three small PHP files for the forms. It is uploaded to the cPanel host over FTP. Nothing runs on the server except Apache and PHP (8.1 or newer).

## What you need once

1. **FTP details** from the host: server name, user name, password, and the folder that holds the website (usually `public_html`).
2. **Node.js 20 or newer** on your own computer, to build and upload.
3. **HTTPS switched on** for qelvian.net in cPanel (SSL/TLS Status, AutoSSL). The site sends every visitor to `https://qelvian.net`, so it must work before you upload.

## First time

1. Copy `.deploy.env.example` to `.deploy.env` in the project folder. (A blank `.deploy.env` already exists; it is never committed.)
2. Fill it in:
   - `FTP_HOST`, `FTP_USER`, `FTP_PASSWORD`
   - `FTP_PORT=21` and `FTP_SECURE=true` (explicit TLS). If the host does not offer FTPS, set `FTP_SECURE=false`.
   - `REMOTE_ROOT`: the website folder as the FTP account sees it, for example `public_html`.
   - `REMOTE_PRIVATE`: a folder **beside** the website folder for private data, for example `qelvian-private`. Leave it blank if the FTP account can only see inside `public_html`.
3. Run:

   ```
   npm install
   npm run build
   npm run deploy -- --dry-run
   ```

   The dry run lists what would be uploaded and changes nothing. If the list looks right:

   ```
   npm run deploy
   ```

4. Set up the private config on the server (once). Using cPanel File Manager:
   - If you set `REMOTE_PRIVATE`, deploy has created `qelvian-private/config.php` next to `public_html`. Otherwise create `public_html/api/private/config.php` by copying `server/config.example.php`.
   - Edit it and fill in:
     - `notify_email`: the address that should receive contact form messages. Until you fill it in, messages are still saved, and each missing email is noted in `store/mail.log`.
     - `from_email`: an address on a domain the host may send mail for, for example one on qelvian.net.
     - `salt`: a long random string (40 or more characters). It scrambles IP addresses for the rate limit.
   - Save. Nothing else needs changing.

5. Check the live site:

   ```
   npm run check:exposure
   ```

   This asks the live site for private files, the store, `.env`, `.git`, tools and source maps, and fails if any of them is served. It also checks the http to https and www redirects and the 404 status. Fix anything it reports before announcing the site.

6. Send one test message through the contact form and one newsletter sign-up, and check that the message arrives at `notify_email`.

## Every update after that

```
npm run build
npm run deploy
```

Only files that changed are uploaded. Nothing on the server is ever deleted.

## Uploading by hand instead

`npm run build` puts the finished site in `dist/`. It holds everything the server needs, including the `.htaccess` files (in `dist/`, `dist/api/`, `dist/api/lib/` and `dist/api/private/`).

1. Turn on "Show hidden files" in your FTP program or in cPanel File Manager, so the `.htaccess` files are uploaded and visible.
2. Upload the **contents** of `dist/` into `public_html` (not the `dist` folder itself).
3. The first time only, create `public_html/api/private/config.php` from `server/config.example.php` and fill it in as in step 4 above.
4. On later uploads, do not delete or replace `api/private/config.php` or `api/private/store/`.
5. Run `npm run check:exposure`.

## Files that must never be overwritten on the server

Deploy is built to leave these alone; do not replace them by hand either:

| Where | What |
| --- | --- |
| `qelvian-private/config.php` or `public_html/api/private/config.php` | Owner email, sender address and salt |
| `qelvian-private/store/` or `public_html/api/private/store/` | `submissions.json` (contact messages), `subscribers.json` (newsletter), `ratelimits.json`, `mail.log` |
| any `.env` file | |

Back up the store folder from time to time with cPanel File Manager (download it).

## How the private folder is protected

- Best case: the store and config sit outside `public_html`, where the web server cannot serve them at all.
- Fallback: they sit in `public_html/api/private/`, which has its own `.htaccess` with `Require all denied`, and the main `.htaccess` refuses `api/private`, `api/lib` and `api/templates` as well.
- `npm run check:exposure` proves it from the outside after each deploy.

## What the main .htaccess does

- Sends `http://` and `www.` requests to `https://qelvian.net` with a permanent redirect.
- Serves `/product`, `/privacy`, `/terms` and `/unsubscribe` from their pre-rendered files.
- Answers unknown addresses with the styled 404 page and a real 404 status.
- Refuses dot files, source folders, logs, JSON data and source maps.
- Sets security headers (HSTS, CSP, no framing, no sniffing), caching (hashed assets for a year, pages always revalidated) and compression where the host has it.

## Troubleshooting

- **Deploy says "Missing .deploy.env"**: create it from `.deploy.env.example`.
- **TLS errors on connect**: some hosts use a certificate for their own server name. Use that name as `FTP_HOST`, or as a last resort add `FTP_INSECURE_TLS=true` to `.deploy.env`.
- **Forms answer "We could not save this"**: the store folder is not writable. In File Manager, give the private folder permissions 700 (or 755 if the host requires it).
- **Contact messages are not arriving**: look in `store/mail.log`. If it says "no valid recipient", fill in `notify_email`. If it says "failed", ask the host whether PHP `mail()` is enabled. The messages themselves are always in `submissions.json`.

## Testing the upload locally

`node tests/deploy/ftp-deploy.test.mjs` runs the deploy tool against a local FTP server and checks that it uploads only changed files, never deletes and never touches private files.
