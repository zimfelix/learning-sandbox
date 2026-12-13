/**
 * Boden: nahtlose Grasfläche mit großflächiger Variation (variation.ts), abgedunkeltes Außen, Saum aus hohem Gras an der Farmkante, Atmosphäre.
 * Das Zellraster bleibt unsichtbar; nur die Farmgrenze (0..farmSize) wird angedeutet.
 *
 *   draw(n) ─▶ shade (4 weiche Stufen außen) ─▶ Saum entlang der 4 Rautenkanten ─▶ Büschel/Blumen draußen
 */
import Phaser from 'phaser';
import { toWorld } from '../iso.ts';
import { FLOWER_KEYS, TALL_KEYS, TUFT_KEYS } from './generated.ts';
import { DEPTH, seeded, vectors } from './layout.ts';
import { RES, createGrassPattern } from './textures.ts';
import { addGrassVariation } from './variation.ts';

/** Welt-Rechteck, das bei jeder erlaubten Kamera-Lage den Bildschirm füllt. */
const AREA = { x0: -3400, y0: -3000, x1: 5400, y1: 3000 };
const SHADE = 0x4d6b2e;
const SCATTER_RANGE = { min: -22, max: 52 }; // Zellen; unabhängig von farmSize, damit nichts springt

type Pt = { x: number; y: number };

export class Ground {
  private parts: Phaser.GameObjects.GameObject[] = [];

  constructor(private scene: Phaser.Scene) {
    const key = createGrassPattern(scene);
    const w = AREA.x1 - AREA.x0;
    const h = AREA.y1 - AREA.y0;
    scene.add.tileSprite(AREA.x0, AREA.y0, w * RES, h * RES, key)
      .setOrigin(0, 0).setScale(1 / RES).setDepth(DEPTH.grass);
    addGrassVariation(scene, AREA, DEPTH.variation);
  }

  /** Farmgrenze für Größe n neu zeichnen (beim Start und nach Erweiterung). */
  draw(n: number): void {
    for (const p of this.parts) p.destroy();
    this.parts = [];
    this.drawShade(n);
    this.drawSeam(n);
    this.scatter(n);
  }

  /** Außen abdunkeln: vier leicht vergrößerte Rauten-Aussparungen ergeben einen weichen Übergang. */
  private drawShade(n: number): void {
    const g = this.scene.add.graphics().setDepth(DEPTH.shade);
    for (let k = 0; k < 4; k++) {
      const [upper, lower] = outsidePolygons(n, 0.1 + k * 0.22);
      g.fillStyle(SHADE, 0.07).fillPoints(vectors(upper), true).fillPoints(vectors(lower), true);
    }
    this.parts.push(g);
  }

  /** Hohes Gras knapp außerhalb jeder Rautenkante. */
  private drawSeam(n: number): void {
    const rnd = seeded(7 + n);
    for (const edge of edgesOf(n)) {
      for (let t = 0; t < n; t += 0.22 + rnd() * 0.12) {
        const out = 0.08 + rnd() * 0.4;
        const cell = { x: edge.from.x + edge.dir.x * t + edge.out.x * out,
          y: edge.from.y + edge.dir.y * t + edge.out.y * out };
        const keys = rnd() < 0.7 ? TALL_KEYS : TUFT_KEYS;
        this.addDecor(keys[Math.floor(rnd() * keys.length)], cell, 0.85 + rnd() * 0.35, rnd() < 0.5);
      }
    }
  }

  /** Zufällige (feste) Büschel und Blumen außerhalb der Farm. */
  private scatter(n: number): void {
    const rnd = seeded(2024);
    const span = SCATTER_RANGE.max - SCATTER_RANGE.min;
    for (let i = 0; i < 900; i++) {
      const cell = { x: SCATTER_RANGE.min + rnd() * span, y: SCATTER_RANGE.min + rnd() * span };
      const roll = rnd();
      const flip = rnd() < 0.5;
      const inside = cell.x > -0.7 && cell.y > -0.7 && cell.x < n + 0.7 && cell.y < n + 0.7;
      if (inside || roll > 0.85) continue;
      const keys = roll < 0.68 ? TUFT_KEYS : FLOWER_KEYS;
      this.addDecor(keys[Math.floor(rnd() * keys.length)], cell, 0.8 + roll * 0.4, flip);
    }
  }

  private addDecor(key: string, cell: Pt, scale: number, flip: boolean): void {
    const p = toWorld(cell.x, cell.y);
    const img = this.scene.add.image(p.x, p.y, key).setOrigin(0.5, 1).setScale(scale / RES).setFlipX(flip);
    img.setDepth(DEPTH.tuft + (p.y - AREA.y0) / 100000);
    this.parts.push(img);
  }
}

/** Die vier Kanten der Farm-Raute in Zellen: Start, Richtung, Außen-Normale. */
function edgesOf(n: number): { from: Pt; dir: Pt; out: Pt }[] {
  return [
    { from: { x: 0, y: 0 }, dir: { x: 1, y: 0 }, out: { x: 0, y: -1 } },
    { from: { x: n, y: 0 }, dir: { x: 0, y: 1 }, out: { x: 1, y: 0 } },
    { from: { x: 0, y: n }, dir: { x: 1, y: 0 }, out: { x: 0, y: 1 } },
    { from: { x: 0, y: 0 }, dir: { x: 0, y: 1 }, out: { x: -1, y: 0 } },
  ];
}

/** Fläche außerhalb der um e Zellen vergrößerten Raute als zwei Polygone (oben, unten). */
function outsidePolygons(n: number, e: number): [Pt[], Pt[]] {
  const left = toWorld(-e, -e);
  const bottom = toWorld(n + e, -e);
  const right = toWorld(n + e, n + e);
  const top = toWorld(-e, n + e);
  const { x0, y0, x1, y1 } = AREA;
  const upper = [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: 0 }, right, top, left, { x: x0, y: 0 }];
  const lower = [{ x: x0, y: 0 }, left, bottom, right, { x: x1, y: 0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
  return [upper, lower];
}
