// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field and theme;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheet, renderPreview } from '../skills/bookmark-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/bookmark-md/scripts/themes/index.mjs';
import { SHEET_IDS } from '../skills/bookmark-md/scripts/lib/sheets.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const FRONT = ['kicker', 'title', 'quote', 'author', 'brand'];
const BACK = ['heading', 'text', 'logLabel', 'footer'];

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|b)\b/i, `${label}: injected tag`);
  assert.equal((html.match(/<svg\b/gi) || []).length, (html.match(/<svg\b[^>]*(?:class="|width="0"|viewBox=)/gi) || []).length, `${label}: injected svg`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, theme and sheet are escaped', () => {
  for (const attack of ATTACKS) {
    const cases = [
      ...FRONT.map((f) => ({ title: 'T', [f]: attack })),
      ...BACK.map((f) => ({ title: 'T', back: { [f]: attack } })),
      { title: 'T', back: { details: [attack, attack] } },
    ];
    for (const bm of cases) {
      for (const theme of THEME_IDS) {
        for (const sheet of SHEET_IDS) assertSafe(renderSheet({ bookmarks: [bm] }, { theme, sheet, tassel: true }), `${JSON.stringify(bm).slice(0, 50)}/${theme}/${sheet}`);
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSheet({ lang: 'en" onload="alert(1)', bookmarks: [{ title: 'T' }] });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('the seal glyph is escaped', () => {
  const html = renderSheet({ bookmarks: [{ title: 'T', brand: '<b>x' }] }, { theme: 'washi' });
  assert.doesNotMatch(html, /<b>/);
  assertSafe(html, 'seal');
});

test('preview escapes too', () => {
  assertSafe(renderPreview({ bookmarks: [{ title: ATTACKS[0], quote: ATTACKS[1], kicker: ATTACKS[2], brand: ATTACKS[3], back: { text: ATTACKS[6] } }] }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      bookmarks: [{ title: text(12), quote: text(30), kicker: text(6), author: text(6), brand: text(8), back: { heading: text(6), text: text(30), details: [text(8)], logLabel: text(4), footer: text(8) } }],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderSheet(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
