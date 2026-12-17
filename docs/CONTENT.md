# Editing the content

All editable facts live in `src/data/`. After any change run `npm run build` and `npm run deploy`. Run `npm run test:static` first: it catches empty values, banned wording and claims the site must not make.

## Company and contact details: `src/data/site.json`

- `founder`, `foundedDate` (YYYY-MM-DD, used in structured data) and `foundedLabel` (as shown on the page).
- `email`: info@qelvian.net. It appears in the contact section, the footer, the Privacy Policy, the Terms and Conditions and the structured data. If it is ever emptied, every email line disappears.
- `openingHours`: blank. Fill in to show it in the contact section.
- `offices`: one entry per legal entity. Empty fields (for example `region`) are simply left out of the address.
- `social`: blank. No social links are shown until real ones exist.

Form messages are delivered by Formspree to the email set in the Formspree dashboard. The Formspree form addresses, the reCAPTCHA site key and the Chatwoot website token are in `src/data/services.json`. The reCAPTCHA secret key is never stored in this project; it goes only into Formspree's form settings (see DEPLOY.md).

## Product page: `src/pages/Product.tsx`

- The product page (`/product`) is titled Qelvian Nexus X.1. It is reached from the "Qelvian Nexus X.1" button in the header (and at the foot of the phone menu) and the "Qelvian Nexus X.1" button in the home page hero. The contact form is reached through Contact in the menu.
- It holds "What Nexus X.1 keeps" (`src/sections/Keeps/Keeps.tsx`, moved from the home page), a sample record, who can see and change what, and what Nexus X.1 does not do.
- The sample record is read from `src/data/atlas.json` (Supplier Contract 2025), so it always agrees with the home page atlas. Keep it labelled Sample.

## Office maps

- The contact section shows a Google map for each office in `site.json`, looked up from its address. The maps show with the page and load as the visitor scrolls near them. The Privacy Policy says Google receives the visitor's IP address and may set cookies when they load.
- The site's security policy allows frames from www.google.com and maps.google.com only (`server/htaccess.template`).

## Why connected knowledge matters: `src/sections/Why/Why.tsx`

The home page section 05, in place of the old technical showcase. Its heading, description and three points are in the file.

## Logo and icons: `brand/`

- `brand/Logo.svg` and `brand/Favicon.svg` are the owner's originals. They wrap large embedded images, so they are not uploaded. `node tools/make-images.mjs` turns them into `public/logo.png`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` and the share image `og-image.png`. Run it after replacing either file.
- The plan icons are `public/icons/plan-starter.svg`, `plan-professional.svg` and `plan-enterprise.svg` (copies of `brand/Starter.svg` and the others).

## Plans: `src/data/plans.json`

- `rows` sets the rows shown in every plan column, in order.
- Each plan has an `icon` (a file in `public/icons/`), `price`, `priceMonthly`, `priceYearly` and `values`.
- `price` is shown exactly as written: now only Enterprise uses it (`Custom`). Starter and Professional have `priceMonthly` 99 and 199, shown as "$99 per month" and "$199 per month". Leave `price` `null` to use the monthly and yearly prices.
- `null` means "not published": prices show as "Pricing on request" and values as "On request". The section is complete with everything `null`.
- Numbers are shown with thousands separators (`5000` shows as 5,000). `true` shows "Included", `false` shows "Not included", and text is shown as written (for example `"Unlimited"`).
- The monthly and yearly switch appears only when at least one plan has both prices.
- Do not publish prices or limits that are not agreed.

## Testimonials: `src/data/testimonials.json`

Empty by default, and the section and its menu item do not appear at all. Add only **real** quotes from real customers who have approved them in writing:

```json
[
  {
    "name": "Full name",
    "role": "Job title",
    "company": "Company name",
    "quote": "Their words, unedited apart from typos.",
    "approved": true
  }
]
```

Entries with `"approved": false` or a missing quote are ignored. Never add placeholder or invented quotes.

## FAQ: `src/data/faq.json`

Each entry has an `id`, `question` and `answer`. The same text feeds the FAQPage structured data, so they always match. Keep 8 to 10 questions. NVIDIA is not named anywhere on the site; the static tests check this.

## Sample atlas: `src/data/atlas.json`

The atlas, the list view and the path tracer all use this fictional sample. Positions (`x`, `y`) are on a 760 by 760 grid. Keep it clearly fictional; the page labels it "Sample".

## Wording rules the tests enforce

- No long dashes, no "lorem ipsum", none of: revolutionize, unlock, seamless, cutting-edge, game-changing, empower, next-generation, supercharge, leverage, synergy, holistic.
- No "AI-powered", "machine learning", "real-time sync", "integrates with", "powered by", "built with", "runs on" or "synchronizes".
- Semantic search may only be mentioned as something Qelvian does not do: in the FAQ, the hero's "not" tab and the "What Nexus X.1 does not do" list on the product page.
- Records are entered and maintained by the team; never suggest Qelvian pulls data from other systems.
