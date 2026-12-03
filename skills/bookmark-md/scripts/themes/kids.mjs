// Kids: a bright sticker bookmark. Sunny yellow, a fat rounded headline, a white
// sticker panel with a hard shadow, confetti stars. The tassel hole is the
// centre of the sun. Type: Baloo 2 and Nunito, both round and friendly.

const SUN = '#ffd23f';
const SKY = '#7fd1ff';
const CORAL = '#ff5d73';
const TEAL = '#14c4a8';
const BLUE = '#3b6cff';
const ORANGE = '#ff8a2b';
const INK = '#1c1f4f';

const star = (x, y, s, fill, rot = 0) =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0-10L2.9-3.4 10-3.1 4.5 1.6 6.2 8.5 0 4.8-6.2 8.5-4.5 1.6-10-3.1-2.9-3.4Z" fill="${fill}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;

function rays() {
  let d = '';
  for (let a = 0; a < 360; a += 30) {
    const r = (a * Math.PI) / 180;
    d += `M${(50 + 13.6 * Math.cos(r)).toFixed(2)} ${(18 + 13.6 * Math.sin(r)).toFixed(2)}L${(50 + 19 * Math.cos(r)).toFixed(2)} ${(18 + 19 * Math.sin(r)).toFixed(2)}`;
  }
  return d;
}

const SUN_SVG = `<svg class="sun" viewBox="0 0 100 40" aria-hidden="true"><path d="${rays()}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="${rays()}" stroke="${ORANGE}" stroke-width="1.7" stroke-linecap="round" fill="none"/>
<circle cx="50" cy="18" r="11.2" fill="${ORANGE}" stroke="${INK}" stroke-width="1.5"/><circle cx="50" cy="18" r="7.4" fill="#ffb14a"/></svg>`;

const CONFETTI_FRONT = `<svg class="confetti" viewBox="0 0 100 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
${star(11, 264, 1.15, CORAL, -12)}${star(88, 281, 0.9, TEAL, 14)}
<circle cx="90" cy="262" r="3.2" fill="${BLUE}" stroke="${INK}" stroke-width="1"/><circle cx="8" cy="284" r="2.6" fill="#fff" stroke="${INK}" stroke-width="1"/>
<path d="M20 290q3-5 6 0t6 0t6 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/><path d="M62 266q3-5 6 0t6 0" fill="none" stroke="${CORAL}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
const CONFETTI_BACK = `<svg class="confetti" viewBox="0 0 100 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
${star(86, 24, 0.9, SUN, 12)}${star(12, 34, 0.65, CORAL, -10)}${star(14, 282, 0.8, SUN, 8)}
<circle cx="88" cy="284" r="3.2" fill="${CORAL}" stroke="${INK}" stroke-width="1"/><path d="M30 292q3-5 6 0t6 0t6 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></svg>`;

const book = (x, y, w, fill, tilt) =>
  `<g transform="rotate(${tilt} ${x + w / 2} ${y + 5})"><rect x="${x}" y="${y}" width="${w}" height="10" rx="2" fill="${fill}" stroke="${INK}" stroke-width="1.5"/><path d="M${x + 6} ${y}V${y + 10}M${x + w - 6} ${y}V${y + 10}" stroke="${INK}" stroke-width="1.1"/><rect x="${x + 11}" y="${y + 3.6}" width="${w - 22}" height="2.8" rx="1.4" fill="#fff" opacity=".85"/></g>`;
const BOOKS = `<svg class="books" viewBox="0 0 100 46" aria-hidden="true">${book(12, 33, 76, CORAL, 0)}${book(20, 22, 60, TEAL, -2)}${book(29, 11, 44, BLUE, 2.5)}${star(52, 5, 0.62, SUN, 8)}</svg>`;

const STAR_ICON =(c) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-12 -12 24 24'%3E%3Cpath d='M0-10L2.9-3.4 10-3.1 4.5 1.6 6.2 8.5 0 4.8-6.2 8.5-4.5 1.6-10-3.1-2.9-3.4Z' fill='${c.replace('#', '%23')}' stroke='%231c1f4f' stroke-width='1.6' stroke-linejoin='round'/%3E%3C/svg%3E")`;

export default {
  id: 'kids',
  label: "Children's bright",
  mood: 'A sticker in primary colours: a sun with the hole at its heart, fat round letters, confetti stars and a hard shadow.',
  good: 'Reading logs for children, school and library clubs, story hours.',
  fonts: ['Baloo+2:wght@500;700;800', 'Nunito:ital,wght@0,600;0,700;0,800;1,700'],
  css: `
.theme-kids{--hole-ink:${INK};color:${INK};font-family:"Nunito","Avenir Next","Trebuchet MS","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;font-weight:700;text-align:center;
  padding:calc(var(--k)*29mm) calc(var(--k)*9mm) calc(var(--k)*2mm)}
.theme-kids.front .face-bg{background:radial-gradient(circle at 1.2mm 1.2mm,rgba(255,255,255,.55) .55mm,transparent .6mm) 0 0/4.4mm 4.4mm,${SUN}}
.theme-kids.back .face-bg{background:radial-gradient(circle at 1.2mm 1.2mm,rgba(255,255,255,.6) .55mm,transparent .6mm) 0 0/4.4mm 4.4mm,${SKY}}
.theme-kids .sun{position:absolute;left:0;top:0;width:100%;height:auto}
.theme-kids .confetti{position:absolute;left:0;bottom:0;width:100%;height:100%}
.theme-kids .panel{position:absolute;left:calc(var(--k)*5.4mm);right:calc(var(--k)*5.4mm);top:calc(var(--k)*26mm);bottom:calc(var(--k)*18mm);background:#fff;border:.9mm solid ${INK};border-radius:calc(var(--k)*5mm);box-shadow:calc(var(--k)*1.5mm) calc(var(--k)*1.5mm) 0 ${INK}}
.theme-kids .face-main{padding-bottom:calc(var(--k)*2mm)}
.theme-kids .books{position:absolute;left:calc(var(--k)*9mm);bottom:calc(var(--k)*20.5mm);width:calc(100% - var(--k)*18mm);height:auto}
.theme-kids.front .face-main{padding-bottom:calc(var(--k)*24mm)}
.theme-kids.front .face-main::before{flex-grow:.5}

.theme-kids .kicker{font-family:"Baloo 2","Nunito",sans-serif;font-weight:700;font-size:.95em;letter-spacing:.08em;text-transform:uppercase;color:${CORAL};margin-bottom:.3em}
.theme-kids .title{font-family:"Baloo 2","Nunito","Trebuchet MS",sans-serif;font-weight:800;font-size:2.7em;line-height:.95;letter-spacing:-.005em;text-wrap:balance;transform:rotate(-2.5deg);color:${INK}}
.theme-kids .quote{font-size:1.22em;line-height:1.35;font-weight:700;margin-top:.9em;text-wrap:pretty}
.theme-kids.no-title .quote{font-family:"Baloo 2","Nunito",sans-serif;font-weight:800;font-size:1.6em;line-height:1.12;margin-top:0}
.theme-kids .author{margin-top:1em;align-self:center;display:inline-block;background:${TEAL};color:#fff;font-family:"Baloo 2","Nunito",sans-serif;font-weight:700;font-size:.9em;padding:.12em .8em .1em;border:.5mm solid ${INK};border-radius:99px}
.theme-kids .brand{margin:0 auto calc(var(--k)*4mm);font-family:"Baloo 2","Nunito",sans-serif;font-weight:800;font-size:.78em;letter-spacing:.05em;text-transform:uppercase;text-align:center;padding:0 calc(var(--k)*7mm)}
.theme-kids .heading{font-family:"Baloo 2","Nunito",sans-serif;font-weight:800;font-size:1.55em;line-height:1;margin-bottom:.5em;color:${INK};text-wrap:balance}
.theme-kids .heading::after{content:"";display:block;height:.5em;margin:.25em auto 0;width:60%;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 6' preserveAspectRatio='none'%3E%3Cpath d='M0 3Q5 0 10 3T20 3T30 3T40 3' fill='none' stroke='%23ff5d73' stroke-width='1.8' stroke-linecap='round'/%3E%3C/svg%3E") 0 0/100% 100% no-repeat}
.theme-kids .mark-only{font-size:2em}
.theme-kids .text{font-size:1em;line-height:1.4}
.theme-kids .text li{position:relative;padding-inline-start:1.3em;text-align:start}
.theme-kids .text li::before{content:"";position:absolute;inset-inline-start:0;top:.2em;width:1em;height:1em;background:${STAR_ICON(CORAL)} 0 0/100% 100% no-repeat}
.theme-kids .log{margin-top:.8em;align-self:stretch}
.theme-kids .log-label{font-family:"Baloo 2","Nunito",sans-serif;font-weight:700;font-size:.82em;color:${CORAL}}
.theme-kids .log-lines li{position:relative;height:2.5em;border-bottom:.45mm dashed ${INK};text-align:start}
.theme-kids .log-lines li::before{content:"";position:absolute;inset-inline-start:0;bottom:.35em;width:1.15em;height:1.15em;background:${STAR_ICON(SUN)} 0 0/100% 100% no-repeat}
.theme-kids .log-lines li:nth-child(4n+2)::before{background-image:${STAR_ICON(CORAL)}}
.theme-kids .log-lines li:nth-child(4n+3)::before{background-image:${STAR_ICON(TEAL)}}
.theme-kids .log-lines li:nth-child(4n)::before{background-image:${STAR_ICON(BLUE)}}
.theme-kids .details{margin-top:1em;font-size:.86em;line-height:1.35;font-weight:800;align-self:stretch}
.theme-kids .details li{padding:.3em .6em;background:#fff6c9;border-radius:.9em;border:.35mm solid ${INK}}
.theme-kids .details li+li{margin-top:.4em}
.theme-kids .foot{margin:0 auto calc(var(--k)*4mm);font-family:"Baloo 2","Nunito",sans-serif;font-weight:800;font-size:.84em;text-align:center;padding:0 calc(var(--k)*6mm)}
`,
  deco: (side) => (side === 'front' ? `${CONFETTI_FRONT}${SUN_SVG}<i class="panel"></i>${BOOKS}` : `${CONFETTI_BACK}${SUN_SVG}<i class="panel"></i>`),
};
