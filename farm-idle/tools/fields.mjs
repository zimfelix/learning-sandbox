// Erzeugt die Acker-SVGs (Beet + Pflanzen in 3×3-Raster) als statische Dateien.
// Aufruf: node tools/fields.mjs  → public/assets/fields/*.svg
import { writeFileSync } from 'node:fs';

const OUT = new URL('../public/assets/fields/', import.meta.url);
const INK = '#3A2618';

const DEFS = `
  <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter>
  <linearGradient id="bed" x1="12" y1="68" x2="116" y2="120" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#A0622D"/><stop offset=".5" stop-color="#6A3A1C"/><stop offset="1" stop-color="#3A2618"/>
  </linearGradient>
  <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#B5E655"/><stop offset=".5" stop-color="#6CC04A"/><stop offset="1" stop-color="#2F8A3B"/>
  </linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FFE066"/><stop offset="1" stop-color="#F2A922"/>
  </linearGradient>
  <linearGradient id="orange" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FFE066"/><stop offset=".35" stop-color="#F5872A"/><stop offset="1" stop-color="#C8372F"/>
  </linearGradient>
  <clipPath id="top"><path d="M64 68 L116 94 L64 120 L12 94 Z"/></clipPath>`;

/** Erhöhtes Erdbeet mit Furchen, Licht oben links und weichem Schatten. */
function bed() {
  const furrows = [109, 126, 143].map((c) => furrow(c)).join('');
  return `
  <path d="M14 100 L66 126 L120 100 L68 76 Z" fill="${INK}" opacity=".3" filter="url(#blur)" transform="translate(4 4)"/>
  <path d="M12 94 L64 120 L64 127 L12 101 Z" fill="#A0622D" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M64 120 L116 94 L116 101 L64 127 Z" fill="#6A3A1C" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M64 68 L116 94 L64 120 L12 94 Z" fill="url(#bed)"/>
  <g clip-path="url(#top)">${furrows}
    <path d="M12 94 L64 68 L116 94" fill="none" stroke="#D9A066" stroke-width="4" opacity=".8"/>
    <path d="M12 94 L64 120 L116 94" fill="none" stroke="${INK}" stroke-width="5" opacity=".25"/>
  </g>
  <path d="M64 68 L116 94 L64 120 L12 94 Z" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M14 95.5 L63 120" stroke="#D9A066" stroke-width="1.2" opacity=".7"/>`;
}

/** Gewölbter Erdwall entlang y = -x/2 + c: Schattenrille, Wall, Lichtkante, Krümel. */
function furrow(c) {
  const ridge = wobble(c);
  return `
    <path d="${wobble(c + 6)}" fill="none" stroke="${INK}" stroke-width="7" opacity=".35" stroke-linecap="round"/>
    <path d="${ridge}" fill="none" stroke="#A0622D" stroke-width="11" stroke-linecap="round"/>
    <path d="${wobble(c - 3.5)}" fill="none" stroke="#D9A066" stroke-width="2.6" opacity=".9" stroke-linecap="round"/>
    ${crumbs(c)}`;
}

/** Leicht unregelmäßige Linie entlang der Furchenrichtung. */
function wobble(c) {
  let d = `M0 ${c}`;
  for (let x = 8; x <= 128; x += 8) {
    const bump = Math.sin(x * 0.9 + c) * 1.2;
    d += ` Q${x - 4} ${c - (x - 4) / 2 + bump} ${x} ${c - x / 2}`;
  }
  return d;
}

/** Kleine Erdkrümel mit Lichtpunkt auf dem Wall. */
function crumbs(c) {
  return [14, 38, 61, 87, 108].map((x, k) => {
    const y = c - x / 2 + (k % 2 ? 1.5 : -1);
    return `<circle cx="${x}" cy="${y}" r="1.6" fill="#6A3A1C"/><circle cx="${x - 0.5}" cy="${y - 0.6}" r=".7" fill="#D9A066"/>`;
  }).join('');
}

/** Pflanzpositionen im Beet, von hinten nach vorne sortiert. */
function spots() {
  const list = [];
  for (const i of [-1, 0, 1]) {
    for (const j of [-1, 0, 1]) list.push([64 + (i + j) * 17, 94 + (i - j) * 8.5]);
  }
  return list.sort((a, b) => a[1] - b[1]);
}

/** Kleiner dunkler Erdhügel unter jeder Pflanze. */
const mound = '<ellipse cx="0" cy="1" rx="7" ry="3" fill="#6A3A1C" opacity=".55"/>';

function plant(symbol) {
  return spots().map(([x, y]) => `<g transform="translate(${x} ${y})">${mound}${symbol}</g>`).join('');
}

function svg(content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>${DEFS}</defs>${bed()}${content}
</svg>
`;
}



const LINE = `stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"`;
const FINE = `stroke="${INK}" stroke-width=".8" stroke-linejoin="round"`;

/** Blatt als geschwungene Spitze; dir = -1 links, 1 rechts. */
function blade(dir, height, lean, line = LINE) {
  const x = dir * lean;
  const w = height < 12 ? 3 : 2;
  return `<path d="M${-dir * w} 0 Q${x * 0.4} ${-height * 0.5} ${x} ${-height} Q${x * 0.4 + dir * (w + 1)} ${-height * 0.45} ${dir * w} 0 Z" fill="url(#leaf)" ${line}/>`;
}

/** Weizenähre: goldene Ellipse mit Körnern und Grannen. */
function ear(x, y, rot) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <path d="M0 -6 L-1.5 -13 M0 -6 L1.5 -13 M0 -6 L0 -14" stroke="#F2A922" stroke-width="1" stroke-linecap="round"/>
    <ellipse rx="3.4" ry="7" fill="url(#gold)" ${LINE}/>
    <path d="M-2 -3 L0 -1.5 L2 -3 M-2.2 1 L0 2.5 L2.2 1" fill="none" stroke="#F2A922" stroke-width="1" stroke-linecap="round"/>
    <ellipse cx="-1.2" cy="-3" rx="1" ry="2.2" fill="#FFF7E3" opacity=".75"/></g>`;
}

function stalk(x, y) {
  return `<path d="M0 0 Q${x * 0.3} ${y * 0.5} ${x} ${y}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M0 0 Q${x * 0.3} ${y * 0.5} ${x} ${y}" fill="none" stroke="#F2A922" stroke-width="1.6" stroke-linecap="round"/>`;
}

const WHEAT = [
  blade(-1, 10, 7, FINE) + blade(1, 13, 3, FINE) + blade(1, 8, 8, FINE),
  blade(-1, 18, 8) + blade(-1, 24, 2) + blade(1, 22, 5) + blade(1, 15, 10)
    + `<ellipse cx="1.5" cy="-25" rx="2.4" ry="5" fill="url(#leaf)" ${LINE}/>`,
  stalk(-6, -22) + stalk(1, -26) + stalk(7, -21) + ear(-6, -24, -14) + ear(7, -23, 14) + ear(1, -29, 0)
    + blade(-1, 10, 7).replaceAll('url(#leaf)', 'url(#gold)') + blade(1, 9, 7).replaceAll('url(#leaf)', 'url(#gold)'),
];

/** Karottenkraut: Stiel mit gefiederten, spitzen Blättchen. */
function frond(angle, len, size) {
  const leaflet = (t, side) => {
    const y = -len * t;
    return `<path d="M0 ${y} Q${side * size * 0.6} ${y - size * 0.9} ${side * size * 1.4} ${y - size * 1.2} Q${side * size * 0.5} ${y - size * 0.2} 0 ${y} Z" fill="url(#leaf)"/>`;
  };
  const pairs = [0.5, 0.85].map((t) => leaflet(t, -1) + leaflet(t, 1)).join('');
  const tip = `<path d="M0 ${-len + 1} Q${-size * 0.6} ${-len - size} 0 ${-len - size * 1.8} Q${size * 0.6} ${-len - size} 0 ${-len + 1} Z" fill="url(#leaf)"/>`;
  return `<g transform="rotate(${angle})">
    <path d="M0 0 L0 ${-len}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M0 0 L0 ${-len}" stroke="#6CC04A" stroke-width="1.1" stroke-linecap="round"/>${pairs}${tip}</g>`;
}

/** Silhouetten-Kontur: dunkle, dickere Unterlage, darauf die Formen ohne Einzelkonturen. */
function outlined(content) {
  const under = content.replaceAll('url(#leaf)', INK).replaceAll('#6CC04A', INK);
  return `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">${under}</g>${content}`;
}

const CARROT_TOP = `<path d="M-7.5 1 Q-7.5 -6.5 0 -7 Q7.5 -6.5 7.5 1 Q3.5 3.5 0 3.5 Q-3.5 3.5 -7.5 1 Z" fill="url(#orange)" ${LINE}/>
  <path d="M-4 -2 Q0 -1 4 -2.5 M-5 0.5 Q0 1.5 5 0" fill="none" stroke="#C8372F" stroke-width=".9" opacity=".7"/>
  <ellipse cx="-3" cy="-3.5" rx="1.6" ry="1" fill="#FFF7E3" opacity=".8"/>`;

const CARROT = [
  outlined(frond(-28, 7, 3.4) + frond(26, 7, 3.4) + frond(0, 9, 3.8)),
  outlined(frond(-42, 12, 4.4) + frond(40, 12, 4.4) + frond(-14, 16, 4.8) + frond(14, 15, 4.8)),
  outlined(frond(-50, 15, 5) + frond(48, 15, 5) + frond(-20, 21, 5.4) + frond(20, 20, 5.4) + frond(0, 24, 5.6))
    + `<g transform="translate(0 2)">${CARROT_TOP}</g>`,
];

function writeAll() {
  writeFileSync(new URL('field-empty.svg', OUT), svg(''));
  WHEAT.forEach((p, i) => writeFileSync(new URL(`wheat-${i + 1}.svg`, OUT), svg(plant(p))));
  CARROT.forEach((p, i) => writeFileSync(new URL(`carrot-${i + 1}.svg`, OUT), svg(plant(p))));
  console.log('fields: 7 SVG-Dateien geschrieben');
}

writeAll();
