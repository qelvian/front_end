// Contrast test for every colour pair in tests/static/contrast-pairs.json.
import { readFileSync } from 'node:fs';
import { contrast, loadTokens, toHex } from './colours.mjs';

const { token } = loadTokens();
const { pairs } = JSON.parse(readFileSync('tests/static/contrast-pairs.json', 'utf8'));
const need = { small: 4.5, large: 3, ui: 3 };
let failed = 0;
for (const p of pairs) {
  const ratio = contrast(token(p.fg), token(p.bg));
  const ok = ratio >= need[p.size];
  if (!ok) failed++;
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${ratio.toFixed(2).padStart(5)}:1 (needs ${need[p.size]}) ${p.fg} ${toHex(token(p.fg))} on ${p.bg} ${toHex(token(p.bg))}: ${p.where}`,
  );
}
// Rust is never small text on paper, and neither are amber or mint.
for (const fg of ['amber', 'rust', 'mint']) {
  const r = contrast(token(fg), token('paper'));
  console.log(`info ${r.toFixed(2)}:1 ${fg} on paper, kept off small text`);
}
console.log(failed ? `\n${failed} pair(s) fail` : `\nAll ${pairs.length} pairs pass`);
process.exit(failed ? 1 : 0);
