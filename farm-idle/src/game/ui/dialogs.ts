/**
 * Besondere Panels: Stufenaufstieg (feierlich), Willkommen (einmalig), Einstellungen (Spiel zurücksetzen).
 */
import { ANIMALS, CROPS, DECOS, levelReward } from '../config.ts';
import type { GameState } from '../types.ts';
import { button, el, fmt, itemIcon, spriteUrl, svg, type Ctx } from './dom.ts';
import type { Panels } from './panels.ts';

const WELCOME_KEY = 'farm-idle-welcome-v1';

/** Neu freigeschaltete Dinge der Stufen (from, to]: Bild-Schlüssel und Name. */
function unlocks(from: number, to: number): [string, string][] {
  const hit = (lvl: number): boolean => lvl > from && lvl <= to;
  return [
    ...Object.entries(CROPS).filter(([, d]) => hit(d.level)).map(([id, d]): [string, string] => [id, d.name]),
    ...Object.entries(ANIMALS).filter(([, d]) => hit(d.level)).map(([id, d]): [string, string] => [`${id}-0`, d.name]),
    ...Object.entries(DECOS).filter(([, d]) => hit(d.level)).map(([id, d]): [string, string] => [id, d.name]),
  ];
}

function unlockTile(key: string, name: string): HTMLElement {
  const tile = el('li', 'fi-unlock');
  const img = key in CROPS ? itemIcon(key, 'fi-icon-l') : el('img', 'fi-unlock-img');
  if (img instanceof HTMLImageElement && !(key in CROPS)) { img.src = spriteUrl(key); img.alt = ''; }
  tile.append(img, el('span', '', name));
  return tile;
}

function renderLevelUp(body: HTMLElement, from: number, to: number, close: () => void): void {
  let coins = 0;
  for (let n = from + 1; n <= to; n++) coins += levelReward(n);
  const head = el('div', 'fi-lvl-hero');
  head.append(svg('star', 'fi-lvl-star'), el('span', 'fi-lvl-num fi-num', String(to)));
  const gift = el('div', 'fi-lvl-gift');
  gift.append(el('span', '', 'Belohnung:'), itemIcon('coin', 'fi-icon-m'), el('b', 'fi-num', `+${fmt(coins)}`));
  body.append(head, el('p', 'fi-lvl-title', `Stufe ${to}!`), gift);
  const list = unlocks(from, to);
  if (list.length) {
    const ul = el('ul', 'fi-unlocks');
    for (const [key, name] of list) ul.append(unlockTile(key, name));
    body.append(el('p', 'fi-hint', 'Neu freigeschaltet:'), ul);
  }
  body.append(button('fi-btn-green fi-btn-wide', ['Weiter'], close));
}

/** Beobachtet die Stufe und feiert jeden Aufstieg. */
export function mountLevelUp(ctx: Ctx, panels: Panels): void {
  let prev = ctx.store.state.level;
  ctx.store.subscribe((s: GameState) => {
    const from = prev;
    prev = s.level;
    if (s.level <= from) return;
    panels.open({ id: 'levelup', title: 'Stufenaufstieg', cls: 'fi-panel-celebrate',
      render: (body) => renderLevelUp(body, from, s.level, panels.close) });
  });
}

const WELCOME = [
  'Tippe auf ein leeres Beet und wähle eine Saat.',
  'Ist die Pflanze reif, tippe sie an, um zu ernten.',
  'Füttere das Huhn mit Weizen – kurz darauf legt es ein Ei.',
  'Liefere Waren an der Auftragstafel und verdiene Münzen und Erfahrung.',
];

export function showWelcome(panels: Panels): void {
  if (localStorage.getItem(WELCOME_KEY)) return;
  localStorage.setItem(WELCOME_KEY, '1');
  panels.open({ id: 'welcome', title: 'Willkommen auf deiner Farm!', cls: 'fi-panel-welcome', render: (body) => {
    const ol = el('ol', 'fi-steps');
    for (const line of WELCOME) ol.append(el('li', '', line));
    body.append(ol, button('fi-btn-green fi-btn-wide', ['Los geht’s'], panels.close));
  } });
}

export function openSettings(ctx: Ctx, panels: Panels): void {
  let confirming = false;
  const render = (body: HTMLElement): void => {
    body.append(el('p', 'fi-hint', 'Der Spielstand wird automatisch in diesem Browser gespeichert.'));
    const row = el('div', 'fi-settings-row');
    const redraw = (): void => { body.replaceChildren(); render(body); };
    if (!confirming) row.append(button('fi-btn-red', ['Spiel zurücksetzen'], () => { confirming = true; redraw(); }));
    else {
      row.append(el('p', 'fi-warn', 'Wirklich? Der ganze Fortschritt geht verloren.'),
        button('fi-btn-ghost', ['Abbrechen'], () => { confirming = false; redraw(); }),
        button('fi-btn-red', ['Ja, neu beginnen'], () => { panels.close(); ctx.store.reset(); }));
    }
    body.append(row);
  };
  panels.open({ id: 'settings', title: 'Einstellungen', cls: 'fi-panel-settings', render });
}
