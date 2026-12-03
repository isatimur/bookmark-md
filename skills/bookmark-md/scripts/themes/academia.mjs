// Academia: dark academia. Oxblood leather, brass lines, parchment type, an arched
// window with a crescent moon and stars. The tassel hole sits at the apex of the arch.
// Type: Cormorant Garamond for the voice, Cinzel capitals for labels, Roman numerals on the log.

const LEATHER = '#2a1512';
const BRASS = '#bf9b5a';
const BRASS_LIGHT = '#e3c88f';
const PARCH = '#eadfc6';
const WINE = '#7a2230';

const SKY = `<svg class="sky" viewBox="0 0 100 50" aria-hidden="true">
<path d="M50 14.4A9.2 9.2 0 1 0 58.6 28.6 7.4 7.4 0 0 1 50 14.4Z" fill="${BRASS}" transform="translate(0 6)"/>
<g fill="${BRASS}"><path d="M27 17l1.2 3.2 3.2 1.2-3.2 1.2L27 25.8l-1.2-3.2-3.2-1.2 3.2-1.2zM74 25l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9zM68 12l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></g>
</svg>`;
const BASE = `<svg class="base" viewBox="0 0 100 12" aria-hidden="true"><path d="M8 6H44M56 6H92" stroke="${BRASS}" stroke-width=".5"/><path d="M50 1.5l4.5 4.5-4.5 4.5-4.5-4.5z" fill="none" stroke="${BRASS}" stroke-width=".7"/><circle cx="50" cy="6" r="1.2" fill="${BRASS}"/></svg>`;

const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.55' numOctaves='3' seed='2'/%3E%3CfeColorMatrix values='0 0 0 0 .05 0 0 0 0 .02 0 0 0 0 .02 0 0 0 .85 -.25'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export default {
  id: 'academia',
  label: 'Dark academia',
  mood: 'Oxblood leather, brass lines and parchment type under an arched window with a moon. Candlelit, scholarly, a little gothic.',
  good: 'Bookshops, rare and second-hand books, writing clubs, mystery and classics.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600', 'Cinzel:wght@500;600'],
  css: `
.theme-academia{--hole-ink:${BRASS_LIGHT};color:${PARCH};font-family:"Cormorant Garamond","Garamond","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif;font-weight:500;text-align:center;
  padding:calc(var(--k)*36mm) calc(var(--k)*10.5mm) calc(var(--k)*8mm)}
.theme-academia.back{padding-top:calc(var(--k)*21mm)}
.theme-academia .face-bg{background:radial-gradient(ellipse 80% 60% at 50% 30%,rgba(146,70,52,.34) 0%,rgba(146,70,52,0) 70%),radial-gradient(ellipse 120% 90% at 50% 50%,transparent 55%,rgba(0,0,0,.45) 100%),${GRAIN},${LEATHER}}
.theme-academia .arch{position:absolute;inset:calc(var(--k)*5mm) calc(var(--k)*5mm) calc(var(--k)*5mm);border:.32mm solid ${BRASS};border-radius:calc(var(--k)*20.4mm) calc(var(--k)*20.4mm) 0 0}
.theme-academia .arch::after{content:"";position:absolute;inset:calc(var(--k)*1.2mm);border:.14mm solid ${BRASS};border-radius:calc(var(--k)*19.2mm) calc(var(--k)*19.2mm) 0 0;opacity:.7}
.theme-academia .sky{position:absolute;left:calc(var(--k)*5mm);top:calc(var(--k)*8mm);width:calc(100% - var(--k)*10mm);height:auto}
.theme-academia.back .sky{display:none}
.theme-academia .base{position:absolute;left:calc(var(--k)*5mm);bottom:calc(var(--k)*6.6mm);width:calc(100% - var(--k)*10mm);height:auto}

.theme-academia .kicker{font-family:"Cinzel","Trajan Pro",serif;font-weight:500;font-size:.66em;letter-spacing:.3em;text-indent:.3em;color:${BRASS};margin-bottom:1.1em}
.theme-academia .title{font-style:italic;font-weight:600;font-size:2.25em;line-height:1;color:${BRASS_LIGHT};text-wrap:balance}
.theme-academia .title::after{content:"";display:block;width:28%;height:.5px;margin:.6em auto .1em;background:${BRASS}}
.theme-academia .quote{font-size:1.15em;line-height:1.3;margin-top:.5em;text-wrap:pretty}
.theme-academia.has-title .quote{font-style:italic;font-size:1.08em}
.theme-academia.no-title .quote{font-style:italic;font-size:1.38em;font-weight:600;color:${BRASS_LIGHT}}
.theme-academia .author{font-family:"Cinzel","Trajan Pro",serif;font-weight:500;font-size:.6em;letter-spacing:.24em;text-indent:.24em;text-transform:uppercase;color:${BRASS};margin-top:1.5em}
.theme-academia .brand{margin:0 auto calc(var(--k)*9mm);font-family:"Cinzel","Trajan Pro",serif;font-weight:500;font-size:.55em;letter-spacing:.24em;text-indent:.24em;text-transform:uppercase;color:${BRASS_LIGHT};text-align:center;padding:0 calc(var(--k)*1mm)}
.theme-academia .heading{font-family:"Cinzel","Trajan Pro",serif;font-weight:600;font-size:.98em;letter-spacing:.16em;text-indent:.16em;text-transform:uppercase;line-height:1.3;color:${BRASS_LIGHT};margin-bottom:.9em;text-wrap:balance}
.theme-academia .mark-only{font-family:"Cormorant Garamond",serif;font-style:italic;text-transform:none;letter-spacing:0;text-indent:0;font-size:1.9em}
.theme-academia .text{font-size:1.1em;line-height:1.28}
.theme-academia .text li{position:relative;padding-inline-start:1.1em;text-align:start}
.theme-academia .text li::before{content:"";position:absolute;inset-inline-start:.1em;top:.5em;width:.32em;height:.32em;background:${BRASS};transform:rotate(45deg)}
.theme-academia .log{margin-top:.9em;align-self:stretch;counter-reset:ln}
.theme-academia .log-label{font-family:"Cinzel","Trajan Pro",serif;font-weight:500;font-size:.56em;letter-spacing:.2em;color:${BRASS};text-transform:uppercase}
.theme-academia .log-lines li{height:2.15em;border-bottom:.2mm dotted rgba(227,200,143,.7);counter-increment:ln;position:relative;text-align:start}
.theme-academia .log-lines li::before{content:counter(ln,upper-roman);position:absolute;inset-inline-start:0;bottom:.15em;font-family:"Cinzel",serif;font-size:.6em;color:${BRASS}}
.theme-academia .details{margin-top:1.1em;font-size:1.02em;line-height:1.28;font-style:italic}
.theme-academia .details li+li{margin-top:.45em}
.theme-academia .foot{margin:0 auto calc(var(--k)*9mm);font-family:"Cinzel","Trajan Pro",serif;font-weight:500;font-size:.54em;letter-spacing:.22em;text-indent:.22em;text-transform:uppercase;color:${BRASS_LIGHT};text-align:center}
`,
  deco: (side) => `<i class="arch"></i>${side === 'front' ? SKY : ''}${BASE}`,
};
