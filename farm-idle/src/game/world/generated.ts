/**
 * Kleine, im Spiel gezeichnete Texturen (2×): Grasbüschel, hohes Gras für den Farmrand, Blumen, Staubkorn.
 * Palette aus STYLE.md (Gras-Rampe, Blütenfarben, warme Kontur).
 */
import Phaser from 'phaser';
import { seeded } from './layout.ts';

const GRASS = [0xb5e655, 0x8fd14f, 0x6cc04a];
const DARK = 0x2f8a3b;
const BLOSSOM = [0xffc2c4, 0xffe066, 0xa878e0, 0xfff7e3];

export const TUFT_KEYS = ['tuft-0', 'tuft-1', 'tuft-2'];
export const TALL_KEYS = ['tall-0', 'tall-1'];
export const FLOWER_KEYS = ['flower-0', 'flower-1', 'flower-2', 'flower-3'];

/** Ein Grashalm als Dreieck: dunkle Kontur, heller Kern. */
function blade(g: Phaser.GameObjects.Graphics, x: number, base: number, height: number, lean: number, c: number): void {
  g.fillStyle(DARK, 1).fillTriangle(x - 5, base, x + 5, base, x + lean, base - height - 2);
  g.fillStyle(c, 1).fillTriangle(x - 3, base - 1, x + 3, base - 1, x + lean, base - height);
}

/** Büschel aus `count` Halmen in einem w×h-Feld (2×), Fußlinie unten. */
function drawTuft(scene: Phaser.Scene, key: string, seed: number, count: number, w: number, h: number): void {
  const rnd = seeded(seed);
  const g = scene.make.graphics({}, false);
  for (let i = 0; i < count; i++) {
    const x = w * 0.2 + rnd() * w * 0.6;
    const height = h * (0.45 + rnd() * 0.45);
    blade(g, x, h - 2, height, (rnd() - 0.5) * w * 0.35, GRASS[Math.floor(rnd() * GRASS.length)]);
  }
  g.generateTexture(key, w, h);
  g.destroy();
}

function drawFlower(scene: Phaser.Scene, key: string, color: number, seed: number): void {
  const g = scene.make.graphics({}, false);
  const rnd = seeded(seed);
  blade(g, 14, 30, 14, -4, GRASS[1]);
  blade(g, 24, 30, 12, 5, GRASS[2]);
  for (let i = 0; i < 3; i++) {
    const x = 10 + rnd() * 16;
    const y = 8 + rnd() * 10;
    g.fillStyle(0x3a2618, 0.8).fillCircle(x, y, 5);
    g.fillStyle(color, 1).fillCircle(x, y, 4);
    g.fillStyle(0xf2a922, 1).fillCircle(x, y, 1.5);
  }
  g.generateTexture(key, 36, 32);
  g.destroy();
}

export function createGeneratedTextures(scene: Phaser.Scene): void {
  TUFT_KEYS.forEach((key, i) => drawTuft(scene, key, 11 + i, 4 + i * 2, 36 + i * 8, 26 + i * 4));
  TALL_KEYS.forEach((key, i) => drawTuft(scene, key, 31 + i, 9, 48, 44));
  FLOWER_KEYS.forEach((key, i) => drawFlower(scene, key, BLOSSOM[i], 51 + i));
  const g = scene.make.graphics({}, false);
  g.fillStyle(0xe6d3ae, 1).fillCircle(8, 8, 8);
  g.generateTexture('dust', 16, 16);
  g.destroy();
}
