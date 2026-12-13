/**
 * Geometrie und Zeichenebenen der Welt: wo ein Objekt steht und in welcher Tiefe es gezeichnet wird.
 *
 *   Ebenen (Phaser-Tiefe):  Gras 0 → Schatten/Saum 1–3 → Boden (Beete, Basen) ~1000
 *                           → Objekte depthOf ~10000 → Anzeigen 20000+ → Geist 40000+ → Effekte 60000
 */
import Phaser from 'phaser';
import { ANIMALS, BUILDINGS, DECOS } from '../config.ts';
import { depthOf, toWorld } from '../iso.ts';
import { footprint } from '../logic.ts';
import type { AnimalId, BuildingId, DecoId, Kind, Placed } from '../types.ts';

export const DEPTH = { grass: 0, shade: 1, tuft: 2, overlay: 20000, ghost: 40000, fx: 60000 };

/** Bodenebene: unter allen stehenden Objekten, untereinander vorne über hinten. */
export const groundDepth = (cx: number, cy: number): number => depthOf(cx, cy) - 9000;

/** Tier-Fußpunkt und Plattform-Mitte relativ zur Basis-Mitte, in Zellen (tools/blender/bases.py). */
export const ANIMAL_SPOT = { 'base-large': { x: -0.3, y: 0.3 }, 'base-small': { x: -0.3, y: 0.3 } };
export const PRODUCT_SPOT = { 'base-large': { x: 1.0, y: -0.5 }, 'base-small': { x: 0.5, y: -0.5 } };
/** Oberkante der Plattform-Bretter (bases.py PLATFORM_TOP) in Welt-Pixeln. */
export const PLATFORM_LIFT = 4.5;

/** Mitte der Grundfläche in Zellen. */
export function centerCell(kind: Kind, type: string, x: number, y: number): { x: number; y: number } {
  const f = footprint(kind, type);
  return { x: x + f.w / 2, y: y + f.h / 2 };
}

export function centerOf(o: Pick<Placed, 'kind' | 'type' | 'x' | 'y'>): { x: number; y: number } {
  const c = centerCell(o.kind, o.type, o.x, o.y);
  return toWorld(c.x, c.y);
}

/** Anzeigename eines Objekts (für Modus-Label und Deko-Hinweis). */
export function nameOf(kind: Kind, type: string): string {
  if (kind === 'bed') return 'Beet';
  if (kind === 'animal') return ANIMALS[type as AnimalId]?.name ?? type;
  if (kind === 'deco') return DECOS[type as DecoId]?.name ?? type;
  return BUILDINGS[type as BuildingId]?.name ?? type;
}

/** Restzeit als mm:ss. */
export function formatMs(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Deterministischer Zufall (mulberry32): gleicher Seed → gleiche Folge. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Punktliste für Graphics.fillPoints/strokePoints (erwartet Vector2). */
export const vectors = (pts: { x: number; y: number }[]): Phaser.Math.Vector2[] =>
  pts.map((p) => new Phaser.Math.Vector2(p.x, p.y));
