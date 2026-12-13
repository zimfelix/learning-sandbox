/**
 * Texturen: Assets laden, fehlende durch einfache Ersatzformen ersetzen (kein erneuter Versuch)
 * und kleine Hilfstexturen erzeugen (Grasmuster, Grasbüschel, Blumen, Staub). Alles in 2× Auflösung.
 */
import Phaser from 'phaser';
import { ASSETS, assetUrl, type AssetDef } from '../../assets.ts';

/** Pixeldichte aller Welt-Texturen (Sprites werden mit 1/RES skaliert). */
export const RES = 2;

export function preloadAssets(scene: Phaser.Scene): void {
  for (const def of ASSETS) scene.load.image(def.key, assetUrl(def));
  // Fehlende Dateien sind erlaubt (Assets entstehen parallel): nur still vermerken.
  scene.load.on('loaderror', (file: Phaser.Loader.File) => console.info(`[world] Asset fehlt: ${file.key}`));
}

/** Größe (2×) und Farbe eines Ersatzes je Asset-Gruppe. */
function fallbackStyle(def: AssetDef): { w: number; h: number; color: number } {
  if (def.group === 'Items') return { w: 168, h: 168, color: def.key === 'corn' ? 0xffe066 : 0xf2a922 };
  if (def.group === 'Acker') return { w: 192, h: 168, color: def.key.startsWith('corn') ? 0xf2a922 : 0xa0622d };
  if (def.group === 'Gebäude') return { w: 200, h: 200, color: 0xa0622d };
  return { w: 160, h: 160, color: 0xb09272 };
}

function drawFallback(scene: Phaser.Scene, def: AssetDef): void {
  const { w, h, color } = fallbackStyle(def);
  const g = scene.make.graphics({}, false);
  const footY = def.originY * h;
  const ew = w * 0.5;
  const eh = Math.min(h * 0.4, footY);
  g.fillStyle(color, 1).fillEllipse(def.originX * w, footY - eh / 2, ew, eh);
  g.lineStyle(4, 0x3a2618, 1).strokeEllipse(def.originX * w, footY - eh / 2, ew, eh);
  g.generateTexture(def.key, w, h);
  g.destroy();
}

/** Nach dem Laden: jede fehlende Textur einmalig als Ersatzform anlegen. */
export function createFallbacks(scene: Phaser.Scene): void {
  for (const def of ASSETS) {
    if (!scene.textures.exists(def.key)) drawFallback(scene, def);
  }
}

/** Origin eines Asset-Keys aus dem Manifest (Ersatz: Fußpunkt unten Mitte). */
export function originOf(key: string): { x: number; y: number } {
  const def = ASSETS.find((d) => d.key === key);
  return def ? { x: def.originX, y: def.originY } : { x: 0.5, y: 0.85 };
}

/** Mittlere Farbe einer Textur (für den Untergrund des Grasmusters). */
function averageColor(img: CanvasImageSource): string {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r},${g},${b})`;
}

/**
 * Rechteckiges, nahtloses Grasmuster aus der Iso-Kachel: eine Raute in der Mitte, vier Viertel in den Ecken.
 * Periode = Iso-Gitter (128, 0) und (64, 32) bei 1× → Rechteck 128×64 (256×128 bei 2×).
 */
export function createGrassPattern(scene: Phaser.Scene): string {
  const key = 'grass-pattern';
  const tex = scene.textures.createCanvas(key, 256, 128)!;
  const ctx = tex.getContext();
  const src = scene.textures.get('grass').getSourceImage() as CanvasImageSource;
  ctx.fillStyle = averageColor(src);
  ctx.fillRect(0, 0, 256, 128);
  // Exakt auf das Iso-Gitter; der Untergrund in Mittelfarbe füllt die weichen Rautenkanten.
  for (const [cx, cy] of [[128, 64], [0, 0], [256, 0], [0, 128], [256, 128]]) ctx.drawImage(src, cx - 128, cy - 64);
  tex.refresh();
  return key;
}
