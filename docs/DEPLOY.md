# Deploying qelvian.net

The site is a set of static pages. It is uploaded to the cPanel host over FTP. Nothing runs on the server except Apache: there is no PHP and no private config.

The forms and the chat use outside services, set in `src/data/services.json`:

| Service | What it does | Where it is managed |
| --- | --- | --- |
| Formspree | Receives the contact form and the newsletter form and emails them to you | formspree.io (forms `xnpvzvao` contact, `xaejbjwk` newsletter) |
| Google reCAPTCHA (v2 checkbox) | The "I'm not a robot" box on both forms | google.com/recaptcha/admin |
| Chatwoot | The chat button on every page | app.chatwoot.com |

## Once, in the services' own dashboards

1. **Formspree, both forms**: open each form's settings, turn on reCAPTCHA with your own key, and paste the reCAPTCHA **secret** key there. The secret key belongs only in Formspree. Never put it in this project, which is public on GitHub.
2. **reCAPTCHA**: check that `qelvian.net` is in the key's list of domains.
3. **Formspree**: set the email address that should receive the messages.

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

4. Check the live site:

   ```
   npm run check:exposure
   ```

   This asks the live site for `.env`, `.git`, tools, source and source maps, and fails if any of them is served. It also checks the http to https and www redirects and the 404 status. Fix anything it reports before announcing the site.

5. Send one test message through the contact form and one newsletter sign-up, and check that both arrive from Formspree. Open the chat button and send a test message to Chatwoot.

## Every update after that

```
npm run build
npm run deploy
```

Only files that changed are uploaded. Nothing on the server is ever deleted.

## Uploading by hand instead

`npm run build` puts the finished site in `dist/`, including its `.htaccess` file.

1. Turn on "Show hidden files" in your FTP program or in cPanel File Manager, so `.htaccess` is uploaded and visible.
2. Upload the **contents** of `dist/` into `public_html` (not the `dist` folder itself).
3. Run `npm run check:exposure`.

## Files that must never be overwritten on the server

The deploy tool never uploads or replaces any `config.php`, `.env`, `store/` folder, log file or anything under `api/private/`, in case such files exist on the server from earlier set-ups.

## What the main .htaccess does

- Sends `http://` and `www.` requests to `https://qelvian.net` with a permanent redirect.
- Serves `/product`, `/privacy` and `/terms` from their pre-rendered files.
- Answers unknown addresses with the styled 404 page and a real 404 status.
- Refuses dot files, source folders, logs, JSON data, PHP files and source maps.
- Sets security headers (HSTS, CSP, no framing, no sniffing), caching (hashed assets for a year, pages always revalidated) and compression where the host has it.
- The CSP allows only these outside addresses: Google (maps and reCAPTCHA: www.google.com, maps.google.com, www.gstatic.com), Formspree (formspree.io) and Chatwoot (app.chatwoot.com). If you add another outside service, add it to `server/htaccess.template` too.

## Troubleshooting

- **Deploy says "Missing .deploy.env"**: create it from `.deploy.env.example`.
- **TLS errors on connect**: some hosts use a certificate for their own server name. Use that name as `FTP_HOST`, or as a last resort add `FTP_INSECURE_TLS=true` to `.deploy.env`.
- **Forms say "The robot check did not go through"**: the reCAPTCHA secret key in Formspree does not match the site key in `src/data/services.json`, or qelvian.net is missing from the key's domains.
- **The robot box says the domain is not supported**: add the domain in the reCAPTCHA admin.
- **Messages are not arriving**: look in the Formspree dashboard, where every submission is listed, and check the notification email set there.

## Testing the upload locally

`node tests/deploy/ftp-deploy.test.mjs` runs the deploy tool against a local FTP server and checks that it uploads only changed files, never deletes and never touches private files.
