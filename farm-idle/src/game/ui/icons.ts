/**
 * Eigene, einfache Inline-SVG-Icons (nur Konstanten, keine Daten). Farben aus STYLE.md §2.
 */
const INK = '#3A2618';
const wrap = (body: string): string =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" `
  + `stroke-linecap="round">${body}</svg>`;

export const ICONS = {
  shop: wrap('<rect x="4.5" y="10" width="15" height="10" rx="1.5" fill="#D9A066"/>'
    + '<rect x="10" y="14" width="4" height="6" fill="#A0622D"/>'
    + '<path d="M3 10 5 4h14l2 6z" fill="#F2665A"/><path d="M9 4 8 10M15 4l1 6" fill="none"/>'),
  barn: wrap('<path d="M3.5 11 12 4l8.5 7v9h-17z" fill="#C8372F"/>'
    + '<rect x="8.5" y="13" width="7" height="7" fill="#FFF7E3"/><path d="M8.5 13l7 7M15.5 13l-7 7" fill="none"/>'),
  move: wrap('<path d="M12 3v18M3 12h18" fill="none" stroke-width="2.4"/>'
    + '<path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" fill="none" stroke-width="2.4"/>'),
  plus: wrap('<path d="M12 5v14M5 12h14" fill="none" stroke-width="3.2"/>'),
  minus: wrap('<path d="M5 12h14" fill="none" stroke-width="3.2"/>'),
  home: wrap('<circle cx="12" cy="12" r="8" fill="#9BE7F7"/><circle cx="12" cy="12" r="3.5" fill="#39B0E3"/>'
    + '<path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" fill="none" stroke-width="2.2"/>'),
  gear: wrap([0, 45, 90, 135, 180, 225, 270, 315].map((a) =>
    `<rect x="10.2" y="1.8" width="3.6" height="5" rx="1" fill="#B09272" transform="rotate(${a} 12 12)"/>`).join('')
    + '<circle cx="12" cy="12" r="7" fill="#B09272"/><circle cx="12" cy="12" r="2.8" fill="#FFF7E3"/>'),
  orders: wrap('<rect x="4.5" y="4" width="15" height="17" rx="2" fill="#D9A066"/>'
    + '<rect x="7" y="7" width="10" height="11" fill="#FFF7E3" stroke-width="1.2"/>'
    + '<path d="M9 10h6M9 13h6M9 16h4" fill="none" stroke-width="1.2"/><rect x="9" y="2.5" width="6" height="3" '
    + 'rx="1" fill="#B09272"/>'),
  star: wrap('<path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" '
    + 'fill="#FFE066"/><path d="M8.5 9.6l2.3-.3" fill="none" stroke="#FFF7E3" stroke-width="1.4"/>'),
  coin: wrap('<circle cx="12" cy="12" r="9" fill="#F2A922"/><circle cx="12" cy="12" r="6" fill="#FFE066" '
    + 'stroke-width="1.2"/><path d="M9.5 9.5a3 3 0 0 1 2-1.5" fill="none" stroke="#FFF7E3" stroke-width="1.4"/>'),
  close: wrap('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="#FFF7E3" stroke-width="3.4"/>'),
  clock: wrap('<circle cx="12" cy="12" r="8.5" fill="#FFF7E3"/><path d="M12 7v5l3.5 2" fill="none"/>'),
  lock: wrap('<rect x="5" y="10.5" width="14" height="10" rx="2" fill="#B09272"/>'
    + '<path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke-width="2.2"/>'),
} as const;

export type IconName = keyof typeof ICONS;

/**
 * Schattenlose, quadratische Item-Icons für die Oberfläche (tools/blender/items.py --icons).
 * Getrennt von den Welt-Sprites in assets/items/, die Bodenschatten und Fußpunkt-Anker haben.
 */
export const itemIconUrl = (id: string): string => `assets/icons/${id}.png`;
