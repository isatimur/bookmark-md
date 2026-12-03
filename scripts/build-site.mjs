// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example's print file in every theme
//   site/shots/<theme>-front.jpg, -back.jpg  the first bookmark of each example, in that example's theme
//   site/shots/sheet-front.jpg, sheet-back.jpg  one full print sheet (the poetry set)
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheet, renderPreview } from '../skills/bookmark-md/scripts/lib/render.mjs';
import { validate } from '../skills/bookmark-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/bookmark-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/bookmark-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
const noShots = process.argv.includes('--no-shots');
rmSync(exDir, { recursive: true, force: true });
if (!noShots) rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const files = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const examples = files.map((file) => {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  return { name: path.basename(file, '.json'), doc };
});

const pages = [];
for (const { name, doc } of examples) {
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderSheet(doc, { theme }));
    pages.push(out);
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(
  pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p)}</loc></url>`),
);
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!noShots) {
  const { loadPlaywright, openSheet } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 2.5 });
  const tmp = path.join(root, '.cache');
  mkdirSync(tmp, { recursive: true });
  for (const { doc } of examples) {
    const file = path.join(tmp, `shot-${doc.theme}.html`);
    writeFileSync(file, renderPreview(doc, { themes: [doc.theme], size: '2x6' }));
    await openSheet(page, file);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${doc.theme}: the text does not fit`);
    const faces = await page.$$('.bm');
    for (const [i, side] of ['front', 'back'].entries()) {
      await faces[i].screenshot({ path: path.join(shotDir, `${doc.theme}-${side}.jpg`), type: 'jpeg', quality: 88 });
    }
    console.log(`shot ${doc.theme} front and back`);
  }
  const poetry = examples.find((e) => e.name === 'poetry-quote-set');
  const sheetPage = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1.8 });
  const sheetFile = path.join(tmp, 'shot-sheet.html');
  writeFileSync(sheetFile, renderSheet(poetry.doc, { theme: 'washi', sheet: 'letter' }));
  await openSheet(sheetPage, sheetFile);
  for (const side of ['front', 'back']) {
    await (await sheetPage.$(`#sheet-${side}`)).screenshot({ path: path.join(shotDir, `sheet-${side}.jpg`), type: 'jpeg', quality: 86 });
  }
  console.log('shot sheet front and back');
  await browser.close();
}
