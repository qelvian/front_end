// Resolves the colour tokens in src/styles/tokens.css, including nested color-mix(in srgb, ...).
import { readFileSync } from 'node:fs';

const named = { white: [255, 255, 255], black: [0, 0, 0] };

export function loadTokens(file = 'src/styles/tokens.css') {
  const css = readFileSync(file, 'utf8');
  const raw = {};
  for (const [, name, value] of css.matchAll(/--([\w-]+):\s*([^;]+);/g)) raw[name] = value.trim();
  const cache = {};
  const resolve = (expr) => {
    expr = expr.trim();
    if (expr.startsWith('#')) return expr.slice(1).match(/\w\w/g).map((h) => parseInt(h, 16));
    if (named[expr]) return named[expr];
    const v = expr.match(/^var\(--([\w-]+)\)$/);
    if (v) return token(v[1]);
    const m = expr.match(/^color-mix\(in srgb,\s*(.*)\)$/s);
    if (m) {
      const [a, b] = splitTop(m[1]);
      const pa = a.match(/^(.*?)\s+(\d+(?:\.\d+)?)%$/s);
      const colourA = resolve(pa ? pa[1] : a);
      const share = pa ? Number(pa[2]) / 100 : 0.5;
      const colourB = resolve(b.replace(/\s+\d+%$/, ''));
      return colourA.map((c, i) => c * share + colourB[i] * (1 - share));
    }
    throw new Error(`Cannot resolve colour: ${expr}`);
  };
  const token = (name) => {
    if (!(name in raw)) throw new Error(`Unknown token --${name}`);
    return (cache[name] ??= resolve(raw[name]));
  };
  return { token, names: Object.keys(raw) };
}

function splitTop(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')') depth--;
    else if (text[i] === ',' && depth === 0) return [text.slice(0, i), text.slice(i + 1)];
  }
  throw new Error(`Bad color-mix: ${text}`);
}

const channel = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
export const toHex = (rgb) => '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('').toUpperCase();
