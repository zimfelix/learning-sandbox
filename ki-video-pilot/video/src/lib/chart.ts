// Skalen und Pfade für SVG-Diagramme
export type Pt = [number, number];

/** Lineare Skala: Wert aus [d0,d1] → Pixel in [r0,r1] */
export const linear = (d0: number, d1: number, r0: number, r1: number) => (v: number): number =>
	r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);

/** Logarithmische Skala (Basis 10) */
export const logScale = (d0: number, d1: number, r0: number, r1: number) => {
	const lin = linear(Math.log10(d0), Math.log10(d1), r0, r1);
	return (v: number): number => lin(Math.log10(Math.max(v, d0 / 10)));
};

/** Punkte → SVG-Pfad aus geraden Segmenten */
export const linePath = (pts: Pt[]): string =>
	pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Fläche unter einer Linie bis zur Grundlinie y0 */
export const areaPath = (pts: Pt[], y0: number): string =>
	pts.length < 2 ? '' : `${linePath(pts)} L${pts[pts.length - 1][0]} ${y0} L${pts[0][0]} ${y0} Z`;

/** Linie nur bis Anteil t (0..1) der Punktfolge, mit Zwischenpunkt am Ende */
export const partial = (pts: Pt[], t: number): Pt[] => {
	if (pts.length < 2 || t <= 0) return pts.slice(0, 1);
	const pos = Math.min(t, 1) * (pts.length - 1);
	const i = Math.floor(pos);
	if (i >= pts.length - 1) return pts;
	const f = pos - i;
	const [a, b] = [pts[i], pts[i + 1]];
	return [...pts.slice(0, i + 1), [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]];
};

/** Index des Datensatzes mit dem nächstgelegenen Datum */
export const nearestIndex = (times: number[], t: number): number =>
	times.reduce((best, v, i) => (Math.abs(v - t) < Math.abs(times[best] - t) ? i : best), 0);
