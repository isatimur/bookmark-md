// Prove the print layout: render every example in every theme on every sheet and
// bookmark size, print each to PDF in Chromium, and require exactly two pages
// (fronts, backs), text that fits every bookmark, and every bookmark inside its sheet.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openSheet, countPdfPages } from './load-playwright.mjs';
import { renderSheet } from '../skills/bookmark-md/scripts/lib/render.mjs';
import { validate } from '../skills/bookmark-md/scripts/lib/validate.mjs';
import { SHEET_IDS, SIZE_IDS } from '../skills/bookmark-md/scripts/lib/sheets.mjs';
import { THEME_IDS } from '../skills/bookmark-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

const EXPECTED_PAGES = 2; // fronts, then backs
const MIN_SCALE = 0.7; // below this the fit script has shrunk the text too far to read
const MM = 96 / 25.4; // CSS pixels per millimetre
const MARK_ROOM = 6.5 * MM; // crop marks reach this far past the cut line

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const sheet of SHEET_IDS) {
      for (const size of SIZE_IDS) {
        const name = `${path.basename(file, '.json')}-${theme}-${sheet}-${size}`;
        const html = path.join(outDir, `${name}.html`);
        writeFileSync(html, renderSheet(doc, { theme, sheet, size, tassel: true }));
        await openSheet(page, html);
        await page.emulateMedia({ media: 'print' });
        const info = await page.evaluate((room) => {
          const faces = [...document.querySelectorAll('.face')];
          const inside = [...document.querySelectorAll('.sheet')].every((s) => {
            const r = s.getBoundingClientRect();
            return [...s.querySelectorAll('.bm')].every((b) => {
              const x = b.getBoundingClientRect();
              return x.left - r.left >= room && r.right - x.right >= room && x.top - r.top >= room && r.bottom - x.bottom >= room;
            });
          });
          return { fit: document.documentElement.dataset.fit, scale: Math.min(...faces.map((f) => Number(f.dataset.scale))), inside };
        }, MARK_ROOM);
        const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        const pages = countPdfPages(pdf);
        const ok = pages === EXPECTED_PAGES && info.fit === 'ok' && info.scale >= MIN_SCALE && info.inside;
        total++;
        if (!ok) failures++;
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} pages, fit=${info.fit}, min scale=${info.scale}, inside=${info.inside}`);
      }
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print on ${EXPECTED_PAGES} pages at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
