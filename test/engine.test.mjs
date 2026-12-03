// Engine tests: validation, rendering, imposition, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, BACK_LIMITS, MAX_DETAILS, MAX_LOG } from '../skills/bookmark-md/scripts/lib/validate.mjs';
import { renderSheet, renderPreview } from '../skills/bookmark-md/scripts/lib/render.mjs';
import { notesToHtml, linesToHtml, textDir, langDir, firstGlyph } from '../skills/bookmark-md/scripts/lib/text.mjs';
import { SHEETS, SHEET_IDS, SIZES, SIZE_IDS, FLIPS, layout, frontSlots, backSlots, GAP } from '../skills/bookmark-md/scripts/lib/sheets.mjs';
import { THEMES, THEME_IDS } from '../skills/bookmark-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { bookmarks: [{ title: 'Seed swap', quote: 'Bring seeds.\nTake seeds.', back: { heading: 'Details', log: 3, details: ['Saturday'] } }] };

test('there are at least five examples, and every one is valid and uses a different theme', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
  assert.equal(new Set(examples.map((f) => load(f).theme)).size, THEME_IDS.length);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({}).errors.join(), /"bookmarks" is required/);
  assert.match(validate({ bookmarks: [] }).errors.join(), /"bookmarks" is required/);
  assert.match(validate({ bookmarks: [{ author: 'x' }] }).errors.join(), /needs a "title", a "quote", or both/);
  assert.match(validate({ bookmarks: [{ title: 'a' }], colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ bookmarks: [{ title: 'a', colour: 1 }] }).errors.join(), /unknown field "bookmarks\[0\]\.colour"/);
  assert.match(validate({ bookmarks: [{ title: 'a', back: { x: 1 } }] }).errors.join(), /unknown field "bookmarks\[0\]\.back\.x"/);
  assert.match(validate({ bookmarks: [{ title: 'x'.repeat(81) }] }).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, sheet: 'a3' }).errors.join(), /"sheet" is "a3"/);
  assert.match(validate({ ...base, size: '9x9' }).errors.join(), /"size" is "9x9"/);
  assert.match(validate({ ...base, flip: 'up' }).errors.join(), /"flip" is "up"/);
  assert.match(validate({ ...base, tassel: 'yes' }).errors.join(), /"tassel" must be true or false/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ bookmarks: Array(5).fill({ title: 'a' }) }).errors.join(), /holds 4/);
  assert.match(validate({ bookmarks: [{ title: 'a', back: { log: 13 } }] }).errors.join(), /"bookmarks\[0\]\.back\.log" must be a whole number from 0 to 12/);
  assert.match(validate({ bookmarks: [{ title: 'a', back: { details: Array(7).fill('x') } }] }).errors.join(), /limit is 6/);
  assert.match(validate({ bookmarks: [{ title: 'a', back: { details: [''] } }] }).errors.join(), /non-empty/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.equal(validate({ bookmarks: [{ quote: 'x'.repeat(300) }] }).warnings.length, 1);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ bookmarks: [{ title: 'a', kicker: '🌱'.repeat(40) }] }).errors, []);
  assert.equal(validate({ bookmarks: [{ title: 'a', kicker: '🌱'.repeat(41) }] }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/bookmark-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/bookmark-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/bookmark-md.schema.json to skills/bookmark-md/schema.json');
  const s = JSON.parse(a);
  const item = s.properties.bookmarks.items.properties;
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.sheet.enum, SHEET_IDS);
  assert.deepEqual(s.properties.size.enum, SIZE_IDS);
  assert.deepEqual(s.properties.flip.enum, FLIPS);
  assert.equal(s.properties.bookmarks.maxItems, 4);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(item[k].maxLength, max, k);
  for (const [k, max] of Object.entries(BACK_LIMITS)) assert.equal(item.back.properties[k].maxLength, max, k);
  assert.equal(item.back.properties.details.maxItems, MAX_DETAILS);
  assert.equal(item.back.properties.log.maximum, MAX_LOG);
});

test('notes and lines', () => {
  assert.equal(notesToHtml('a\n\n- one\n- two'), '<p dir="auto">a</p>\n<ul><li dir="auto">one</li><li dir="auto">two</li></ul>');
  assert.equal(linesToHtml('a <b>\r\nb'), 'a &lt;b&gt;<br>b');
  assert.equal(firstGlyph('  "quiet'), 'Q');
  assert.equal(firstGlyph('種の'), '種');
  assert.equal(firstGlyph('!!'), '');
});

test('imposition: four slots fit every sheet and size, inside the page with room for marks', () => {
  for (const sh of SHEET_IDS) {
    for (const sz of SIZE_IDS) {
      const slots = layout(sh, sz);
      assert.equal(slots.length, 4);
      const first = slots[0];
      const last = slots[3];
      assert.ok(Math.abs(first.x - (SHEETS[sh].w - (last.x + SIZES[sz].w))) < 1e-9, 'centred');
      assert.ok(first.x >= 12 && first.y >= 12, `${sh}/${sz}: room for marks`);
      assert.ok(Math.abs(slots[1].x - slots[0].x - SIZES[sz].w - GAP) < 1e-9);
    }
  }
});

test('imposition: the back sits behind its own front', () => {
  assert.deepEqual(frontSlots(1), [0, 0, 0, 0]);
  assert.deepEqual(frontSlots(2), [0, 1, 0, 1]);
  assert.deepEqual(frontSlots(4), [0, 1, 2, 3]);
  assert.deepEqual(frontSlots(3), [0, 1, 2, null]);
  assert.deepEqual(backSlots(4, 'short'), [3, 2, 1, 0], 'short edge: columns run in reverse');
  assert.deepEqual(backSlots(4, 'long'), [0, 1, 2, 3], 'long edge: columns stay');
  assert.deepEqual(backSlots(3, 'short'), [null, 2, 1, 0]);
  assert.deepEqual(backSlots(2, 'short'), [1, 0, 1, 0]);
});

test('render: two sheets, the right @page, four bookmarks and crop marks on each', () => {
  for (const theme of THEME_IDS) {
    for (const sheet of SHEET_IDS) {
      for (const size of SIZE_IDS) {
        const html = renderSheet(base, { theme, sheet, size });
        const p = SHEETS[sheet];
        assert.ok(html.includes(`@page{size:${p.w}mm ${p.h}mm;margin:0}`));
        assert.equal((html.match(/<section class="sheet"/g) || []).length, 2);
        assert.equal((html.match(/<div class="bm"/g) || []).length, 8);
        assert.equal((html.match(/class="marks"/g) || []).length, 2);
        assert.match(html, new RegExp(`theme-${theme}`));
        assert.match(html, /data-fit="pending"/);
        assert.match(html, /--w:\d+(\.\d+)?mm;--h:\d+(\.\d+)?mm/);
      }
    }
  }
});

test('render: the back page order follows the flip, and the page says so', () => {
  const doc = { bookmarks: ['A', 'B', 'C', 'D'].map((t) => ({ title: t, back: { heading: `back ${t}` } })) };
  const order = (html, side) =>
    [...html.split(`id="sheet-${side}"`)[1].matchAll(/<h[23] class="(?:title|heading)" dir="auto">([^<]+)</g)].map((m) => m[1]).slice(0, 4);
  const short = renderSheet(doc, { flip: 'short' });
  assert.deepEqual(order(short, 'front'), ['A', 'B', 'C', 'D']);
  assert.deepEqual(order(short, 'back'), ['back D', 'back C', 'back B', 'back A']);
  assert.match(short, /flip on the short edge/);
  const long = renderSheet(doc, { flip: 'long' });
  assert.deepEqual(order(long, 'back'), ['back A', 'back B', 'back C', 'back D']);
  assert.match(long, /flip on the long edge/);
});

test('render: a three-bookmark set leaves the last slot empty; one repeats four times', () => {
  const three = renderSheet({ bookmarks: [{ title: 'A' }, { title: 'B' }, { title: 'C' }] });
  assert.equal((three.match(/<div class="bm"/g) || []).length, 6);
  assert.equal((renderSheet({ bookmarks: [{ title: 'A' }] }).match(/<h2 class="title"/g) || []).length, 4);
});

test('render: tassel adds a hole mark on every face; options override the document', () => {
  assert.equal((renderSheet(base, { tassel: true }).match(/class="hole"/g) || []).length, 8);
  assert.equal((renderSheet(base).match(/class="hole"/g) || []).length, 0);
  assert.equal((renderSheet({ ...base, tassel: true }).match(/class="hole"/g) || []).length, 8);
  assert.match(renderSheet({ ...base, theme: 'kids' }, { theme: 'washi' }), /face front theme-washi/);
  assert.throws(() => renderSheet(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSheet(base, { sheet: 'a3' }), /unknown sheet/);
  assert.doesNotMatch(renderSheet(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSheet(base), /fonts\.googleapis/);
});

test('render: the reading log prints the asked number of lines', () => {
  const html = renderSheet({ bookmarks: [{ title: 'T', back: { log: 5 } }] });
  assert.equal((html.match(/<ol class="log-lines">(<li><\/li>){5}<\/ol>/g) || []).length, 4);
});

test('size defaults follow the sheet', () => {
  assert.match(renderSheet(base, { sheet: 'letter' }), /--w:50.8mm;--h:152.4mm/);
  assert.match(renderSheet(base, { sheet: 'a4' }), /--w:50mm;--h:180mm/);
  assert.match(renderSheet(base, { sheet: 'a4', size: '2x6' }), /--w:50.8mm/);
});

test('preview: front and back per theme, with labels', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  assert.equal((html.match(/<div class="bm"/g) || []).length, THEME_IDS.length * 2);
  assert.equal((renderPreview(base, { themes: ['kids'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = { lang: 'ar', bookmarks: [{ title: 'يوم القراءة', quote: 'اقرأ باسم ربك', back: { details: ['السبت'] } }] };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderSheet(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /class="face front theme-deco has-title has-quote" dir="rtl" lang="ar"/);
  assert.match(html, /<h2 class="title" dir="auto">يوم القراءة<\/h2>/);
  const jp = renderSheet({ theme: 'washi', bookmarks: [{ title: '春の詩', quote: '土曜日の十時から。', brand: '静かな本屋' }] });
  assert.match(jp, /春の詩/);
  assert.match(jp, /class="seal">静</);
  const ru = renderSheet({ bookmarks: [{ title: 'Книжная закладка' }] });
  assert.match(ru, /Книжная закладка/);
});

test('every theme has an id, label, mood, fonts, a deco function and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'good', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    assert.equal(typeof t.deco, 'function');
    for (const side of ['front', 'back']) assert.equal(typeof t.deco(side, { glyph: 'A' }), 'string');
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      for (const sel of rule.split('{')[0].split(',')) assert.match(sel.trim(), new RegExp(`^\\.theme-${id}\\b`), `${id}: scope every selector: ${sel.slice(0, 60)}`);
    }
  }
});
