/**
 * Signed Distance Functions (vorzeichenbehaftete Abstandsfunktionen) zum „Modellieren per Code“.
 * Negativ = innen, positiv = außen. smoothUnion verschmilzt Formen weich – das ersetzt
 * die harten Nähte zusammengesteckter Grundkörper.
 */
export type V3 = [number, number, number];

const len = (x: number, y: number, z: number): number => Math.sqrt(x * x + y * y + z * z);

/** Näherung für Ellipsoide (Inigo Quilez): gut genug für weiches Verschmelzen. */
export function ellipsoid(p: V3, c: V3, r: V3): number {
  const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2];
  const k0 = len(x, y, z);
  const k1 = len(x / r[0], y / r[1], z / r[2]);
  return k1 === 0 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
}

/** Kapsel mit unterschiedlichen Radien an den Enden (für Beine, Hals, Hörner, Schwanz). */
export function roundCone(p: V3, a: V3, b: V3, ra: number, rb: number): number {
  const ba: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const pa: V3 = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const dd = ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2];
  const t = Math.min(1, Math.max(0, (pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / dd));
  const d = len(pa[0] - ba[0] * t, pa[1] - ba[1] * t, pa[2] - ba[2] * t);
  return d - (ra + (rb - ra) * t);
}

/** Polynomielles smooth-min: k = Breite der Verschmelzungszone in Welteinheiten. */
export function smoothUnion(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/** Dreht Punkt p um die z-Achse rund um den Drehpunkt (für Kopfneigung, Schwanzschwung). */
export function rotateZ(p: V3, pivot: V3, angle: number): V3 {
  const x = p[0] - pivot[0], y = p[1] - pivot[1];
  const c = Math.cos(angle), s = Math.sin(angle);
  return [pivot[0] + c * x - s * y, pivot[1] + s * x + c * y, p[2]];
}

/** Spiegelt z auf die positive Seite: symmetrische Teile (Beine, Ohren) nur einmal beschreiben. */
export const mirrorZ = (p: V3): V3 => [p[0], p[1], Math.abs(p[2])];

/** Weiches Abziehen: schnitzt cut aus base (für Nasenlöcher, Mulden). */
export function smoothSubtract(base: number, cut: number, k: number): number {
  const h = Math.min(1, Math.max(0, 0.5 - (0.5 * (base + cut)) / k));
  return base + (-cut - base) * h + k * h * (1 - h);
}
