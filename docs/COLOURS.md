# Colours

Four brand colours are defined once, in `src/styles/tokens.css`. Every other colour on the site is mixed from them with `color-mix(in srgb, ...)` in the same file. No other file contains a colour value; the static tests check this.

| Token | Value | Use |
| --- | --- | --- |
| `--raspberry` | #A62349 | Hero, FAQ band, buttons, the "owns" ribbon |
| `--amber` | #D07000 | Governance band, stickers, the "documents" ribbon |
| `--rust` | #C55300 | Path tracer band, people shapes, the "supplies" ribbon |
| `--mint` | #96E5D1 | How it works and contact bands, atlas disc, the "reports to" ribbon |

## Derived tokens

| Token | Mix | Result |
| --- | --- | --- |
| `--ink` | 38% raspberry, 62% black | #3F0D1C, text and the dark plum bands |
| `--paper` | 16% mint in white, then 11% amber | #EBECDC, warm paper background |
| `--sheet` | 35% paper, 65% white | white paper sheets |
| `--ink-muted` | 76% ink, 24% paper | helper text, placeholders |
| `--paper-muted` | 82% paper, 18% ink | small print on dark bands |
| `--*-tint` | 30 to 45% colour in paper | faded shapes, quiet fills |

**Why ink is 38% and not darker or lighter:** a mix of about 48% would give a lighter plum (about 19% lightness), but dark text on amber would then fall to about 4.2:1, below the 4.5:1 needed for body text. At 38% (about 15% lightness) ink on amber is 4.66:1.

## Pairing rules

- Dark ink text on mint and amber.
- Paper-white text on raspberry and on ink.
- On rust, text is only ever large (the section 03 title and lede). Paper on rust is 3.8:1, which passes for large text only. All small text in that section sits on a white sheet.
- Amber, rust and mint are never used for small text on paper (3.0:1, 3.9:1 and 1.3:1).

## The contrast test

`npm run contrast` (also part of `npm run test:static`) resolves every token, mixes included, and checks each pair listed in `tests/static/contrast-pairs.json` against WCAG: 4.5:1 for small text, 3:1 for large text and for focus rings, outlines and graphics. When you add a new text and background combination, add it to that file.

## Images

`node tools/make-images.mjs` redraws the favicon set, the app icons and the Open Graph image from the hex values in `tokens.css`, using the same mixes. Run it after changing a brand colour.
