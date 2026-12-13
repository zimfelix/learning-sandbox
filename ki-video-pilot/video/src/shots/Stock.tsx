// Nvidia-Schlusskurse (Wochenschluss plus exakte Tageswerte von Hoch und Tief) als Liniendiagramm; Fokus crash/crash2 mit Annotation von Hoch und Tief
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import nvdaJson from '../data/nvda.json';
import {dayDate, easeInOut, fmt, monthYear, prog, toTime} from '../lib/anim';
import {areaPath, linear, linePath, partial, type Pt} from '../lib/chart';
import {C} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, ChartTitle, SourceTag} from '../ui/common';
import {Dot, Label, Svg, XTicks, YGrid, type Box} from '../ui/chart';

type StockProps = {from: string; focus?: string; title?: string; source?: string};
type Series = {rows: [string, number][]; pts: Pt[]; hi: number; lo: number; ticks: {y: number; label: string}[]};

const NVDA = nvdaJson as [string, number][];
const BOX: Box = {x0: 170, x1: 1470, y0: 250, y1: 790};
const WORST_WEEK = '2026-11-20'; // Freitag der schlechtesten Woche (Schluss 125,53 $)

const prepare = (from: string): Series => {
	const rows = NVDA.filter(([d]) => d >= from);
	const values = rows.map((r) => r[1]);
	const hi = values.indexOf(Math.max(...values));
	const after = values.slice(hi);
	const lo = hi + after.indexOf(Math.min(...after));
	const [yMin, yMax] = [Math.floor((Math.min(...values) * 0.8) / 50) * 50, Math.ceil((Math.max(...values) * 1.08) / 50) * 50];
	const x = linear(toTime(rows[0][0]), toTime(rows[rows.length - 1][0]), BOX.x0, BOX.x1);
	const y = linear(yMin, yMax, BOX.y1, BOX.y0);
	const ticks = [];
	for (let v = yMin; v <= yMax; v += 50) ticks.push({y: y(v), label: `${v} $`});
	return {rows, pts: rows.map(([d, v]) => [x(toTime(d)), y(v)] as Pt), hi, lo, ticks};
};

const monthTicks = (s: Series): {x: number; label: string}[] => {
	const step = s.rows.length > 45 ? 3 : 1;
	return s.rows
		.map(([d], i) => ({d, i}))
		.filter(({d, i}) => i > 0 && d.slice(5, 7) !== s.rows[i - 1][0].slice(5, 7) && (Number(d.slice(5, 7)) - 1) % step === 0)
		.map(({d, i}) => ({x: s.pts[i][0], label: monthYear(d)}));
};

/** Aufsteigender Teil weiß, Absturz ab dem Hoch rot */
const Line: React.FC<{s: Series; t: number}> = ({s, t}) => {
	const drawn = partial(s.pts, t);
	const up = drawn.slice(0, s.hi + 1);
	const down = drawn.length > s.hi ? drawn.slice(s.hi) : [];
	const tip = drawn[drawn.length - 1];
	return (
		<g>
			<path d={areaPath(drawn, BOX.y1)} fill="url(#stockArea)" />
			<path d={linePath(up)} fill="none" stroke={C.text} strokeWidth={5} strokeLinejoin="round" />
			{down.length > 1 ? <path d={linePath(down)} fill="none" stroke={C.red} strokeWidth={6} strokeLinejoin="round" /> : null}
			<Dot x={tip[0]} y={tip[1]} color={down.length > 1 ? C.red : C.text} r={8} />
		</g>
	);
};

const HighLow: React.FC<{s: Series; t: number}> = ({s, t}) => {
	const [h, l] = [s.pts[s.hi], s.pts[s.lo]];
	const [hv, lv] = [s.rows[s.hi][1], s.rows[s.lo][1]];
	return (
		<g opacity={t}>
			<Dot x={h[0]} y={h[1]} color={C.text} r={10} />
			<Label x={h[0] - 26} y={h[1] - 34} anchor="end" size={30}>Hoch: {fmt(hv, 2)} $</Label>
			<Label x={h[0] - 26} y={h[1] - 2} anchor="end" size={22} weight={500} color={C.muted}>Schlusskurs {dayDate(s.rows[s.hi][0])}</Label>
			<Dot x={l[0]} y={l[1]} color={C.red} r={10} />
			<Label x={l[0] + 24} y={l[1] + 50} anchor="middle" size={30} color={C.red}>Tief: {fmt(lv, 2)} $</Label>
		</g>
	);
};

const Drop: React.FC<{s: Series; t: number}> = ({s, t}) => {
	const [h, l] = [s.pts[s.hi], s.pts[s.lo]];
	const pct = (s.rows[s.lo][1] / s.rows[s.hi][1] - 1) * 100;
	const x = BOX.x1 + 40; // Label mit Nachkommastelle („−47,5 %“) muss samt Zoom ins Bild passen
	return (
		<g opacity={t}>
			<line x1={h[0]} x2={x} y1={h[1]} y2={h[1]} stroke={C.faint} strokeWidth={2} strokeDasharray="8 8" />
			<line x1={l[0]} x2={x} y1={l[1]} y2={l[1]} stroke={C.faint} strokeWidth={2} strokeDasharray="8 8" />
			<line x1={x} x2={x} y1={h[1]} y2={h[1] + (l[1] - h[1]) * t} stroke={C.red} strokeWidth={5} markerEnd="url(#arrowRed)" />
			<Label x={x + 22} y={(h[1] + l[1]) / 2 + 26} size={74} weight={900} color={C.red}>{fmt(pct, 1)} %</Label>
		</g>
	);
};

const WorstWeek: React.FC<{s: Series; t: number}> = ({s, t}) => {
	const i = s.rows.findIndex(([d]) => d === WORST_WEEK);
	if (i < 1) return null;
	const [a, b] = [s.pts[i - 1], s.pts[i]];
	return (
		<g opacity={t}>
			<path d={linePath([a, b])} stroke={C.red} strokeWidth={16} opacity={0.35} strokeLinecap="round" />
			<line x1={(a[0] + b[0]) / 2 + 14} y1={(a[1] + b[1]) / 2} x2={BOX.x1 + 60} y2={BOX.y0 + 26} stroke={C.red} strokeWidth={2} />
			<Label x={BOX.x1 + 120} y={BOX.y0 + 10} anchor="end" size={30} color={C.red}>16.–20.11.2026: schlechteste Woche seit 2008</Label>
		</g>
	);
};

const Defs: React.FC = () => (
	<defs>
		<linearGradient id="stockArea" x1="0" x2="0" y1="0" y2="1">
			<stop offset="0%" stopColor={C.text} stopOpacity={0.13} />
			<stop offset="100%" stopColor={C.text} stopOpacity={0} />
		</linearGradient>
		<marker id="arrowRed" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
			<path d="M0 0 L10 5 L0 10 z" fill={C.red} />
		</marker>
	</defs>
);

export const Stock: React.FC<ShotProps<StockProps>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const s = prepare(p.from);
	const drawEnd = 4 + dur * 0.55;
	const ann = prog(f, drawEnd, 14);
	const zoom = 1 + 0.06 * easeInOut(Math.min(1, f / dur));
	return (
		<AbsoluteFill>
			<Backdrop grid />
			<ChartTitle text={p.title} />
			<SourceTag text={p.source} />
			<AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${s.pts[s.hi][0]}px ${s.pts[s.hi][1] + 200}px`}}>
				<Svg>
					<Defs />
					<YGrid box={BOX} ticks={s.ticks} />
					<XTicks box={BOX} ticks={monthTicks(s)} />
					<Line s={s} t={prog(f, 4, dur * 0.55, easeInOut)} />
					<HighLow s={s} t={ann} />
					{p.focus === 'crash2' ? <WorstWeek s={s} t={prog(f, drawEnd + 10, 14)} /> : <Drop s={s} t={ann} />}
				</Svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
