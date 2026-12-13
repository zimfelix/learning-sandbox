/**
 * HUD oben: Stufen-Stern mit XP-Balken, Münzen (zählt bei Änderung), Lager-Füllstand (öffnet das Lager).
 */
import { xpForLevel } from '../config.ts';
import { storageCap, storageUsed } from '../logic.ts';
import type { GameState } from '../types.ts';
import { button, el, fmt, itemIcon, svg, type Ctx } from './dom.ts';

/** Zahl weich auf den Zielwert zählen lassen (ca. 0.5 s). */
function createCounter(node: HTMLElement): (target: number) => void {
  let shown = Number.NaN;
  let frame = 0;
  return (target) => {
    cancelAnimationFrame(frame);
    if (Number.isNaN(shown) || shown === target) { shown = target; node.textContent = fmt(target); return; }
    const from = shown;
    const start = performance.now();
    node.parentElement?.classList.remove('fi-up', 'fi-down');
    void node.offsetWidth; // Animation neu starten
    node.parentElement?.classList.add(target > from ? 'fi-up' : 'fi-down');
    const step = (now: number): void => {
      const t = Math.min(1, (now - start) / 500);
      shown = from + (target - from) * (1 - Math.pow(1 - t, 3));
      node.textContent = fmt(shown);
      if (t < 1) frame = requestAnimationFrame(step); else shown = target;
    };
    frame = requestAnimationFrame(step);
  };
}

function levelBlock(): { node: HTMLElement; update: (s: GameState) => void } {
  const node = el('div', 'fi-level');
  const badge = el('div', 'fi-level-badge');
  const num = el('span', 'fi-level-num');
  badge.append(svg('star', 'fi-level-star'), num);
  const bar = el('div', 'fi-xpbar');
  const fill = el('div', 'fi-xpbar-fill');
  const label = el('span', 'fi-xpbar-label');
  bar.append(fill, label);
  node.append(badge, bar);
  node.title = 'Stufe und Erfahrung';
  const update = (s: GameState): void => {
    const lo = xpForLevel(s.level);
    const hi = xpForLevel(s.level + 1);
    num.textContent = String(s.level);
    fill.style.width = `${Math.max(0, Math.min(1, (s.xp - lo) / (hi - lo))) * 100}%`;
    label.textContent = `${s.xp - lo} / ${hi - lo} XP`;
  };
  return { node, update };
}

export function mountHud(ctx: Ctx, openStorage: () => void): void {
  const hud = el('div', 'fi-hud');
  const level = levelBlock();
  const coins = el('div', 'fi-pill fi-coins');
  const coinNum = el('span', 'fi-num');
  coins.append(itemIcon('coin', 'fi-icon-s'), coinNum);
  coins.title = 'Münzen';
  const storeNum = el('span', 'fi-num');
  const storeBtn = button('fi-pill fi-storage-pill', [svg('barn', 'fi-svg fi-svg-s'), storeNum], openStorage);
  storeBtn.title = 'Lager öffnen';
  hud.append(level.node, coins, storeBtn);
  ctx.root.append(hud);
  const countTo = createCounter(coinNum);
  const update = (s: GameState): void => {
    level.update(s);
    countTo(s.coins);
    const used = storageUsed(s);
    const cap = storageCap(s);
    storeNum.textContent = `${used}/${cap}`;
    storeBtn.classList.toggle('fi-full', used >= cap);
  };
  ctx.store.subscribe(update);
  update(ctx.store.state);
}
