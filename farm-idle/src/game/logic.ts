/**
 * Spielregeln als reine Funktionen: bekommen den Zustand und die Uhrzeit, ändern den Zustand, geben ein Result.
 * Keine Grafik, kein DOM, kein Zufall ohne Parameter: dadurch mit `npm test` direkt prüfbar.
 */
import { ANIMALS, BED, BUILDINGS, CROPS, DECOS, EXPAND, ITEMS, ORDERS, STORAGE, levelReward, xpForLevel }
  from './config.ts';
import type { AnimalId, BuildingId, CropId, DecoId, GameState, ItemId, Kind, Order, Placed, Result, Status }
  from './types.ts';

const fail = (reason: string): Result => ({ ok: false, reason });
const done = (message?: string): Result => ({ ok: true, message });

export function footprint(kind: Kind, type: string): { w: number; h: number } {
  if (kind === 'bed') return { w: 1, h: 1 };
  if (kind === 'animal') { const s = ANIMALS[type as AnimalId].size; return { w: s, h: s }; }
  if (kind === 'deco') return DECOS[type as DecoId];
  return BUILDINGS[type as BuildingId];
}

function overlaps(a: Placed, x: number, y: number, w: number, h: number): boolean {
  const f = footprint(a.kind, a.type);
  return a.x < x + w && x < a.x + f.w && a.y < y + h && y < a.y + f.h;
}

/** Passt ein Objekt an (x, y)? Innerhalb der Farm und ohne Überschneidung (ignoreId = das verschobene Objekt). */
export function canPlace(s: GameState, kind: Kind, type: string, x: number, y: number, ignoreId = -1): boolean {
  const { w, h } = footprint(kind, type);
  if (x < 0 || y < 0 || x + w > s.farmSize || y + h > s.farmSize) return false;
  return !s.objects.some((o) => o.id !== ignoreId && overlaps(o, x, y, w, h));
}

export function objectAt(s: GameState, x: number, y: number): Placed | undefined {
  return s.objects.find((o) => overlaps(o, Math.floor(x), Math.floor(y), 1, 1));
}

export const storageUsed = (s: GameState): number => Object.values(s.storage).reduce((a, b) => a + (b ?? 0), 0);
export const storageCap = (s: GameState): number => STORAGE.base + STORAGE.perLevel * (s.storageLevel - 1);
export const bedCost = (s: GameState): number =>
  BED.baseCost + BED.costStep * s.objects.filter((o) => o.kind === 'bed').length;

/** XP gutschreiben; gibt die Anzahl neu erreichter Stufen zurück (Belohnung wird direkt ausgezahlt). */
export function addXp(s: GameState, amount: number): number {
  s.xp += amount;
  let gained = 0;
  while (s.xp >= xpForLevel(s.level + 1)) {
    s.level += 1;
    s.coins += levelReward(s.level);
    gained += 1;
  }
  return gained;
}

function addItem(s: GameState, item: ItemId, n: number): boolean {
  if (storageUsed(s) + n > storageCap(s)) return false;
  s.storage[item] = (s.storage[item] ?? 0) + n;
  return true;
}

function bedStatus(o: Placed, now: number): Status {
  if (!o.crop || o.plantedAt === undefined) return { phase: 'empty', stage: 0, remainingMs: 0, progress: 0 };
  const total = CROPS[o.crop].seconds * 1000;
  const progress = Math.min(1, (now - o.plantedAt) / total);
  if (progress >= 1) return { phase: 'ready', stage: 3, remainingMs: 0, progress: 1 };
  return { phase: 'growing', stage: progress < 0.5 ? 1 : 2, remainingMs: total - (now - o.plantedAt), progress };
}

function animalStatus(o: Placed, now: number): Status {
  if (o.fedAt === undefined) return { phase: 'hungry', stage: 0, remainingMs: 0, progress: 0 };
  const total = ANIMALS[o.type as AnimalId].seconds * 1000;
  const progress = Math.min(1, (now - o.fedAt) / total);
  if (progress >= 1) return { phase: 'ready', stage: 0, remainingMs: 0, progress: 1 };
  return { phase: 'producing', stage: 0, remainingMs: total - (now - o.fedAt), progress };
}

export function statusOf(o: Placed, now: number): Status {
  if (o.kind === 'bed') return bedStatus(o, now);
  if (o.kind === 'animal') return animalStatus(o, now);
  return { phase: 'idle', stage: 0, remainingMs: 0, progress: 0 };
}

export function plant(s: GameState, id: number, crop: CropId, now: number): Result {
  const bed = s.objects.find((o) => o.id === id && o.kind === 'bed');
  const def = CROPS[crop];
  if (!bed || bed.crop) return fail('Das Beet ist nicht frei.');
  if (s.level < def.level) return fail(`${def.name} gibt es ab Stufe ${def.level}.`);
  if (s.coins < def.seedCost) return fail('Nicht genug Münzen.');
  s.coins -= def.seedCost;
  bed.crop = crop;
  bed.plantedAt = now;
  s.lastSeed = crop;
  return done();
}

export function harvest(s: GameState, id: number, now: number): Result {
  const bed = s.objects.find((o) => o.id === id && o.kind === 'bed');
  if (!bed || !bed.crop || statusOf(bed, now).phase !== 'ready') return fail('Noch nicht reif.');
  const def = CROPS[bed.crop];
  if (!addItem(s, bed.crop, def.yield)) return fail('Das Lager ist voll.');
  const levels = addXp(s, def.xp);
  const message = `+${def.yield} ${def.name}`;
  bed.crop = undefined;
  bed.plantedAt = undefined;
  return done(levels ? `${message} · Stufe ${s.level}!` : message);
}

/** Tier antippen: hungrig → füttern, fertig → Produkt einsammeln, sonst Hinweis. */
export function tapAnimal(s: GameState, id: number, now: number): Result {
  const a = s.objects.find((o) => o.id === id && o.kind === 'animal');
  if (!a) return fail('Kein Tier.');
  const def = ANIMALS[a.type as AnimalId];
  const phase = statusOf(a, now).phase;
  if (phase === 'producing') return fail(`${def.name} braucht noch etwas Zeit.`);
  if (phase === 'ready') {
    if (!addItem(s, def.product, 1)) return fail('Das Lager ist voll.');
    a.fedAt = undefined;
    const levels = addXp(s, def.xp);
    return done(`+1 ${ITEMS[def.product].name}${levels ? ` · Stufe ${s.level}!` : ''}`);
  }
  if ((s.storage[def.feed] ?? 0) < def.feedAmount) return fail(`Futter fehlt: ${def.feedAmount}× ${ITEMS[def.feed].name}`);
  s.storage[def.feed] = (s.storage[def.feed] ?? 0) - def.feedAmount;
  a.fedAt = now;
  return done(`${def.name} gefüttert`);
}

function priceOf(kind: Kind, type: string, s: GameState): { cost: number; level: number; xp: number } {
  if (kind === 'bed') return { cost: bedCost(s), level: 1, xp: BED.xp };
  if (kind === 'animal') { const d = ANIMALS[type as AnimalId]; return { cost: d.cost, level: d.level, xp: d.xp }; }
  if (kind === 'deco') { const d = DECOS[type as DecoId]; return { cost: d.cost, level: d.level, xp: d.xp }; }
  return { cost: Infinity, level: 99, xp: 0 };
}

export function buy(s: GameState, kind: Kind, type: string, x: number, y: number): Result {
  const price = priceOf(kind, type, s);
  if (s.level < price.level) return fail(`Ab Stufe ${price.level} verfügbar.`);
  if (s.coins < price.cost) return fail('Nicht genug Münzen.');
  if (!canPlace(s, kind, type, x, y)) return fail('Hier ist kein Platz.');
  s.coins -= price.cost;
  s.objects.push({ id: s.nextId++, kind, type, x, y });
  const levels = addXp(s, price.xp);
  return done(levels ? `Stufe ${s.level}!` : undefined);
}

export function shopPrice(s: GameState, kind: Kind, type: string): { cost: number; level: number } {
  return priceOf(kind, type, s);
}

export function move(s: GameState, id: number, x: number, y: number): Result {
  const o = s.objects.find((p) => p.id === id);
  if (!o) return fail('Objekt fehlt.');
  if (!canPlace(s, o.kind, o.type, x, y, id)) return fail('Hier ist kein Platz.');
  o.x = x;
  o.y = y;
  return done();
}

/** Deko und leere Beete können verkauft werden (halber Preis zurück). */
export function remove(s: GameState, id: number): Result {
  const o = s.objects.find((p) => p.id === id);
  if (!o || o.kind === 'building') return fail('Das kann nicht entfernt werden.');
  if (o.kind === 'bed' && o.crop) return fail('Erst ernten.');
  if (o.kind === 'animal' && o.fedAt !== undefined) return fail('Erst das Produkt abwarten.');
  s.objects = s.objects.filter((p) => p !== o);
  const refund = Math.floor(priceOf(o.kind, o.type, s).cost / 2);
  s.coins += refund;
  return done(`+${refund} Münzen`);
}

export function sell(s: GameState, item: ItemId, n: number): Result {
  const have = s.storage[item] ?? 0;
  if (n <= 0 || have < n) return fail('Nicht genug im Lager.');
  s.storage[item] = have - n;
  s.coins += ITEMS[item].sell * n;
  return done(`+${ITEMS[item].sell * n} Münzen`);
}

export function upgradeStorage(s: GameState): Result {
  const cost = STORAGE.upgradeCost(s.storageLevel);
  if (s.coins < cost) return fail('Nicht genug Münzen.');
  s.coins -= cost;
  s.storageLevel += 1;
  return done(`Lager fasst jetzt ${storageCap(s)}`);
}

export function expand(s: GameState): Result {
  if (s.farmSize >= EXPAND.max) return fail('Die Farm ist maximal groß.');
  const cost = EXPAND.cost(s.farmSize);
  if (s.level < EXPAND.level(s.farmSize)) return fail(`Ab Stufe ${EXPAND.level(s.farmSize)} möglich.`);
  if (s.coins < cost) return fail('Nicht genug Münzen.');
  s.coins -= cost;
  s.farmSize += EXPAND.step;
  return done('Die Farm ist gewachsen!');
}

/** Gegenstände, die der Spieler auf seiner Stufe herstellen kann (Basis für Aufträge). */
export function availableItems(s: GameState): ItemId[] {
  const crops = (Object.keys(CROPS) as CropId[]).filter((c) => CROPS[c].level <= s.level);
  const products = (Object.keys(ANIMALS) as AnimalId[])
    .filter((a) => s.objects.some((o) => o.kind === 'animal' && o.type === a)).map((a) => ANIMALS[a].product);
  return [...crops, ...products];
}

/** Neuer Auftrag aus 1–2 verfügbaren Waren; rnd liefert Zahlen in [0, 1). */
export function makeOrder(s: GameState, rnd: () => number): Order {
  const pool = availableItems(s);
  const wants: Partial<Record<ItemId, number>> = {};
  const kinds = Math.min(pool.length, 1 + Math.floor(rnd() * 2));
  for (let i = 0; i < kinds; i++) {
    const item = pool[Math.floor(rnd() * pool.length)];
    const base = ITEMS[item].sell >= 25 ? 1 : 2;
    wants[item] = (wants[item] ?? 0) + base + Math.floor(rnd() * (base + s.level / 2));
  }
  const value = Object.entries(wants).reduce((sum, [k, n]) => sum + ITEMS[k as ItemId].sell * (n ?? 0), 0);
  return { id: s.nextId++, wants, coins: Math.round(value * ORDERS.bonus), xp: Math.max(2, Math.round(value / 6)) };
}

export function fillOrders(s: GameState, rnd: () => number): void {
  while (s.orders.length < ORDERS.slots) s.orders.push(makeOrder(s, rnd));
}

export function deliver(s: GameState, orderId: number, rnd: () => number): Result {
  const order = s.orders.find((o) => o.id === orderId);
  if (!order) return fail('Auftrag fehlt.');
  const entries = Object.entries(order.wants) as [ItemId, number][];
  if (entries.some(([item, n]) => (s.storage[item] ?? 0) < n)) return fail('Es fehlen noch Waren.');
  for (const [item, n] of entries) s.storage[item] = (s.storage[item] ?? 0) - n;
  s.coins += order.coins;
  const levels = addXp(s, order.xp);
  s.ordersDone += 1;
  s.orders = s.orders.filter((o) => o !== order);
  fillOrders(s, rnd);
  return done(`+${order.coins} Münzen · +${order.xp} XP${levels ? ` · Stufe ${s.level}!` : ''}`);
}

export function discardOrder(s: GameState, orderId: number, rnd: () => number): Result {
  if (!s.orders.some((o) => o.id === orderId)) return fail('Auftrag fehlt.');
  s.orders = s.orders.filter((o) => o.id !== orderId);
  fillOrders(s, rnd);
  return done('Neuer Auftrag');
}
