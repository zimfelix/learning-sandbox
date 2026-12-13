/**
 * Großflächige Gras-Variation: weiche, sehr transparente hell-/dunkelgrüne Flecken über dem Kachelmuster,
 * damit dessen Wiederholung (alle 128×64 Welt-Pixel) beim Herauszoomen nicht auffällt.
 *
 *   seeded(seed) ─▶ Value-Noise, 2 Oktaven (Flecken iso-flach: Höhe × squash)
 *               ─▶ kleines Canvas (1 Texel = texel Welt-Pixel) ─▶ Bild, linear auf die Fläche gestreckt
 *
 * Keine Kacheln, keine Kanten: ein einziges Bild über die ganze Fläche, deterministisch über den Seed.
 */
import Phaser from 'phaser';
import { seeded } from './layout.ts';

/** Stellschrauben zum Nachjustieren. */
export const VARIATION = {
  seed: 4711,
  texel: 40, // Welt-Pixel pro Texel; die lineare Filterung glättet dazwischen
  octaves: [{ cell: 1100, weight: 0.65 }, { cell: 380, weight: 0.35 }], // Fleckgröße in Welt-Pixeln
  squash: 0.5, // Flecken halb so hoch wie breit, passend zur 2:1-Iso-Perspektive
  contrast: 3, // Abweichung vom Mittelwert × contrast, dann auf −1..1 begrenzt
  alpha: 0.14, // maximale Deckkraft im Fleckzentrum
  light: [222, 238, 130],
  dark: [46, 78, 28],
};

type Rect = { x0: number; y0: number; x1: number; y1: number };
type Field = (x: number, y: number) => number;

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Gitter zufälliger Werte 0..1, weich interpoliert abgefragt (Value-Noise); u, v in Gitterzellen. */
function valueNoise(rnd: () => number, cols: number, rows: number): Field {
  const stride = cols + 2;
  const grid = Array.from({ length: stride * (rows + 2) }, rnd);
  const at = (i: number, j: number): number => grid[j * stride + i];
  return (u, v) => {
    const i = Math.floor(u);
    const j = Math.floor(v);
    const fx = smooth(u - i);
    const fy = smooth(v - j);
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * fx;
    const bottom = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * fx;
    return top + (bottom - top) * fy;
  };
}

/** Summe der Oktaven über einem Bereich der Größe w×h (Welt-Pixel); Ergebnis um 0.5. */
function noiseField(w: number, h: number): Field {
  const rnd = seeded(VARIATION.seed);
  const layers = VARIATION.octaves.map(({ cell, weight }) => {
    const cellH = cell * VARIATION.squash;
    const noise = valueNoise(rnd, Math.ceil(w / cell), Math.ceil(h / cellH));
    return { noise, cell, cellH, weight };
  });
  return (x, y) => layers.reduce((sum, l) => sum + l.noise(x / l.cell, y / l.cellH) * l.weight, 0);
}

/** Feld in Texel-Auflösung malen: über 0.5 hell, darunter dunkel, Deckkraft wächst mit der Abweichung. */
function paint(ctx: CanvasRenderingContext2D, cols: number, rows: number, field: Field): void {
  const img = ctx.createImageData(cols, rows);
  const { texel, contrast, alpha, light, dark } = VARIATION;
  for (let ty = 0; ty < rows; ty++) {
    for (let tx = 0; tx < cols; tx++) {
      const d = Phaser.Math.Clamp((field(tx * texel, ty * texel) - 0.5) * contrast, -1, 1);
      const [r, g, b] = d > 0 ? light : dark;
      const o = (ty * cols + tx) * 4;
      img.data.set([r, g, b, Math.round(Math.abs(d) * alpha * 255)], o);
    }
  }
  ctx.putImageData(img, 0, 0);
}

/** Variationsebene über dem Gras anlegen (einmalig beim Start der Szene). */
export function addGrassVariation(scene: Phaser.Scene, area: Rect, depth: number): void {
  const key = 'grass-variation';
  const { texel } = VARIATION;
  const w = area.x1 - area.x0;
  const h = area.y1 - area.y0;
  const cols = Math.ceil(w / texel) + 1;
  const rows = Math.ceil(h / texel) + 1;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, cols, rows)!;
  paint(tex.getContext(), cols, rows, noiseField(w, h));
  tex.refresh();
  scene.add.image(area.x0, area.y0, key).setOrigin(0, 0).setScale(texel).setDepth(depth);
}
