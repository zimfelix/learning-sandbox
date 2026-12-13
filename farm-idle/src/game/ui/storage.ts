/**
 * Lager-Panel: Kapazitätsbalken, Raster der Waren (Icon, Anzahl, Preis, verkaufen), Lager ausbauen.
 */
import { ITEMS, STORAGE } from '../config.ts';
import { sell, storageCap, storageUsed, upgradeStorage } from '../logic.ts';
import type { GameState, ItemId } from '../types.ts';
import { act, button, el, fmt, itemIcon, type Ctx } from './dom.ts';
import type { Panels } from './panels.ts';

function capacityBar(s: GameState): HTMLElement {
  const used = storageUsed(s);
  const cap = storageCap(s);
  const box = el('div', 'fi-capacity');
  const bar = el('div', `fi-bar ${used >= cap ? 'fi-bar-full' : ''}`);
  const fill = el('div', 'fi-bar-fill');
  fill.style.width = `${Math.min(1, used / cap) * 100}%`;
  bar.append(fill, el('span', 'fi-bar-label fi-num', `${used} / ${cap}`));
  box.append(el('span', 'fi-capacity-title', 'Belegt'), bar);
  return box;
}

function itemCell(ctx: Ctx, item: ItemId, n: number): HTMLElement {
  const cell = el('article', 'fi-card fi-item');
  const pic = el('div', 'fi-item-pic');
  pic.append(itemIcon(item, 'fi-icon-l'), el('span', 'fi-item-count fi-num', `×${n}`));
  const price = el('div', 'fi-price');
  price.append(itemIcon('coin', 'fi-icon-s'), el('b', 'fi-num', `${ITEMS[item].sell}`), el('span', '', ' / Stück'));
  const one = button('fi-btn-gold fi-btn-small', ['1 verkaufen'], () => act(ctx, (s) => sell(s, item, 1)));
  const all = button('fi-btn-gold fi-btn-small', [`Alle (${fmt(n * ITEMS[item].sell)})`],
    () => act(ctx, (s) => sell(s, item, s.storage[item] ?? 0)));
  const actions = el('div', 'fi-item-actions');
  actions.append(one, all);
  cell.append(pic, el('h3', 'fi-card-name', ITEMS[item].name), price, actions);
  return cell;
}

function upgradeButton(ctx: Ctx, s: GameState): HTMLElement {
  const cost = STORAGE.upgradeCost(s.storageLevel);
  const b = button('fi-btn-wood fi-upgrade', [`Lager ausbauen (+${STORAGE.perLevel}) · `, itemIcon('coin', 'fi-icon-s'),
    el('b', 'fi-num', fmt(cost))], () => act(ctx, upgradeStorage));
  b.classList.toggle('fi-poor', s.coins < cost);
  return b;
}

export function renderStorage(ctx: Ctx, body: HTMLElement, s: GameState): void {
  body.append(capacityBar(s));
  const items = (Object.keys(ITEMS) as ItemId[]).filter((i) => (s.storage[i] ?? 0) > 0);
  const grid = el('div', 'fi-grid fi-item-grid');
  for (const item of items) grid.append(itemCell(ctx, item, s.storage[item] ?? 0));
  if (!items.length) grid.append(el('p', 'fi-empty', 'Das Lager ist leer. Ernte Beete und sammle Produkte ein.'));
  body.append(grid, upgradeButton(ctx, s));
}

export function openStorage(ctx: Ctx, panels: Panels): void {
  panels.open({ id: 'storage', title: 'Lager', cls: 'fi-panel-storage', render: (b, s) => renderStorage(ctx, b, s) });
}
