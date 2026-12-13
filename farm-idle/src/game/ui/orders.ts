/**
 * Aufträge-Panel: bis zu drei Karten mit Waren (vorhanden/benötigt), Belohnung, Liefern und Verwerfen.
 */
import { ITEMS } from '../config.ts';
import { deliver, discardOrder } from '../logic.ts';
import type { GameState, ItemId, Order } from '../types.ts';
import { act, button, el, fmt, itemIcon, type Ctx } from './dom.ts';
import type { Panels } from './panels.ts';

const wantsOf = (o: Order): [ItemId, number][] => Object.entries(o.wants) as [ItemId, number][];

export const canDeliver = (s: GameState, o: Order): boolean =>
  wantsOf(o).every(([item, n]) => (s.storage[item] ?? 0) >= n);

export const deliverableCount = (s: GameState): number => s.orders.filter((o) => canDeliver(s, o)).length;

function wantRow(s: GameState, item: ItemId, need: number): HTMLElement {
  const have = s.storage[item] ?? 0;
  const row = el('li', `fi-want ${have >= need ? 'fi-ok' : 'fi-miss'}`);
  row.append(itemIcon(item), el('span', 'fi-want-name', ITEMS[item].name),
    el('span', 'fi-want-count fi-num', `${Math.min(have, need)}/${need}`));
  return row;
}

function reward(o: Order): HTMLElement {
  const box = el('div', 'fi-reward');
  const coins = el('span', 'fi-reward-item');
  coins.append(itemIcon('coin', 'fi-icon-s'), el('b', 'fi-num', fmt(o.coins)));
  const xp = el('span', 'fi-reward-item');
  xp.append(itemIcon('star', 'fi-icon-s'), el('b', 'fi-num', `${o.xp} XP`));
  box.append(coins, xp);
  return box;
}

function orderCard(ctx: Ctx, s: GameState, o: Order): HTMLElement {
  const ready = canDeliver(s, o);
  const card = el('article', `fi-card fi-order ${ready ? 'fi-ready' : ''}`);
  const list = el('ul', 'fi-wants');
  for (const [item, n] of wantsOf(o)) list.append(wantRow(s, item, n));
  const send = button('fi-btn-green', ['Liefern'], () => act(ctx, (st) => deliver(st, o.id, Math.random)));
  send.disabled = !ready;
  const drop = button('fi-btn-ghost fi-btn-small', ['Verwerfen'], () =>
    act(ctx, (st) => discardOrder(st, o.id, Math.random)));
  drop.title = 'Auftrag verwerfen und einen neuen bekommen';
  const actions = el('div', 'fi-order-actions');
  actions.append(drop, send);
  card.append(list, reward(o), actions);
  return card;
}

export function openOrders(ctx: Ctx, panels: Panels): void {
  panels.open({
    id: 'orders', title: 'Aufträge', cls: 'fi-panel-orders',
    render: (body, s) => {
      body.append(el('p', 'fi-hint', `Erledigte Aufträge: ${s.ordersDone}`));
      const grid = el('div', 'fi-order-grid');
      for (const o of s.orders) grid.append(orderCard(ctx, s, o));
      body.append(grid);
    },
  });
}
