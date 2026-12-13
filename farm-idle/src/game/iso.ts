/**
 * Iso-Mathematik: logische Zellen ↔ Welt-Pixel (1×). Eine Zelle = 64×32 px Bodenraute.
 * +x (Zelle) → (+32, +16) px, +y → (+32, −16) px. Bildschirm links = −x/−y, vorne (unten) = +x/−y.
 */
export const CELL_W = 64;
export const CELL_H = 32;

/** Weltpunkt eines Zellpunkts (darf gebrochen sein, z. B. Mitte einer Grundfläche). */
export function toWorld(x: number, y: number): { x: number; y: number } {
  return { x: (x + y) * (CELL_W / 2), y: (x - y) * (CELL_H / 2) };
}

/** Zellpunkt eines Weltpunkts (gebrochen); Math.floor ergibt die Zelle. */
export function toCell(wx: number, wy: number): { x: number; y: number } {
  const a = wx / (CELL_W / 2);
  const b = wy / (CELL_H / 2);
  return { x: (a + b) / 2, y: (a - b) / 2 };
}

/** Zeichentiefe: weiter vorne (größeres x − y) = später zeichnen. Bodenobjekte nutzen eine eigene Ebene. */
export function depthOf(x: number, y: number): number {
  return (x - y) * 10 + 10000;
}
