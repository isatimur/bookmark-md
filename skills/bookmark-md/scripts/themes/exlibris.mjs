// Ex libris: an engraved bookplate. Bone paper, black ink, one oxblood stamp.
// A triple rule with a dotted band, corner stars, and an engraved open book
// in an oval of radiating hatch lines. Type: IM Fell English and its small caps.

const PAPER = '#efe9db';
const INK = '#1d1b19';
const OX = '#7b2230';

const f = (n) => Number(n.toFixed(2));

/** Radiating hatch lines inside the oval: the "engraved light" behind the book. */
function hatch() {
  let d = '';
  for (let a = 0; a < 360; a += 5) {
    const r = (a / 5) % 2 ? 26 : 34;
    const rad = (a * Math.PI) / 180;
    d += `M${f(50 + 7 * Math.cos(rad))} ${f(24 + 5 * Math.sin(rad))}L${f(50 + r * Math.cos(rad))} ${f(24 + r * 0.72 * Math.sin(rad))}`;
  }
  return d;
}

/** The page lines of an open book: curved strokes that follow the page. */
function pageLines(side) {
  let d = '';
  for (let i = 0; i < 5; i++) {
    const y = 26 + i * 2.6;
    const x1 = side === 'l' ? 21 : 79;
    const x2 = side === 'l' ? 47 : 53;
    const cx = side === 'l' ? 34 : 66;
    d += `M${x1} ${f(y + 1.6)}Q${cx} ${f(y - 2.4)} ${x2} ${f(y + 2.6)}`;
  }
  return d;
}

const VIGNETTE = `<svg class="vignette" viewBox="0 0 100 48" aria-hidden="true">
<defs><clipPath id="xl-oval"><ellipse cx="50" cy="24" rx="35" ry="21.5"/></clipPath></defs>
<g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">
<ellipse cx="50" cy="24" rx="37.5" ry="23.5" stroke-width=".9"/>
<ellipse cx="50" cy="24" rx="35" ry="21.5" stroke-width=".3"/>
<path d="${hatch()}" stroke-width=".22" clip-path="url(#xl-oval)"/>
<path d="M12 34.6C25 31.6 40 32.6 50 37.4C60 32.6 75 31.6 88 34.6L88 36.6C75 33.6 60 34.6 50 39.4C40 34.6 25 33.6 12 36.6Z" fill="${PAPER}" stroke-width=".7"/>
<path d="M18 34L18 20.6C30 18.4 42 19.2 50 23.4L50 37.2C42 32.8 30 32.2 18 34Z" fill="${PAPER}" stroke-width=".8"/>
<path d="M82 34L82 20.6C70 18.4 58 19.2 50 23.4L50 37.2C58 32.8 70 32.2 82 34Z" fill="${PAPER}" stroke-width=".8"/>
<path d="${pageLines('l')}${pageLines('r')}" stroke-width=".28"/>
<path d="M26 40.4L74 40.4M32 42.2L68 42.2M38 44L62 44" stroke-width=".3" opacity=".8"/>
</g></svg>`;

const CORNER = `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="1" y="1" width="18" height="18" fill="${PAPER}" stroke="${INK}" stroke-width="1.4"/><path d="M10 3.5L11.6 8.4 16.5 10 11.6 11.6 10 16.5 8.4 11.6 3.5 10 8.4 8.4Z" fill="${INK}"/></svg>`;
const FRAME = `<i class="frame"></i><span class="cn tl">${CORNER}</span><span class="cn tr">${CORNER}</span><span class="cn bl">${CORNER}</span><span class="cn br">${CORNER}</span>`;

const NOISE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .16 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\")";
const FLEURON = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 12'%3E%3Cpath d='M0 6H22M38 6H60' stroke='%231d1b19' stroke-width='.7'/%3E%3Cpath d='M30 1l5 5-5 5-5-5z' fill='none' stroke='%231d1b19' stroke-width='.8'/%3E%3Ccircle cx='30' cy='6' r='1.2' fill='%237b2230'/%3E%3Ccircle cx='23' cy='6' r='1' fill='%231d1b19'/%3E%3Ccircle cx='37' cy='6' r='1' fill='%231d1b19'/%3E%3C/svg%3E\")";

export default {
  id: 'exlibris',
  label: 'Ex libris engraved',
  mood: 'An engraved bookplate: triple rule, corner stars, a hatched oval with an open book, old-style type in black ink and one oxblood stamp.',
  good: 'Author launches, antiquarian shops, gifts, anything that says this book belongs to someone.',
  fonts: ['IM+Fell+English:ital@0;1', 'IM+Fell+English+SC'],
  css: `
.theme-exlibris{--hole-ink:${OX};color:${INK};font-family:"IM Fell English","Iowan Old Style","Palatino Linotype",Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif;text-align:center;
  padding:calc(var(--k)*8mm) calc(var(--k)*9mm) calc(var(--k)*8mm)}
.theme-exlibris.front{padding-top:calc(var(--k)*49mm)}
.theme-exlibris.back{padding-top:calc(var(--k)*12mm + var(--hole-room))}
.theme-exlibris .face-bg{background:radial-gradient(ellipse 95% 85% at 50% 45%,rgba(255,255,255,.35) 0%,rgba(255,255,255,0) 55%,rgba(110,84,40,.2) 100%),${NOISE},${PAPER}}
.theme-exlibris .vignette{position:absolute;left:calc(var(--k)*7mm);top:calc(var(--k)*5.2mm);width:calc(100% - var(--k)*14mm);height:auto}
.theme-exlibris.back .vignette{display:none}
.theme-exlibris .frame{position:absolute;inset:calc(var(--k)*3mm);border:.8mm solid ${INK}}
.theme-exlibris .frame::before{content:"";position:absolute;inset:calc(var(--k)*1mm);border:.55mm dotted ${INK}}
.theme-exlibris .frame::after{content:"";position:absolute;inset:calc(var(--k)*2.4mm);border:.14mm solid ${INK}}
.theme-exlibris .cn{position:absolute;width:calc(var(--k)*5.4mm);height:calc(var(--k)*5.4mm)}
.theme-exlibris .cn svg{display:block;width:100%;height:100%}
.theme-exlibris .cn.tl{top:calc(var(--k)*.3mm);left:calc(var(--k)*.3mm)}
.theme-exlibris .cn.tr{top:calc(var(--k)*.3mm);right:calc(var(--k)*.3mm)}
.theme-exlibris .cn.bl{bottom:calc(var(--k)*.3mm);left:calc(var(--k)*.3mm)}
.theme-exlibris .cn.br{bottom:calc(var(--k)*.3mm);right:calc(var(--k)*.3mm)}

.theme-exlibris .plate{position:absolute;left:0;right:0;top:calc(var(--k)*37mm);text-align:center;font-family:"IM Fell English SC","IM Fell English",serif;font-size:.86em;letter-spacing:.36em;text-indent:.36em;color:${OX};padding-bottom:1.5em;
  background:${FLEURON} 50% 100%/9em 1em no-repeat}
.theme-exlibris .kicker{font-family:"IM Fell English SC","IM Fell English",serif;font-size:.8em;letter-spacing:.18em;margin-bottom:.7em}
.theme-exlibris .title{font-style:italic;font-weight:400;font-size:2.45em;line-height:1.04;text-wrap:balance;margin-bottom:.12em}
.theme-exlibris .quote{font-size:1.08em;line-height:1.42;margin-top:.55em;text-wrap:pretty}
.theme-exlibris.has-title .quote{font-style:italic;font-size:1em}
.theme-exlibris.no-title .quote{font-size:1.28em;font-style:italic}
.theme-exlibris .author{font-family:"IM Fell English SC","IM Fell English",serif;font-size:.86em;letter-spacing:.2em;margin-top:1.2em;color:${OX}}
.theme-exlibris .brand{margin:0 auto;padding:1.15em 0 0;width:100%;font-family:"IM Fell English SC","IM Fell English",serif;font-size:.78em;letter-spacing:.2em;text-align:center;border-top:.14mm solid ${INK}}
.theme-exlibris .heading{font-family:"IM Fell English SC","IM Fell English",serif;font-size:1.28em;letter-spacing:.14em;font-weight:400;margin-bottom:.9em;padding-bottom:1.4em;background:${FLEURON} 50% 100%/9em 1em no-repeat;text-wrap:balance}
.theme-exlibris .mark-only{font-size:1.6em;font-style:italic;font-family:"IM Fell English",serif;letter-spacing:0;background:none;padding:0}
.theme-exlibris .text{font-size:1em;line-height:1.45}
.theme-exlibris .text li{position:relative;padding-inline-start:1.2em;text-align:start}
.theme-exlibris .text li::before{content:"";position:absolute;inset-inline-start:.15em;top:.55em;width:.34em;height:.34em;background:${OX};transform:rotate(45deg)}
.theme-exlibris .log{margin-top:1em;align-self:stretch;counter-reset:ln}
.theme-exlibris .log-label{font-family:"IM Fell English SC","IM Fell English",serif;font-size:.78em;letter-spacing:.16em;color:${OX}}
.theme-exlibris .log-lines li{height:2.4em;border-bottom:.15mm solid ${INK};counter-increment:ln;text-align:start;position:relative}
.theme-exlibris .log-lines li::before{content:counter(ln);position:absolute;inset-inline-start:0;bottom:.15em;font-style:italic;font-size:.82em;color:${OX}}
.theme-exlibris .details{margin-top:1.2em;font-size:.94em;line-height:1.38}
.theme-exlibris .details li+li{margin-top:.55em}
.theme-exlibris .foot{margin:0 auto;padding-top:1em;width:100%;font-style:italic;font-size:.88em;text-align:center;border-top:.14mm solid ${INK}}
`,
  deco: (side) => `${FRAME}${side === 'front' ? `${VIGNETTE}<p class="plate" dir="ltr">Ex Libris</p>` : ''}`,
};
