// Render a bookmark document to one self-contained HTML file.
// The file holds two sheets: the fronts, then the backs. @page matches the
// sheet, the bookmarks sit in fixed slots with crop marks, and a small inline
// script shrinks any text that does not fit its bookmark (data-fit="ok" on <html>).

import { esc, langDir, linesToHtml, notesToHtml, firstGlyph } from './text.mjs';
import {
  SHEETS, SIZES, DEFAULT_SHEET, DEFAULT_SIZE, DEFAULT_FLIP, BLEED, MARK_OFFSET, MARK_LENGTH,
  layout, frontSlots, backSlots,
} from './sheets.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#dcdad4;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.sheets{display:flex;flex-direction:column;align-items:center;gap:28px;padding:28px}
.sheet{position:relative;flex:none;width:var(--sw);height:var(--sh);background:#fff;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 40px rgba(0,0,0,.16)}
.bm{position:absolute;left:var(--x);top:var(--y);width:var(--w);height:var(--h)}
.marks{position:absolute;inset:0;pointer-events:none}
.sheet-note{position:absolute;left:0;right:0;bottom:3.2mm;text-align:center;font-size:6.4pt;letter-spacing:.04em;color:#8b8d92}
.face{--bleed:${BLEED}mm;position:relative;width:100%;height:100%;display:flex;flex-direction:column;overflow-wrap:normal;
  font-size:calc(var(--k) * var(--scale,1) * 8pt);--hole-room:0mm}
.face.has-hole{--hole-room:calc(var(--k) * 7mm)}
.face-bg{position:absolute;inset:calc(var(--bleed) * -1);z-index:0}
.face-deco{position:absolute;inset:0;z-index:1;pointer-events:none}
.face-main{position:relative;z-index:2;flex:1 1 auto;min-height:0;min-width:0;overflow:hidden;display:flex;flex-direction:column}
.face-main::before,.face-main::after{content:"";flex:1 1 0;min-height:0}
.face-main::after{flex-grow:1.4}
.face-main>*{max-width:100%}
.face-main .text,.face-main .quote{overflow-wrap:break-word}
.face-main ul,.face-main ol{list-style:none}
.face-main p+p,.face-main p+ul,.face-main ul+p{margin-top:.6em}
.brand,.foot{position:relative;z-index:2;flex:none;line-height:1.45}
.hole{position:absolute;z-index:3;left:50%;top:calc(var(--k) * 9mm);width:calc(var(--k) * 4mm);height:calc(var(--k) * 4mm);margin:calc(var(--k) * -2mm) 0 0 calc(var(--k) * -2mm);
  border:.22mm solid var(--hole-ink,#8a8a8a);border-radius:50%}
.hole::after{content:"";position:absolute;left:50%;top:50%;width:.5mm;height:.5mm;margin:-.25mm 0 0 -.25mm;border-radius:50%;background:var(--hole-ink,#8a8a8a)}
.preview{display:flex;flex-direction:column;align-items:center;gap:14px}
.preview .pair{display:flex;gap:14px}
.preview .bm{position:relative;left:auto;top:auto;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.1),0 12px 28px rgba(0,0,0,.18)}
.preview .face{--bleed:0mm}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
.previews{display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start;padding:40px 16px}
@media print{
  html,body{width:var(--page-w);height:var(--page-h);background:#fff}
  .sheets{display:block;padding:0}
  .sheet{box-shadow:none;break-inside:avoid}
  .sheet+.sheet{break-before:page}
}`;

// Shrink the text of every face in small steps until it fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.face').forEach(function(f){var m=f.querySelector('.face-main');var s=1;function over(){return m&&(m.scrollHeight>m.clientHeight+1||m.scrollWidth>m.clientWidth+1)}f.style.setProperty('--scale','1');while(over()&&s>0.56){s=Math.round((s-0.03)*100)/100;f.style.setProperty('--scale',String(s));}f.setAttribute('data-scale',String(s));if(over())bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pick(table, id, what) {
  const found = table[id];
  if (!found) throw new Error(`unknown ${what} "${id}"; use one of: ${Object.keys(table).join(', ')}`);
  return found;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const has = (v) => typeof v === 'string' && v.trim() !== '';
const tag = (cls, name, html, extra = '') => `<${name} class="${cls}" dir="auto"${extra}>${html}</${name}>`;

/** The front face. Every user string is escaped by esc, linesToHtml or notesToHtml. */
function frontHtml(bm) {
  const parts = [];
  if (has(bm.kicker)) parts.push(tag('kicker', 'p', esc(bm.kicker)));
  if (has(bm.title)) parts.push(tag('title', 'h2', esc(bm.title)));
  if (has(bm.quote)) parts.push(tag('quote', 'blockquote', linesToHtml(bm.quote)));
  if (has(bm.author)) parts.push(tag('author', 'p', esc(bm.author)));
  return { main: parts.join('\n'), foot: has(bm.brand) ? tag('brand', 'p', esc(bm.brand)) : '' };
}

function backHtml(bm) {
  const b = bm.back || {};
  const parts = [];
  if (has(b.heading)) parts.push(tag('heading', 'h3', esc(b.heading)));
  if (has(b.text)) parts.push(`<div class="text">${notesToHtml(b.text)}</div>`);
  const log = Number.isInteger(b.log) ? b.log : 0;
  if (log > 0) {
    const label = has(b.logLabel) ? tag('log-label', 'p', esc(b.logLabel)) : '';
    parts.push(`<div class="log">${label}<ol class="log-lines">${'<li></li>'.repeat(log)}</ol></div>`);
  }
  const details = Array.isArray(b.details) ? b.details.filter(has) : [];
  if (details.length) parts.push(`<ul class="details">${details.map((d) => `<li dir="auto">${esc(d)}</li>`).join('')}</ul>`);
  // A bookmark with no back text still gets a calm back: its own name, once.
  if (!parts.length) parts.push(tag('heading mark-only', 'h3', esc(bm.brand || bm.author || bm.title || bm.quote)));
  return { main: parts.join('\n'), foot: has(b.footer) ? tag('foot', 'p', esc(b.footer)) : '' };
}

/** One face of one bookmark. */
function face(bm, side, theme, ctx) {
  const { main, foot } = side === 'front' ? frontHtml(bm) : backHtml(bm);
  const glyph = firstGlyph(bm.brand || bm.author || bm.title || bm.quote);
  const cls = ['face', side, `theme-${theme.id}`, ctx.tassel ? 'has-hole' : '', has(bm.title) ? 'has-title' : 'no-title', has(bm.quote) ? 'has-quote' : 'no-quote']
    .filter(Boolean).join(' ');
  return `<div class="${cls}" dir="${ctx.dir}" lang="${esc(ctx.lang)}">
<div class="face-bg"></div>
<div class="face-deco">${theme.deco(side, { glyph: esc(glyph) })}</div>
<div class="face-main">
${main}
</div>
${foot}
${ctx.tassel ? '<span class="hole"></span>' : ''}
</div>`;
}

const fmt = (n) => Number(n.toFixed(3));

/** Crop marks for the filled slots: an L at each corner, outside the bleed. */
function marks(slots, size, sheet) {
  const d = [];
  for (const s of slots) {
    for (const [cx, sx] of [[s.x, -1], [s.x + size.w, 1]]) {
      for (const [cy, sy] of [[s.y, -1], [s.y + size.h, 1]]) {
        d.push(`M${fmt(cx + sx * MARK_OFFSET)} ${fmt(cy)}h${sx * MARK_LENGTH}`);
        d.push(`M${fmt(cx)} ${fmt(cy + sy * MARK_OFFSET)}v${sy * MARK_LENGTH}`);
      }
    }
  }
  return `<svg class="marks" viewBox="0 0 ${sheet.w} ${sheet.h}" width="${sheet.w}mm" height="${sheet.h}mm" aria-hidden="true"><path d="${d.join('')}" fill="none" stroke="#000" stroke-width=".18"/></svg>`;
}

function sheetHtml({ doc, theme, sheetId, sizeId, flip, side, ctx }) {
  const sheet = SHEETS[sheetId];
  const size = SIZES[sizeId];
  const slots = layout(sheetId, sizeId);
  const order = side === 'front' ? frontSlots(doc.bookmarks.length) : backSlots(doc.bookmarks.length, flip);
  const k = (size.w / 50).toFixed(4);
  const cells = [];
  const filled = [];
  order.forEach((idx, col) => {
    if (idx === null) return;
    filled.push(slots[col]);
    cells.push(`<div class="bm" style="--x:${fmt(slots[col].x)}mm;--y:${fmt(slots[col].y)}mm">${face(doc.bookmarks[idx], side, theme, ctx)}</div>`);
  });
  const note = `${side === 'front' ? 'Front' : 'Back'} · print double-sided, flip on the ${flip} edge · cut on the marks`;
  return `<section class="sheet" id="sheet-${side}" aria-label="${side === 'front' ? 'Fronts' : 'Backs'}" style="--sw:${sheet.w}mm;--sh:${sheet.h}mm;--w:${size.w}mm;--h:${size.h}mm;--k:${k}">
${cells.join('\n')}
${marks(filled, size, sheet)}
<p class="sheet-note" dir="ltr">${note}</p>
</section>`;
}

function context(doc, opts) {
  const lang = doc.lang || 'en';
  return { lang, dir: langDir(lang), tassel: opts.tassel ?? doc.tassel ?? false };
}

function titleOf(doc) {
  const first = doc.bookmarks[0] || {};
  return first.title || first.quote || 'Bookmarks';
}

function page({ doc, themes, sheet, body, webfonts, className }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titleOf(doc))}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${sheet.w}mm ${sheet.h}mm;margin:0}
:root{--page-w:${sheet.w}mm;--page-h:${sheet.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${themes.map((t) => t.defs || '').join('')}
<main class="${className}">
${body}
</main>
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Resolve theme, sheet, size and flip from the options and the document. */
function settings(doc, opts) {
  const theme = pick(THEMES, opts.theme || doc.theme || DEFAULT_THEME, 'theme');
  const sheetId = opts.sheet || doc.sheet || DEFAULT_SHEET;
  pick(SHEETS, sheetId, 'sheet');
  const sizeId = opts.size || doc.size || DEFAULT_SIZE[sheetId];
  pick(SIZES, sizeId, 'size');
  const flip = opts.flip || doc.flip || DEFAULT_FLIP;
  if (!['short', 'long'].includes(flip)) throw new Error(`unknown flip "${flip}"; use one of: short, long`);
  return { theme, sheetId, sizeId, flip };
}

/** Render the print file: a sheet of fronts, then a sheet of backs. */
export function renderSheet(doc, opts = {}) {
  const s = settings(doc, opts);
  const ctx = context(doc, opts);
  const body = ['front', 'back'].map((side) => sheetHtml({ doc, ...s, side, ctx })).join('\n');
  return page({ doc, themes: [s.theme], sheet: SHEETS[s.sheetId], body, webfonts: opts.webfonts ?? true, className: 'sheets' });
}

/** Render the first bookmark, front and back, in several themes side by side. */
export function renderPreview(doc, opts = {}) {
  const ids = opts.themes || THEME_IDS;
  const themes = ids.map((id) => pick(THEMES, id, 'theme'));
  const s = settings(doc, { ...opts, theme: ids[0] });
  const size = SIZES[s.sizeId];
  const ctx = context(doc, opts);
  const k = (size.w / 50).toFixed(4);
  const bm = doc.bookmarks[0];
  const body = themes
    .map((t) => {
      const faces = ['front', 'back'].map((side) => `<div class="bm" style="--w:${size.w}mm;--h:${size.h}mm;--k:${k}">${face(bm, side, t, ctx)}</div>`).join('\n');
      return `<figure class="preview"><div class="pair">${faces}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`;
    })
    .join('\n');
  return page({ doc, themes, sheet: SHEETS[s.sheetId], body, webfonts: opts.webfonts ?? true, className: 'previews' });
}

