/**
 * Gemeinsame Datentypen des Spiels. Vertrag zwischen Regeln (logic.ts), Welt (world/) und Oberfläche (ui/).
 * Koordinaten sind immer logische Zellen (64×32 px Bodenraute bei 1×), nie Bildschirm-Pixel.
 */
export type CropId = 'wheat' | 'carrot' | 'corn';
export type ProductId = 'egg' | 'milk' | 'wool' | 'truffle';
export type ItemId = CropId | ProductId;
export type AnimalId = 'chicken' | 'cow' | 'sheep' | 'pig';
export type DecoId = 'tree-round' | 'tree-pine' | 'bush' | 'bush-flower' | 'flowers-pink' | 'flowers-yellow'
  | 'pond' | 'fence-a' | 'fence-b';
export type BuildingId = 'barn' | 'board';
export type Kind = 'bed' | 'animal' | 'deco' | 'building';

/** Ein Objekt auf der Farm. (x, y) = hintere Ecke der Grundfläche (kleinstes x und y). */
export interface Placed {
  id: number;
  kind: Kind;
  type: string; // 'bed' | AnimalId | DecoId | BuildingId
  x: number;
  y: number;
  crop?: CropId; // nur Beet: was wächst
  plantedAt?: number; // nur Beet: Zeitstempel (ms)
  fedAt?: number; // nur Tier: gefüttert um; Produkt fertig nach ANIMALS[type].seconds
}

export interface Order {
  id: number;
  wants: Partial<Record<ItemId, number>>;
  coins: number;
  xp: number;
}

export interface GameState {
  version: 1;
  coins: number;
  xp: number;
  level: number;
  storage: Partial<Record<ItemId, number>>;
  storageLevel: number;
  objects: Placed[];
  nextId: number;
  farmSize: number; // bebaubare Fläche: Zellen 0..farmSize-1 in x und y
  orders: Order[];
  ordersDone: number;
  lastSeed: CropId;
}

/** Ergebnis einer Spielaktion: ok oder Grund (deutscher Text für einen Hinweis). */
export type Result = { ok: true; message?: string } | { ok: false; reason: string };

/** Zustand eines Objekts zu einem Zeitpunkt, für Anzeige (Sprite-Stufe, Timer, Bereit-Symbol). */
export interface Status {
  phase: 'empty' | 'growing' | 'ready' | 'hungry' | 'producing' | 'idle';
  stage: number; // Beet: 0 leer, 1–3 Wachstumsstufe
  remainingMs: number; // bis fertig, 0 wenn nicht laufend
  progress: number; // 0..1
}
