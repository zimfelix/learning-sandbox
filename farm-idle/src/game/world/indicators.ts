/**
 * Kleine Anzeigen über Tieren, in Phaser gezeichnet: Sprechblase mit Futter-Icon (hungrig)
 * und Fortschrittsring (produziert). Koordinaten in Welt-Pixeln (1×), Spitze der Blase = (0, 0).
 */
import Phaser from 'phaser';
import { RES } from './textures.ts';

const OUTLINE = 0x3a2618;
const CREAM = 0xfff7e3;

/** Sprechblase: abgerundetes Rechteck mit Spitze nach unten, darin das Futter-Icon. */
export function createBubble(scene: Phaser.Scene, iconKey: string): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  const w = 30;
  const h = 26;
  const top = -h - 7;
  g.fillStyle(OUTLINE, 0.25).fillRoundedRect(-w / 2 + 1.5, top + 2, w, h, 9);
  g.fillStyle(OUTLINE, 1).fillRoundedRect(-w / 2 - 1.5, top - 1.5, w + 3, h + 3, 10);
  g.fillTriangle(-6.5, top + h - 1, 6.5, top + h - 1, 0, 1.5);
  g.fillStyle(CREAM, 1).fillRoundedRect(-w / 2, top, w, h, 9);
  g.fillTriangle(-5, top + h - 1, 5, top + h - 1, 0, -1);
  const icon = scene.add.image(0, top + h / 2, iconKey);
  icon.setScale(Math.min(24 / icon.width, 22 / icon.height) * 3 / RES);
  icon.setOrigin(0.5, 0.55);
  return scene.add.container(0, 0, [g, icon]);
}

/** Fortschrittsring neu zeichnen (progress 0..1), Mittelpunkt (0, -12). */
export function drawRing(g: Phaser.GameObjects.Graphics, progress: number): void {
  const r = 9;
  const cy = -12;
  g.clear();
  g.fillStyle(OUTLINE, 0.55).fillCircle(0, cy, r + 3);
  g.lineStyle(4, 0xffffff, 0.25).strokeCircle(0, cy, r);
  if (progress <= 0) return;
  const start = -Math.PI / 2;
  g.lineStyle(4, 0xffe066, 1).beginPath();
  g.arc(0, cy, r, start, start + Math.PI * 2 * Math.min(progress, 0.999), false);
  g.strokePath();
}
