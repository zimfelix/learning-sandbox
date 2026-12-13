/**
 * Kurze Effekte in Weltkoordinaten: aufsteigender Text, fliegendes Item-Icon, Staubwölkchen.
 * Alles erzeugt sich selbst, animiert per Tween und räumt sich danach auf.
 */
import Phaser from 'phaser';
import { DEPTH } from './layout.ts';
import { RES } from './textures.ts';

export class Effects {
  constructor(private scene: Phaser.Scene, private dpr: number) {}

  /** Text steigt über (x, y) auf und blendet aus. */
  floatText(x: number, y: number, text: string, color = '#FFF7E3'): void {
    const t = this.scene.add.text(x, y, text, {
      fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif', fontSize: '15px', fontStyle: 'bold',
      color, stroke: '#3A2618', strokeThickness: 4,
    });
    t.setResolution(this.dpr * 2).setOrigin(0.5, 1).setDepth(DEPTH.fx);
    this.scene.tweens.add({
      targets: t, y: y - 42, duration: 1300, ease: 'Cubic.Out',
      onComplete: () => t.destroy(),
    });
    this.scene.tweens.add({ targets: t, alpha: 0, delay: 750, duration: 550 });
  }

  /** Item-Icon springt hoch, wächst leicht und blendet aus (Ernten, Einsammeln). */
  flyIcon(key: string, x: number, y: number): void {
    const img = this.scene.add.image(x, y, key).setDepth(DEPTH.fx).setScale(0.55 / RES).setOrigin(0.5, 0.7);
    this.scene.tweens.add({
      targets: img, y: y - 70, scale: 0.8 / RES, alpha: 0, duration: 750, ease: 'Quad.Out',
      onComplete: () => img.destroy(),
    });
  }

  /** Staubkörner fliegen flach (iso) auseinander (Platzieren, Verschieben). */
  dust(x: number, y: number): void {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 22 + Math.random() * 18;
      const d = this.scene.add.image(x, y, 'dust').setDepth(DEPTH.fx - 1).setAlpha(0.85);
      d.setScale((0.4 + Math.random() * 0.5) / RES);
      this.scene.tweens.add({
        targets: d, x: x + Math.cos(angle) * dist, y: y + Math.sin(angle) * dist * 0.5 - 6,
        alpha: 0, scale: 0.15 / RES, duration: 420 + Math.random() * 220, ease: 'Quad.Out',
        onComplete: () => d.destroy(),
      });
    }
  }
}
