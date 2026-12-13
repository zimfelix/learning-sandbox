/** Startzustand einer neuen Farm: Scheune, Auftragstafel, sechs Beete, ein Huhn, etwas Natur. */
import { fillOrders } from './logic.ts';
import type { GameState, Kind, Placed } from './types.ts';

const START: [Kind, string, number, number][] = [
  ['building', 'barn', 1, 1],
  ['building', 'board', 6, 1],
  ['bed', 'bed', 6, 5], ['bed', 'bed', 7, 5], ['bed', 'bed', 8, 5],
  ['bed', 'bed', 6, 6], ['bed', 'bed', 7, 6], ['bed', 'bed', 8, 6],
  ['animal', 'chicken', 2, 8],
  ['deco', 'tree-round', 3, 11], ['deco', 'flowers-yellow', 10, 9], ['deco', 'bush', 12, 12],
];

export function newGame(rnd: () => number = Math.random): GameState {
  const objects: Placed[] = START.map(([kind, type, x, y], i) => ({ id: i + 1, kind, type, x, y }));
  const s: GameState = {
    version: 1, coins: 120, xp: 0, level: 1, storage: { wheat: 4 }, storageLevel: 1,
    objects, nextId: objects.length + 1, farmSize: 14, orders: [], ordersDone: 0, lastSeed: 'wheat',
  };
  fillOrders(s, rnd);
  return s;
}
