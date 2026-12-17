# Progress

## Current phase
Done (phase 8 complete). Live FTP, HTTPS and mail delivery can only be checked on the real host.

## Done
- Phase 0: empty folder; toolchain is Node 24, PHP 8.2 (no Python), Playwright browsers installed, npm registry reachable.
- Dependencies installed: react 19, react-router 8, vite 8 (dev), vitest 5, playwright, html-validate, basic-ftp, ftp-srv, lighthouse.
- Fonts self-hosted in public/fonts (Bricolage Grotesque variable with wdth 75 to 100, Hanken Grotesk variable, DM Mono 400/500), OFL licences alongside.

## Plan
- Pre-render: Vite client build + SSR build of src/entry-server.tsx, rendered with react-dom/static so lazy chunks (Atlas, path tracer) resolve at build time; client hydrates.
- `no-js`/`js` class on html set by a tiny inline script (hash added to the CSP) so interactive-only controls hide without JS and the list view shows instead.
- PHP in server/api (contact, newsletter, unsubscribe); private store outside the document root when possible, else api/private with deny-all.
- PHP form fallbacks render a pre-rendered message template (api/templates/message.html) so normal posts get a styled page.
- Local preview: `php -S` with tools/router.php that emulates the .htaccess rules, so Playwright and Lighthouse test the real build including forms.

- Phase 1: tokens.css (four brand colours, everything else color-mix), base.css, fonts, header (active link via IntersectionObserver, mobile sheet with focus trap), footer with the single newsletter field, pre-render via tools/build.mjs, local PHP preview (tools/serve.mjs + tools/router.php). Tests: 6 unit tests pass.
- Phase 2: hero and Atlas (19 sample entities, 26 relationships, filters, search, pin panel, keyboard, list view, aria-live), code-split and pre-rendered without inline scripts (first pass resolves lazy chunks, final pass uses renderToString so the CSP holds). Tests: 23 pass.
- Phase 3: sections 01 What it keeps (mosaic), 02 How it works (staircase + measured ribbon), 03 Trace a connection (BFS path tracer, lazy), 04 Built for teams (scroll-snap strip). Overflow checker (tools/check-overflow.mjs) clean at 360 to 1440. Tests: 29 pass.

- Phase 4: 05 Governance (nested shapes, history ribbon, giant numeral), 06 Technical showcase (stacked layers, proposed layer outlined, notice sticker, trademark line, torn not-included note), testimonials component (hidden while empty), 07 Plans (subgrid rows, null-safe), 08 FAQ (native details, sticky side). Tests: 37 pass.
- Phase 5: contact section and form, newsletter, unsubscribe, PHP handlers with locking store, hashed-IP rate limits, retention pruning, mail logging, HTML fallback via pre-rendered message template. PHP tests: 38 checks pass. Unit tests: 47 pass. No-JS post verified in a browser.
- Phase 6: favicon set, app icons and OG image drawn from tokens (tools/make-images.mjs), manifest, per-route meta, Organization/WebSite/FAQPage JSON-LD, sitemap, robots. Ink darkened to 38% raspberry so ink on amber passes 4.5:1 (axe caught it). HTML valid, output checks pass.
- Phase 7: tools/ftp-deploy.mjs (changed files only, retries, never deletes, protected paths), tools/check-exposure.mjs, docs (DEPLOY, CONTENT, COLOURS), README. FTP deploy test against local ftp-srv passes. Real Apache test of the generated .htaccess (XAMPP) passes, including https/www redirects and real 404s.

- Phase 8: full QA. Fixed: Atlas list widening the phone layout (grid columns now minmax(0, 1fr) everywhere), path tracer selects running off the card at 360, the giant "05" behind text on phone, the arch domes clipping showcase labels, the plan tab shadow crossing plan names, the hero's empty top right at wide screens, and identical-looking showcase arches. Mobile start-up work cut with content-visibility on off-screen sections (median mobile performance on home 91 to 99); the first jump to a section lays everything out so jumps land exactly. Lighthouse tool runs three fresh-browser audits per route and keeps the median; Chromium starts through Playwright because Windows policy closes a chrome-launcher Chrome. Overflow checker now also catches elements cut off at the screen edge. Screenshot tool runs its own preview with a throwaway store and hides the fixed header in section captures.

- Change request (11 December 2026): "Product" removed from the header and footer. New separate page /product, titled Qelvian Q.1, reached from an "Explore Qelvian Q.1" button in the home hero. "What Q.1 keeps" moved there from the home page (home sections renumbered 01 to 08), plus a sample record, access roles and a does-not list. Click-to-load Google Maps for both offices in the contact section (no request to Google before the click; plain link without scripts); CSP allows Google frames only; privacy notice updated. Section jumps from another page now hold their target while on-demand parts load, and use instant scrolling. Tests: 55 unit, 135 browser, all static checks pass.

- Change request: the header "Talk to us" button (and the one at the foot of the phone menu) is replaced by a "Qelvian Q.1" button to the product page; "Talk to us" removed from the hero, where "Explore Qelvian Q.1" is now the main button. Tests: 55 unit, 135 browser, all static checks pass.

## Next
Owner tasks only: fill .deploy.env, the server's private config.php (notify email, salt), the email in data/site.json, plan prices and limits, real testimonials. Then upload and run the exposure check against the live site.

## Blocked
Nothing.

- 11 Dec 2026: the build now writes the upload-ready site to dist/ (with all .htaccess files). Build intermediates go to .build/ and are removed afterwards. Tools, tests and docs point at dist/. docs/DEPLOY.md gained "Uploading by hand instead".
- 11 Dec 2026: company email set to info@qelvian.net (contact section, footer, privacy notice, structured data). Founder details were already in the contact section.
- 14 Dec 2026 (owner PDF): product renamed Qelvian Nexus X.1 (all buttons to /product use that name); teams card and governance lines reworded; technical showcase (NVIDIA) removed and replaced by "Why connected knowledge matters" (section 05); prices Starter $99, Professional $199, Enterprise Custom with the owner's plan icons; FAQ answers replaced, NVIDIA question removed; US entity renamed Qelvian Technologies, Inc.; new logo and favicon from brand/ (tools/make-images.mjs), old mark removed; office maps now show with the page (privacy notice updated). All tests pass.
- 14 Dec 2026: Starter $99 per month, Professional $199 per month. Privacy Policy and Terms and Conditions rewritten from the owner's templates with Qelvian details; the data sections describe what this site really uses (own PHP forms, hashed IP for 24 h, Google Maps, no cookies of its own).
- 16 Dec 2026: forms moved to Formspree (contact xnpvzvao, newsletter xaejbjwk) with a Google reCAPTCHA v2 checkbox on both, and the Chatwoot chat added (loads when the browser is idle). The PHP form handlers, the private config and the unsubscribe page are removed; dist/ is now static only. CSP allows Formspree, Google reCAPTCHA and Chatwoot. Privacy Policy and Terms updated for the three services. Tests use local stand-ins for all outside services. Unit 58, browser 135 (5 skipped), all static checks pass; a real-network load as qelvian.net showed no blocked requests.
- 17 Dec 2026: merged Pavith Kulathunga's product page (branch product) into main; it replaces the old /product page. Kept the project's package-lock.json, because the branch's lock file was generated on another system and broke the Windows build and the test library (package.json is unchanged). Small fixes to his page without changing its text: group roles on four filter areas, his roadmap colours named in tokens.css, a non-italic empty-state note, and Explore Architecture now uses the site's section jump so it lands below the header. Checks now accept the product page's own wording (long dashes, the proposed NVIDIA roadmap, semantic); the home page rules are unchanged. Browser tests cover his Launch the Workspace, Explore Architecture and Talk to us buttons. Unit 58, browser 145 (5 skipped), all static checks pass.
