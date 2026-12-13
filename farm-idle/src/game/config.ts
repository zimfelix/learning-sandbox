/**
 * Spieldaten (Balancing): Pflanzen, Tiere, Deko, Gebäude, Stufen. Nur Daten, keine Logik.
 * Zeiten in Sekunden, absichtlich kurz, damit das Spiel im Browser schnell erlebbar ist.
 */
import type { AnimalId, BuildingId, CropId, DecoId, ItemId } from './types.ts';

export interface CropDef { name: string; seedCost: number; seconds: number; yield: number; xp: number; level: number }
export interface AnimalDef {
  name: string; cost: number; feed: CropId; feedAmount: number; product: ItemId; seconds: number; xp: number;
  level: number; base: 'base-large' | 'base-small'; size: number;
}
export interface DecoDef { name: string; cost: number; xp: number; level: number; w: number; h: number }
export interface ItemDef { name: string; sell: number }

export const CROPS: Record<CropId, CropDef> = {
  wheat: { name: 'Weizen', seedCost: 4, seconds: 20, yield: 2, xp: 1, level: 1 },
  carrot: { name: 'Karotte', seedCost: 10, seconds: 60, yield: 2, xp: 3, level: 2 },
  corn: { name: 'Mais', seedCost: 18, seconds: 150, yield: 2, xp: 6, level: 4 },
};

export const ANIMALS: Record<AnimalId, AnimalDef> = {
  chicken: { name: 'Huhn', cost: 50, feed: 'wheat', feedAmount: 1, product: 'egg', seconds: 30, xp: 2, level: 1,
    base: 'base-small', size: 2 },
  cow: { name: 'Kuh', cost: 180, feed: 'wheat', feedAmount: 2, product: 'milk', seconds: 75, xp: 4, level: 3,
    base: 'base-large', size: 3 },
  sheep: { name: 'Schaf', cost: 320, feed: 'carrot', feedAmount: 2, product: 'wool', seconds: 120, xp: 6, level: 5,
    base: 'base-large', size: 3 },
  pig: { name: 'Schwein', cost: 500, feed: 'corn', feedAmount: 2, product: 'truffle', seconds: 180, xp: 9, level: 7,
    base: 'base-large', size: 3 },
};

export const ITEMS: Record<ItemId, ItemDef> = {
  wheat: { name: 'Weizen', sell: 3 },
  carrot: { name: 'Karotte', sell: 8 },
  corn: { name: 'Mais', sell: 15 },
  egg: { name: 'Ei', sell: 12 },
  milk: { name: 'Milch', sell: 30 },
  wool: { name: 'Wolle', sell: 50 },
  truffle: { name: 'Trüffel', sell: 85 },
};

export const DECOS: Record<DecoId, DecoDef> = {
  'flowers-yellow': { name: 'Gelbe Blumen', cost: 15, xp: 1, level: 1, w: 1, h: 1 },
  'flowers-pink': { name: 'Rosa Blumen', cost: 15, xp: 1, level: 1, w: 1, h: 1 },
  bush: { name: 'Busch', cost: 30, xp: 2, level: 2, w: 1, h: 1 },
  'bush-flower': { name: 'Blütenbusch', cost: 45, xp: 3, level: 3, w: 1, h: 1 },
  'fence-a': { name: 'Zaun (↘)', cost: 10, xp: 1, level: 2, w: 2, h: 1 },
  'fence-b': { name: 'Zaun (↗)', cost: 10, xp: 1, level: 2, w: 1, h: 2 },
  'tree-round': { name: 'Apfelbaum', cost: 80, xp: 5, level: 3, w: 2, h: 2 },
  'tree-pine': { name: 'Tanne', cost: 70, xp: 4, level: 4, w: 2, h: 2 },
  pond: { name: 'Teich', cost: 150, xp: 8, level: 5, w: 3, h: 3 },
};

/** Gebäude werden nicht gekauft, sondern stehen fest; der Spieler kann sie verschieben. */
export const BUILDINGS: Record<BuildingId, { name: string; w: number; h: number }> = {
  barn: { name: 'Scheune (Lager)', w: 3, h: 4 },
  board: { name: 'Auftragstafel', w: 2, h: 1 },
};

export const BED = { baseCost: 20, costStep: 5, xp: 1 };
export const STORAGE = { base: 50, perLevel: 25, upgradeCost: (lvl: number) => 150 * lvl * lvl };
export const EXPAND = { step: 4, max: 30, cost: (size: number) => 40 * size * size, level: (size: number) => size / 4 };
export const ORDERS = { slots: 3, bonus: 1.6 };

/** Benötigte Gesamt-XP, um Stufe n zu erreichen (Stufe 1 = 0 XP). */
export const xpForLevel = (n: number): number => (n <= 1 ? 0 : Math.round(15 * Math.pow(n - 1, 1.7)));
export const levelReward = (n: number): number => 25 * n;
