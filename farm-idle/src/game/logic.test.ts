/** Regel-Tests: node --test src/game/*.test.ts (Node ≥ 23 führt TypeScript direkt aus). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANIMALS, CROPS, xpForLevel } from './config.ts';
import { buy, canPlace, deliver, harvest, plant, statusOf, tapAnimal } from './logic.ts';
import { newGame } from './newGame.ts';
import { Store } from './store.ts';
import { toCell, toWorld } from './iso.ts';

const rnd = () => 0.3;
const bedId = (s: ReturnType<typeof newGame>) => s.objects.find((o) => o.kind === 'bed' && !o.crop)!.id;

test('Weizen säen, wachsen, ernten: Münzen runter, Lager und XP rauf', () => {
  const s = newGame(rnd);
  const id = bedId(s);
  assert.equal(plant(s, id, 'wheat', 0).ok, true);
  assert.equal(s.coins, 120 - CROPS.wheat.seedCost);
  const bed = s.objects.find((o) => o.id === id)!;
  assert.equal(statusOf(bed, 1000).stage, 1);
  assert.equal(harvest(s, id, 1000).ok, false);
  assert.equal(harvest(s, id, CROPS.wheat.seconds * 1000).ok, true);
  assert.equal(s.storage.wheat, 4 + CROPS.wheat.yield);
  assert.equal(s.xp, CROPS.wheat.xp);
});

test('Karotte ist auf Stufe 1 gesperrt', () => {
  const s = newGame(rnd);
  const r = plant(s, bedId(s), 'carrot', 0);
  assert.equal(r.ok, false);
});

test('Huhn: füttern kostet Weizen, nach Ablauf Ei einsammeln', () => {
  const s = newGame(rnd);
  const hen = s.objects.find((o) => o.type === 'chicken')!;
  assert.equal(tapAnimal(s, hen.id, 0).ok, true);
  assert.equal(s.storage.wheat, 4 - ANIMALS.chicken.feedAmount);
  assert.equal(tapAnimal(s, hen.id, 1000).ok, false);
  assert.equal(tapAnimal(s, hen.id, ANIMALS.chicken.seconds * 1000).ok, true);
  assert.equal(s.storage.egg, 1);
});

test('Platzieren: keine Überschneidung, nicht außerhalb der Farm', () => {
  const s = newGame(rnd);
  assert.equal(canPlace(s, 'bed', 'bed', 1, 1), false); // Scheune
  assert.equal(canPlace(s, 'bed', 'bed', s.farmSize, 0), false);
  assert.equal(buy(s, 'bed', 'bed', 0, 13).ok, true);
});

test('Auftrag liefern zahlt aus und füllt nach', () => {
  const s = newGame(rnd);
  const order = s.orders[0];
  for (const [k, n] of Object.entries(order.wants)) s.storage[k as 'wheat'] = n;
  const coins = s.coins;
  assert.equal(deliver(s, order.id, rnd).ok, true);
  assert.equal(s.coins, coins + order.coins);
  assert.equal(s.orders.length, 3);
});

test('Stufenkurve steigt und Iso-Umrechnung ist umkehrbar', () => {
  assert.ok(xpForLevel(3) > xpForLevel(2));
  const w = toWorld(3.5, 7.25);
  const c = toCell(w.x, w.y);
  assert.ok(Math.abs(c.x - 3.5) < 1e-9 && Math.abs(c.y - 7.25) < 1e-9);
});

test('Store rollt fehlgeschlagene Aktionen zurück und speichert erfolgreiche', () => {
  const mem = new Map<string, string>();
  const slot = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k) };
  const store = new Store(slot);
  const before = store.state.coins;
  store.run((s) => { s.coins = 0; return { ok: false, reason: 'x' }; });
  assert.equal(store.state.coins, before);
  store.run((s) => { s.coins += 1; return { ok: true }; });
  assert.equal(new Store(slot).state.coins, before + 1);
});
