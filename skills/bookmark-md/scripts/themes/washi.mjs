// Washi: Japanese paper, minimal. Grey-white paper with a soft fibre, an indigo
// strip with a torn edge, a headline set vertically, one vermilion seal.
// Type: Shippori Mincho for the headline and text, Zen Kaku Gothic New for small print.

const PAPER = '#f3f0e9';
const SUMI = '#1f2328';
const INDIGO = '#2b4162';
const VERM = '#c8392b';

const f = (n) => Number(n.toFixed(2));

/** A torn edge: a deterministic wobble, so every render is the same. */
function torn(y0, amp, seed) {
  let d = `M0 0H100V${f(y0)}`;
  for (let x = 100; x >= 0; x -= 1.6) {
    const n = Math.sin(x * 0.9 + seed) * 0.5 + Math.sin(x * 2.3 + seed * 2.1) * 0.35 + Math.sin(x * 5.1 + seed * 0.7) * 0.25;
    d += `L${f(x)} ${f(y0 + n * amp)}`;
  }
  return `${d}Z`;
}

const STRIP_FRONT = `<svg class="strip" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true">
<path d="${torn(31, 2.1, 1.3)}" fill="#e6e1d5"/><path d="${torn(28, 2, 2.9)}" fill="${INDIGO}"/><path d="${torn(25.5, 1.6, 4.2)}" fill="#3b5378" opacity=".55"/></svg>`;
const STRIP_BACK = `<svg class="strip strip-back" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
<path d="${torn(17, 1.8, 5.1)}" fill="#e6e1d5"/><path d="${torn(14.5, 1.7, 6.6)}" fill="${INDIGO}"/></svg>`;

const FIBRE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.006 .35' numOctaves='3' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .3 0 0 0 .3 -.09'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const SPECK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' seed='9'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .36 0 0 0 0 .3 0 0 0 .35 -.12'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export default {
  id: 'washi',
  label: 'Washi minimal',
  mood: 'Japanese paper and a lot of quiet: a torn indigo strip, a vertical headline, one vermilion seal. Nothing extra.',
  good: 'Poetry, quotes, tea rooms, calm shops, anything that should feel unhurried.',
  fonts: ['Shippori+Mincho:wght@400;500;700;800', 'Zen+Kaku+Gothic+New:wght@400;500;700'],
  css: `
.theme-washi{--hole-ink:#f3f0e9;color:${SUMI};font-family:"Shippori Mincho","Hiragino Mincho ProN","Noto Serif JP","Noto Naskh Arabic","Noto Serif Hebrew",serif;
  padding:calc(var(--k)*34mm) calc(var(--k)*7mm) calc(var(--k)*8mm)}
.theme-washi.back{padding-top:calc(var(--k)*22mm)}
.theme-washi .face-bg{background:${FIBRE},${SPECK},${PAPER}}
.theme-washi .strip{position:absolute;left:calc(var(--bleed)*-1);top:calc(var(--bleed)*-1);width:calc(100% + var(--bleed)*2);height:calc(var(--k)*22mm + var(--bleed))}
.theme-washi .strip-back{height:calc(var(--k)*14mm + var(--bleed))}
.theme-washi .rule{position:absolute;left:calc(var(--k)*7mm);top:calc(var(--k)*34mm);bottom:calc(var(--k)*8mm);width:.2mm;background:${VERM};opacity:.85}
.theme-washi .seal{position:absolute;right:calc(var(--k)*7mm);bottom:calc(var(--k)*8mm);width:calc(var(--k)*8.6mm);height:calc(var(--k)*8.6mm);display:grid;place-items:center;
  background:${VERM};color:#f7efe6;font-weight:800;font-size:calc(var(--k)*5.4mm);line-height:1;border-radius:.5mm;filter:url(#washi-rough);transform:rotate(-3deg)}
.theme-washi.back .seal{display:none}
.theme-washi .face-main::before,.theme-washi .face-main::after{display:none}
.theme-washi.front .face-main{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:minmax(0,1fr) auto auto;column-gap:calc(var(--k)*3mm);padding-inline-start:calc(var(--k)*4mm);padding-inline-end:calc(var(--k)*1.5mm)}
.theme-washi .kicker{grid-column:1;grid-row:1;align-self:start;font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;font-weight:500;font-size:.66em;letter-spacing:.2em;color:${INDIGO};text-transform:uppercase;padding-top:.5em}
.theme-washi .title{grid-column:2;grid-row:1;writing-mode:vertical-rl;font-weight:800;font-size:2.9em;line-height:1.12;letter-spacing:.06em;max-height:100%;justify-self:end;align-self:start;margin-top:.1em}
.theme-washi .quote{grid-column:1/3;grid-row:2;font-size:.84em;line-height:1.8;font-weight:500;padding-top:1.2em}
.theme-washi.no-title .quote{font-size:1.18em;grid-row:1;align-self:center}
.theme-washi .author{grid-column:1/3;grid-row:3;font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;font-weight:500;font-size:.68em;letter-spacing:.16em;color:${INDIGO};margin-top:.9em;padding-bottom:calc(var(--k)*3mm)}
.theme-washi .brand{margin:0;padding-inline-start:calc(var(--k)*4mm);padding-inline-end:calc(var(--k)*13mm);font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;font-weight:500;font-size:.62em;letter-spacing:.2em;text-transform:uppercase;color:${SUMI};margin-top:.4em}
.theme-washi .heading{font-weight:800;font-size:1.35em;line-height:1.25;letter-spacing:.05em;margin-bottom:.8em;text-wrap:balance}
.theme-washi .mark-only{font-size:1.7em}
.theme-washi.back .face-main{padding-inline-start:calc(var(--k)*4mm)}
.theme-washi .text{font-size:.98em;line-height:1.8;font-weight:500}
.theme-washi .text li{position:relative;padding-inline-start:1.1em}
.theme-washi .text li::before{content:"";position:absolute;inset-inline-start:.1em;top:.8em;width:.38em;height:.38em;background:${VERM}}
.theme-washi .log{margin-top:1em}
.theme-washi .log-label{font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;font-weight:500;font-size:.66em;letter-spacing:.2em;color:${INDIGO};text-transform:uppercase}
.theme-washi .log-lines li{height:2.5em;border-bottom:.15mm solid rgba(31,35,40,.45)}
.theme-washi .details{margin-top:1.2em;font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;font-size:.8em;line-height:1.6;font-weight:500}
.theme-washi .details li+li{margin-top:.6em}
.theme-washi .foot{padding-inline-start:calc(var(--k)*4mm);padding-inline-end:calc(var(--k)*2mm);font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;font-weight:500;font-size:.66em;letter-spacing:.1em;color:${INDIGO}}
.theme-washi.back .rule{top:calc(var(--k)*22mm)}
`,
  // The rough edge of a pressed seal: a small displacement on the stamp.
  defs: '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="washi-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter></svg>',
  deco: (side, { glyph }) => `${side === 'front' ? STRIP_FRONT : STRIP_BACK}<i class="rule"></i>${glyph && side === 'front' ? `<span class="seal">${glyph}</span>` : ''}`,
};
