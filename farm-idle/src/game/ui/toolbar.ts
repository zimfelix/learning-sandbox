/**
 * Werkzeugleiste unten rechts (Shop, Lager, Verschieben, Zoom, Zentrieren, Einstellungen)
 * und Seitenleiste links (Aufträge mit Zähler der lieferbaren Aufträge).
 */
import type { GameState } from '../types.ts';
import { button, el, svg, type Ctx } from './dom.ts';
import { deliverableCount } from './orders.ts';

export interface Openers {
  shop: () => void;
  storage: () => void;
  orders: () => void;
  settings: () => void;
}

function toolButton(icon: Parameters<typeof svg>[0], label: string, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = button(`fi-tool ${cls}`, [svg(icon), el('span', 'fi-tool-label', label)], onClick);
  b.title = label;
  b.setAttribute('aria-label', label);
  return b;
}

function moveToggle(ctx: Ctx): HTMLButtonElement {
  let on = false;
  const set = (value: boolean): void => {
    on = value;
    b.classList.toggle('fi-active', on);
    b.setAttribute('aria-pressed', String(on));
  };
  const b = toolButton('move', 'Verschieben', () => {
    set(!on);
    ctx.bus.emit('move:toggle', { on });
  });
  ctx.bus.on('mode:changed', ({ mode }) => set(mode === 'move'));
  return b;
}

export function mountToolbar(ctx: Ctx, open: Openers): void {
  const bar = el('nav', 'fi-toolbar');
  const zoom = el('div', 'fi-zoom');
  zoom.append(
    toolButton('plus', 'Hineinzoomen', () => ctx.bus.emit('camera:zoom', { delta: 1 }), 'fi-tool-s'),
    toolButton('minus', 'Herauszoomen', () => ctx.bus.emit('camera:zoom', { delta: -1 }), 'fi-tool-s'),
  );
  bar.append(
    toolButton('shop', 'Shop', open.shop, 'fi-tool-main'),
    toolButton('barn', 'Lager', open.storage),
    moveToggle(ctx),
    zoom,
    toolButton('home', 'Farm zentrieren', () => ctx.bus.emit('camera:home', {})),
    toolButton('gear', 'Einstellungen', open.settings),
  );
  ctx.root.append(bar);
}

export function mountSidebar(ctx: Ctx, openOrders: () => void): void {
  const side = el('nav', 'fi-sidebar');
  const badge = el('span', 'fi-badge');
  const b = toolButton('orders', 'Aufträge', openOrders, 'fi-tool-orders');
  b.append(badge);
  side.append(b);
  ctx.root.append(side);
  const update = (s: GameState): void => {
    const n = deliverableCount(s);
    badge.textContent = String(n);
    badge.hidden = n === 0;
    b.classList.toggle('fi-ready', n > 0);
  };
  ctx.store.subscribe(update);
  update(ctx.store.state);
}
