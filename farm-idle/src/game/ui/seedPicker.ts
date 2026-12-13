/**
 * Saatwahl: kleines Popup nahe dem angetippten Beet ('bed:choose'). Klick auf eine Saat → plant.
 * Klick daneben oder Esc schließt.
 */
import { CROPS } from '../config.ts';
import { plant } from '../logic.ts';
import type { CropId, GameState } from '../types.ts';
import { act, button, el, fmtTime, itemIcon, svg, type Ctx } from './dom.ts';

export interface SeedPicker { close: () => boolean }

function seedRow(ctx: Ctx, s: GameState, id: number, crop: CropId, done: () => void): HTMLElement {
  const c = CROPS[crop];
  const locked = s.level < c.level;
  const poor = !locked && s.coins < c.seedCost;
  const info = el('span', 'fi-seed-info');
  const meta = el('span', 'fi-seed-meta');
  meta.append(itemIcon('coin', 'fi-icon-xs'), el('b', 'fi-num', String(c.seedCost)), svg('clock', 'fi-svg fi-svg-xs'),
    el('span', '', fmtTime(c.seconds)));
  info.append(el('span', 'fi-seed-name', c.name), locked ? el('span', 'fi-seed-lock', `ab Stufe ${c.level}`) : meta);
  const cls = `fi-seed${s.lastSeed === crop ? ' fi-last' : ''}${locked ? ' fi-locked' : ''}${poor ? ' fi-poor' : ''}`;
  const b = button(cls, [itemIcon(crop, 'fi-icon-l'), info], () => {
    if (act(ctx, (st) => plant(st, id, crop, Date.now()))) done();
  });
  b.disabled = locked;
  if (poor) b.title = 'Nicht genug Münzen';
  return b;
}

/** Popup im Fenster halten: bevorzugt über dem Punkt, sonst darunter. */
function position(pop: HTMLElement, x: number, y: number): void {
  const r = { width: pop.offsetWidth, height: pop.offsetHeight }; // ohne Skalierung der Einblend-Animation
  const m = 8;
  const left = Math.min(Math.max(m, x - r.width / 2), window.innerWidth - r.width - m);
  const above = y - r.height - 24;
  const top = above >= m ? above : Math.min(y + 24, window.innerHeight - r.height - m);
  pop.style.left = `${left}px`;
  pop.style.top = `${Math.max(m, top)}px`;
}

export function mountSeedPicker(ctx: Ctx, beforeOpen: () => void): SeedPicker {
  let pop: HTMLElement | null = null;
  const onOutside = (e: PointerEvent): void => { if (pop && !pop.contains(e.target as Node)) close(); };
  const close = (): boolean => {
    if (!pop) return false;
    pop.remove();
    pop = null;
    document.removeEventListener('pointerdown', onOutside, true);
    return true;
  };
  ctx.bus.on('bed:choose', ({ id, screenX, screenY }) => {
    close();
    beforeOpen();
    pop = el('div', 'fi-seedpop');
    pop.append(el('div', 'fi-seedpop-title', 'Was säen?'));
    for (const crop of Object.keys(CROPS) as CropId[]) pop.append(seedRow(ctx, ctx.store.state, id, crop, close));
    ctx.root.append(pop);
    position(pop, screenX, screenY);
    const mine = pop;
    // erst nach dem auslösenden Klick lauschen, sonst schließt das Popup sofort wieder
    setTimeout(() => { if (pop === mine) document.addEventListener('pointerdown', onOutside, true); }, 0);
  });
  return { close };
}
