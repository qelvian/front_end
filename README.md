# qelvian.net

The product landing page for Qelvian: React, pre-rendered to static HTML for cPanel hosting. The forms go to Formspree with Google reCAPTCHA, and Chatwoot runs the chat (addresses and keys in `src/data/services.json`).

## Run it locally

```
npm install
npm run dev          # Vite dev server at http://localhost:5173
npm run build        # production build into dist/ (upload its contents, .htaccess included)
npm run serve        # serves dist/ with PHP's built-in server at http://127.0.0.1:4173, as Apache would
```

Forms sent from a local preview really go to Formspree. The reCAPTCHA box only works on qelvian.net unless you add your local address to the key's domains.

## Tests

```
npm test             # (run from PowerShell, not Git Bash) Vitest and Testing Library: atlas, path tracer, plans, testimonials, forms, header, footer
npm run test:static  # contrast, HTML validation, wording and claims scans, links, no-JS text, Apache .htaccess, FTP deploy
npm run test:e2e     # Playwright at 360, 390, 768, 1024 and 1440 px, with axe (build first)
npm run lighthouse   # Lighthouse, median of 3 runs per page, mobile and desktop (build, then npm run serve)
npm run screenshots  # docs/screenshots at 1440, 768, 360 (build first; starts its own preview)
```

## Docs

- [docs/DEPLOY.md](docs/DEPLOY.md): uploading to cPanel, the Formspree, reCAPTCHA and Chatwoot settings
- [docs/CONTENT.md](docs/CONTENT.md): editing plans, testimonials, contact details and the FAQ
- [docs/COLOURS.md](docs/COLOURS.md): the colour tokens and the contrast rules
