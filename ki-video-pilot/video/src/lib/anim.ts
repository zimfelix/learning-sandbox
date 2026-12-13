// Animations- und Formatierungshelfer
import {Easing, interpolate, random} from 'remotion';

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0..1 zwischen Frame start und start+len, geklemmt und mit Easing */
export const prog = (frame: number, start: number, len: number, easing = easeOut): number =>
	interpolate(frame, [start, start + Math.max(1e-3, len)], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing,
	});

/** Linear interpolieren zwischen a und b */
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Deutsche Zahl mit fester Nachkommazahl; Minus als typografisches „−“ */
export const fmt = (value: number, decimals = 0): string => {
	const text = new Intl.NumberFormat('de-DE', {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
	}).format(Math.abs(value));
	return value < 0 && Number(text.replace(/\./g, '').replace(',', '.')) !== 0 ? `−${text}` : text;
};

/** Ken-Burns-Transformation für move = in/out/left/right/up/down, t = 0..1 */
export const kenBurns = (move: string | undefined, t: number, amount = 1): string => {
	const e = easeInOut(t);
	const s = (a: number, b: number) => 1 + (mix(a, b, e) - 1) * amount;
	const d = 3.2 * amount;
	switch (move) {
		case 'out':
			return `scale(${s(1.2, 1.06)})`;
		case 'left':
			return `scale(${s(1.16, 1.16)}) translateX(${mix(d, -d, e)}%)`;
		case 'right':
			return `scale(${s(1.16, 1.16)}) translateX(${mix(-d, d, e)}%)`;
		case 'up':
			return `scale(${s(1.16, 1.16)}) translateY(${mix(d, -d, e)}%)`;
		case 'down':
			return `scale(${s(1.16, 1.16)}) translateY(${mix(-d, d, e)}%)`;
		default:
			return `scale(${s(1.06, 1.2)})`;
	}
};

/** Glitch-Stärke 0..1: kurzer Ausschlag am Anfang plus seltene Zufallsblitze */
export const glitchBurst = (frame: number, dur: number, seed: string): number => {
	const start = interpolate(frame, [0, 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const mid = Math.floor(dur * (0.35 + random(seed) * 0.3));
	const flick = frame >= mid && frame < mid + 4 ? 0.7 : 0;
	return Math.max(start, flick);
};

/** Datum „YYYY-MM-DD“ → Millisekunden (UTC) */
export const toTime = (iso: string): number => {
	const [y, m, d] = iso.split('-').map(Number);
	return Date.UTC(y, m - 1, d || 1);
};

const MONTHS = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];

/** „2026-10-05“ → „Okt. 2026“ */
export const monthYear = (iso: string): string => {
	const [y, m] = iso.split('-').map(Number);
	return `${MONTHS[m - 1]} ${y}`;
};

/** „2026-10-05“ → „5.10.2026“ */
export const dayDate = (iso: string): string => {
	const [y, m, d] = iso.split('-').map(Number);
	return `${d}.${m}.${y}`;
};
