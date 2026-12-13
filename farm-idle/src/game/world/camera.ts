/**
 * Kamera: scharfe Darstellung auf Retina, Verschieben, Zoomen um einen Punkt, Grenzen um die Farm.
 *
 *   Spiel-Pixel (Canvas, = CSS-Pixel × dpr) ──÷ Kamera-Zoom (zoomLevel × dpr)──▶ Welt-Pixel (1×)
 *
 * Der Canvas wird in Gerätepixeln gerendert (Scale-Zoom 1/dpr), die Kamera gleicht mit dpr aus.
 * Bei zoomLevel 1 und dpr 2 zeigt ein Texel einer 2×-Textur genau ein Gerätepixel.
 */
import Phaser from 'phaser';
import { CELL_H, CELL_W } from '../iso.ts';

export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 2;
const MARGIN = 240; // Welt-Pixel, die der Kamera-Mittelpunkt über die Farm hinaus darf

export class CameraControl {
  readonly dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);
  zoomLevel = 1;
  private farmSize = 14;

  constructor(private scene: Phaser.Scene) {}

  private get cam(): Phaser.Cameras.Scene2D.Camera {
    return this.scene.cameras.main;
  }

  /** Canvas auf Gerätepixel umstellen; bei Fenstergröße-Änderung nachziehen. */
  setupHiDpi(): void {
    const sm = this.scene.scale;
    sm.scaleMode = Phaser.Scale.NONE;
    sm.setZoom(1 / this.dpr);
    const fit = (): void => {
      sm.resize(window.innerWidth * this.dpr, window.innerHeight * this.dpr);
      this.cam.setSize(sm.width, sm.height);
      this.clamp();
    };
    fit();
    window.addEventListener('resize', fit);
    this.scene.events.once('shutdown', () => window.removeEventListener('resize', fit));
  }

  /** Weltpunkt unter einem Spiel-Pixel (unabhängig vom letzten Render). */
  worldAt(sx: number, sy: number): { x: number; y: number } {
    const c = this.cam;
    return { x: c.scrollX + c.width / 2 + (sx - c.width / 2) / c.zoom,
      y: c.scrollY + c.height / 2 + (sy - c.height / 2) / c.zoom };
  }

  /** Spiel-Pixel → CSS-Pixel relativ zum Fenster (für DOM-Oberfläche). */
  toCss(sx: number, sy: number): { x: number; y: number } {
    return { x: sx / this.dpr, y: sy / this.dpr };
  }

  /** Bildschirmpunkt (CSS-Pixel) eines Weltpunkts. */
  worldToCss(wx: number, wy: number): { x: number; y: number } {
    const c = this.cam;
    return this.toCss((wx - c.scrollX - c.width / 2) * c.zoom + c.width / 2,
      (wy - c.scrollY - c.height / 2) * c.zoom + c.height / 2);
  }

  panBy(dx: number, dy: number): void {
    this.cam.scrollX -= dx / this.cam.zoom;
    this.cam.scrollY -= dy / this.cam.zoom;
    this.clamp();
  }

  /** Zoomstufe setzen, der Weltpunkt unter (sx, sy) bleibt stehen. */
  zoomTo(level: number, sx: number, sy: number): void {
    const before = this.worldAt(sx, sy);
    this.zoomLevel = Phaser.Math.Clamp(level, ZOOM_MIN, ZOOM_MAX);
    this.cam.setZoom(this.zoomLevel * this.dpr);
    const after = this.worldAt(sx, sy);
    this.cam.scrollX += before.x - after.x;
    this.cam.scrollY += before.y - after.y;
    this.clamp();
  }

  zoomBy(factor: number, sx = this.cam.width / 2, sy = this.cam.height / 2): void {
    this.zoomTo(this.zoomLevel * factor, sx, sy);
  }

  /** Farm zentrieren, Standardzoom. */
  home(): void {
    this.zoomLevel = 1;
    this.cam.setZoom(this.dpr);
    this.cam.centerOn((this.farmSize * CELL_W) / 2, 0);
    this.clamp();
  }

  setFarmSize(n: number): void {
    this.farmSize = n;
    this.clamp();
  }

  /** Kamera-Mittelpunkt bleibt im Rechteck um die Farm-Raute (plus Rand). */
  private clamp(): void {
    const c = this.cam;
    const halfH = (this.farmSize * CELL_H) / 2;
    const cx = Phaser.Math.Clamp(c.scrollX + c.width / 2, -MARGIN, this.farmSize * CELL_W + MARGIN);
    const cy = Phaser.Math.Clamp(c.scrollY + c.height / 2, -halfH - MARGIN, halfH + MARGIN);
    c.scrollX = cx - c.width / 2;
    c.scrollY = cy - c.height / 2;
  }
}
