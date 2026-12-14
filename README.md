# qelvian.net

The product landing page for Qelvian: React, pre-rendered to static HTML, with two small PHP form handlers for cPanel hosting.

## Run it locally

```
npm install
npm run dev          # Vite dev server at http://localhost:5173 (forms need the PHP preview below)
npm run build        # production build into dist/ (upload its contents, .htaccess included)
npm run serve        # serves dist/ with PHP at http://127.0.0.1:4173, forms included
```

`npm run serve` keeps local form submissions in `storage/local/` (git-ignored).

## Tests

```
npm test             # Vitest and Testing Library: atlas, path tracer, plans, testimonials, forms, header, footer
npm run test:php     # PHP form handlers
npm run test:static  # contrast, HTML validation, wording and claims scans, links, no-JS text, Apache .htaccess, FTP deploy
npm run test:e2e     # Playwright at 360, 390, 768, 1024 and 1440 px, with axe (build first)
npm run lighthouse   # Lighthouse, median of 3 runs per page, mobile and desktop (build, then npm run serve)
npm run screenshots  # docs/screenshots at 1440, 768, 360 (build first; starts its own preview)
```

## Docs

- [docs/DEPLOY.md](docs/DEPLOY.md): uploading to cPanel, the private config, files never to overwrite
- [docs/CONTENT.md](docs/CONTENT.md): editing plans, testimonials, contact details and the FAQ
- [docs/COLOURS.md](docs/COLOURS.md): the colour tokens and the contrast rules
