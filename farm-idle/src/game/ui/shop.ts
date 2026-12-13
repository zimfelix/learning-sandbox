/**
 * Shop-Panel mit Reitern: Felder, Tiere, Deko, Ausbau.
 * Kauf von Beet/Tier/Deko startet das Platzieren in der Welt (place:start); Ausbau wirkt sofort.
 */
import { ANIMALS, DECOS, EXPAND, ITEMS, STORAGE } from '../config.ts';
import { bedCost, expand, storageCap, upgradeStorage } from '../logic.ts';
import type { AnimalId, DecoId, GameState, Kind } from '../types.ts';
import { act, button, el, fmt, itemIcon, spriteUrl, svg, type Ctx } from './dom.ts';
import type { Panels } from './panels.ts';

type Tab = 'beds' | 'animals' | 'deco' | 'build';
const TABS: [Tab, string][] = [['beds', 'Felder'], ['animals', 'Tiere'], ['deco', 'Deko'], ['build', 'Ausbau']];

interface Offer { name: string; img: string; cost: number; level: number; note: string; buy: () => void; max?: boolean }

let tab: Tab = 'beds';

function placeOffer(ctx: Ctx, panels: Panels, kind: Kind, type: string): () => void {
  return () => {
    panels.close();
    ctx.bus.emit('place:start', { kind, type });
  };
}

function offersFor(ctx: Ctx, panels: Panels, s: GameState): Offer[] {
  if (tab === 'beds') return [{ name: 'Beet', img: spriteUrl('field-empty'), cost: bedCost(s), level: 1,
    note: 'Für Weizen, Karotten und Mais', buy: placeOffer(ctx, panels, 'bed', 'bed') }];
  if (tab === 'animals') return (Object.keys(ANIMALS) as AnimalId[]).map((id) => {
    const a = ANIMALS[id];
    return { name: a.name, img: spriteUrl(`${id}-0`), cost: a.cost, level: a.level,
      note: `frisst ${ITEMS[a.feed].name} · gibt ${ITEMS[a.product].name}`, buy: placeOffer(ctx, panels, 'animal', id) };
  });
  if (tab === 'deco') return (Object.keys(DECOS) as DecoId[]).map((id) => {
    const d = DECOS[id];
    return { name: d.name, img: spriteUrl(id), cost: d.cost, level: d.level, note: `+${d.xp} XP · ${d.w}×${d.h} Felder`,
      buy: placeOffer(ctx, panels, 'deco', id) };
  });
  return buildOffers(ctx, s);
}

function buildOffers(ctx: Ctx, s: GameState): Offer[] {
  const size = s.farmSize;
  const atMax = size >= EXPAND.max;
  return [
    { name: 'Farm erweitern', img: spriteUrl('grass'), cost: EXPAND.cost(size), level: Math.ceil(EXPAND.level(size)),
      note: atMax ? 'Die Farm ist maximal groß.' : `${size}×${size} → ${size + EXPAND.step}×${size + EXPAND.step} Felder`,
      buy: () => act(ctx, expand), max: atMax },
    { name: 'Lager vergrößern', img: spriteUrl('barn'), cost: STORAGE.upgradeCost(s.storageLevel), level: 1,
      note: `Platz ${storageCap(s)} → ${storageCap(s) + STORAGE.perLevel}`, buy: () => act(ctx, upgradeStorage) },
  ];
}

function priceTag(o: Offer, locked: boolean): HTMLElement {
  const tag = el('div', 'fi-price');
  if (locked) tag.append(svg('lock', 'fi-svg fi-svg-s'), el('b', '', `ab Stufe ${o.level}`));
  else tag.append(itemIcon('coin', 'fi-icon-s'), el('b', 'fi-num', fmt(o.cost)));
  return tag;
}

function offerCard(o: Offer, s: GameState): HTMLElement {
  const locked = s.level < o.level;
  const poor = !locked && s.coins < o.cost;
  const card = el('article', `fi-card fi-offer${locked ? ' fi-locked' : ''}${poor ? ' fi-poor' : ''}`);
  const pic = el('div', 'fi-offer-pic');
  const img = el('img');
  img.src = o.img;
  img.alt = '';
  img.draggable = false;
  pic.append(img);
  const label = o.max ? 'Maximal' : locked ? 'Gesperrt' : poor ? 'Zu teuer' : 'Kaufen';
  const buy = button('fi-btn-green fi-btn-small', [label], o.buy);
  buy.disabled = locked || poor || !!o.max;
  card.append(pic, el('h3', 'fi-card-name', o.name), el('p', 'fi-card-note', o.note), priceTag(o, locked), buy);
  return card;
}

function tabBar(redraw: () => void): HTMLElement {
  const bar = el('div', 'fi-tabs');
  bar.setAttribute('role', 'tablist');
  for (const [id, label] of TABS) {
    const b = button(`fi-tab${tab === id ? ' fi-active' : ''}`, [label], () => { tab = id; redraw(); });
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(tab === id));
    bar.append(b);
  }
  return bar;
}

export function openShop(ctx: Ctx, panels: Panels): void {
  const render = (body: HTMLElement, s: GameState): void => {
    const redraw = (): void => { body.replaceChildren(); render(body, ctx.store.state); body.scrollTop = 0; };
    const grid = el('div', 'fi-grid fi-offer-grid');
    for (const o of offersFor(ctx, panels, s)) grid.append(offerCard(o, s));
    body.append(tabBar(redraw), grid);
  };
  panels.open({ id: 'shop', title: 'Shop', cls: 'fi-panel-shop', render });
}
