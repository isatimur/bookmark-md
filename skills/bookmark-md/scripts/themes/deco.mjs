// Deco: art-deco gold line on midnight navy. A sunburst fan opens around the
// tassel hole, a double gold frame with scooped corners holds the text.
// Type: Limelight for headlines, Josefin Sans for everything else.
// Every size is in em or in mm x --k, so the theme fits both bookmark sizes.

const NAVY = '#0c1830';
const GOLD = '#d8b45a';
const GOLD_LIGHT = '#f2dc9e';
const PAPER = '#ece6d6';

const f = (n) => Number(n.toFixed(2));
const pt = (cx, cy, r, deg) => `${f(cx + r * Math.cos((deg * Math.PI) / 180))} ${f(cy + r * Math.sin((deg * Math.PI) / 180))}`;

/** A half fan: arcs and rays around (cx, cy). dir 1 opens downward, -1 upward. */
function fan(cx, cy, dir, radii, rayEnd) {
  const arcs = radii
    .map((r) => `M${pt(cx, cy, r, 0)}A${r} ${r} 0 0 ${dir === 1 ? 1 : 0} ${pt(cx, cy, r, dir * 180)}`)
    .join('');
  let rays = '';
  for (let a = 0, i = 0; a <= 180; a += 12, i++) {
    const r1 = i % 2 === 0 ? rayEnd : radii[radii.length - 2];
    rays += `M${pt(cx, cy, radii[0], dir * a)}L${pt(cx, cy, r1, dir * a)}`;
  }
  return `<path d="${arcs}${rays}"/>`;
}

const TOP = `<svg class="fan fan-top" viewBox="0 0 100 46" aria-hidden="true"><g fill="none" stroke="${GOLD}" stroke-width=".42" stroke-linecap="round">${fan(50, 18, 1, [7, 12, 17.5, 25], 25)}</g></svg>`;
const TOP_SMALL = `<svg class="fan fan-top" viewBox="0 0 100 46" aria-hidden="true"><g fill="none" stroke="${GOLD}" stroke-width=".42" stroke-linecap="round">${fan(50, 18, 1, [7, 11, 15], 15)}</g></svg>`;
const BOTTOM = `<svg class="fan fan-bottom" viewBox="0 0 100 20" aria-hidden="true"><g fill="none" stroke="${GOLD}" stroke-width=".42" stroke-linecap="round">${fan(50, 20, -1, [4, 8, 12, 17], 17)}</g></svg>`;
const FRAME = '<i class="frame"></i><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>';

export default {
  id: 'deco',
  label: 'Art deco gold',
  mood: 'Gold line on midnight navy: a sunburst fan, a double frame, Limelight capitals. Glamorous and a little 1920s.',
  good: 'Reading challenges, launch nights, anything that should feel like an occasion.',
  fonts: ['Limelight', 'Josefin+Sans:ital,wght@0,300;0,400;0,600;1,300;1,400'],
  css: `
.theme-deco{--hole-ink:${GOLD};color:${PAPER};font-family:"Josefin Sans","Avenir Next","Century Gothic","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;text-align:center;font-weight:400;
  padding:calc(var(--k)*29mm + var(--hole-room)*.5) calc(var(--k)*8mm) calc(var(--k)*5mm)}
.theme-deco .face-bg{background:radial-gradient(ellipse 90% 45% at 50% 0%,#1d3560 0%,${NAVY} 62%,#07101f 100%)}
.theme-deco .fan{position:absolute;left:0;width:100%;height:auto}
.theme-deco .fan-top{top:0}
.theme-deco .fan-bottom{bottom:calc(var(--k)*4.4mm)}
.theme-deco .frame{position:absolute;inset:calc(var(--k)*3.2mm);border:.26mm solid ${GOLD}}
.theme-deco .frame::after{content:"";position:absolute;inset:calc(var(--k)*1.1mm);border:.12mm solid ${GOLD};opacity:.7}
.theme-deco .c{position:absolute;width:calc(var(--k)*5mm);height:calc(var(--k)*5mm);border:0 solid ${GOLD}}
.theme-deco .c.tl{top:calc(var(--k)*3.2mm);left:calc(var(--k)*3.2mm);border-width:0 .26mm .26mm 0;border-radius:0 0 calc(var(--k)*5mm) 0}
.theme-deco .c.tr{top:calc(var(--k)*3.2mm);right:calc(var(--k)*3.2mm);border-width:0 0 .26mm .26mm;border-radius:0 0 0 calc(var(--k)*5mm)}
.theme-deco .c.bl{bottom:calc(var(--k)*3.2mm);left:calc(var(--k)*3.2mm);border-width:.26mm .26mm 0 0;border-radius:0 calc(var(--k)*5mm) 0 0}
.theme-deco .c.br{bottom:calc(var(--k)*3.2mm);right:calc(var(--k)*3.2mm);border-width:.26mm 0 0 .26mm;border-radius:calc(var(--k)*5mm) 0 0 0}

.theme-deco .kicker{font-size:.72em;font-weight:600;letter-spacing:.32em;text-transform:uppercase;color:${GOLD};margin-bottom:1.1em}
.theme-deco .title{font-family:"Limelight","Poiret One","Futura","Noto Sans Arabic","Noto Sans JP",sans-serif;font-weight:400;font-size:2.3em;line-height:1.08;letter-spacing:.03em;text-transform:uppercase;color:${GOLD_LIGHT};text-wrap:balance}
.theme-deco .title::after{content:"";display:block;height:1.3em;margin:.55em auto 0;width:78%;
  background:linear-gradient(${GOLD},${GOLD}) 0 50%/38% .5px no-repeat,linear-gradient(${GOLD},${GOLD}) 100% 50%/38% .5px no-repeat,
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M10 1l7 9-7 9-7-9z' fill='none' stroke='%23d8b45a' stroke-width='1.6'/%3E%3Cpath d='M10 6l3 4-3 4-3-4z' fill='%23d8b45a'/%3E%3C/svg%3E") 50% 50%/1.3em 1.3em no-repeat}
.theme-deco.no-title .quote{font-size:1.18em}
.theme-deco .quote{font-weight:300;font-style:italic;font-size:1.02em;line-height:1.55;margin-top:.2em}
.theme-deco .author{margin-top:1.1em;font-size:.68em;font-weight:600;letter-spacing:.26em;text-transform:uppercase;color:${GOLD}}
.theme-deco .brand{margin:0 auto calc(var(--k)*13mm);font-size:.64em;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:${GOLD};text-align:center;padding:0 calc(var(--k)*7mm)}
.theme-deco .heading{font-family:"Limelight","Futura",sans-serif;font-weight:400;font-size:1.3em;line-height:1.15;letter-spacing:.04em;text-transform:uppercase;color:${GOLD_LIGHT};margin-bottom:.75em;text-wrap:balance}
.theme-deco .mark-only{font-size:1.5em}
.theme-deco .text{font-weight:300;font-size:.96em;line-height:1.55}
.theme-deco .text li{position:relative;padding-inline-start:1.1em;text-align:start}
.theme-deco .text li::before{content:"";position:absolute;inset-inline-start:.1em;top:.55em;width:.4em;height:.4em;background:${GOLD};transform:rotate(45deg)}
.theme-deco .log{margin-top:1em;align-self:stretch}
.theme-deco .log-label{font-size:.7em;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${GOLD}}
.theme-deco .log-lines li{height:2.35em;border-bottom:.2mm solid rgba(216,180,90,.65)}
.theme-deco .details{margin-top:1.2em;font-size:.84em;line-height:1.45;font-weight:400;letter-spacing:.02em}
.theme-deco .details li{padding-top:.45em;margin-top:.45em;border-top:.15mm solid rgba(216,180,90,.4)}
.theme-deco .details li:first-child{border-top:0;margin-top:0}
.theme-deco .foot{margin:0 auto calc(var(--k)*13mm);font-size:.62em;font-weight:600;letter-spacing:.26em;text-transform:uppercase;color:${GOLD};text-align:center;padding:0 calc(var(--k)*7mm)}
`,
  deco: (side) => `${FRAME}${side === 'front' ? TOP : TOP_SMALL}${BOTTOM}`,
};
