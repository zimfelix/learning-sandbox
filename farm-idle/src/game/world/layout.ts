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
import spots from './spots.json';

export const DEPTH = { grass: 0, variation: 0.5, shade: 1, tuft: 2, overlay: 20000, ghost: 40000, fx: 60000 };

/** Bodenebene: unter allen stehenden Objekten, untereinander vorne über hinten. */
export const groundDepth = (cx: number, cy: number): number => depthOf(cx, cy) - 9000;

/** Tier-Fußpunkt und Plattform-Mitte relativ zur Basis-Mitte, in Zellen (spots.json, auch von bases.py gelesen). */
export const ANIMAL_SPOT = spots.ANIMAL_SPOT;
export const PRODUCT_SPOT = spots.PRODUCT_SPOT;
/**
 * Oberkante der Plattform-Bretter in Welt-Pixeln (1×): Blender-Höhe z erscheint bei 30° Kamera-Neigung
 * auf dem Bildschirm als z · (128/√2 px pro Einheit) · cos 30°. 0.058 → 4.546, auf 0.1 px gerundet = 4.5.
 */
export const PLATFORM_LIFT = Math.round(spots.PLATFORM_TOP * (128 / Math.SQRT2) * Math.cos(Math.PI / 6) * 10) / 10;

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
