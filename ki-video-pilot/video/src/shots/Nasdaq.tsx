// Nasdaq Composite (FRED): step 1 = Aufstieg 1995–2000, step 2 = Absturz −78 % und Erholung bis 2015
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import nasdaqJson from '../data/nasdaq.json';
import {easeInOut, fmt, mix, prog, toTime} from '../lib/anim';
import {linear, linePath, partial, type Pt} from '../lib/chart';
import {C} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, ChartTitle, SourceTag} from '../ui/common';
import {Dot, Label, Svg, XTicks, YGrid, type Box} from '../ui/chart';

const BOX: Box = {x0: 190, x1: 1720, y0: 250, y1: 790};
const ROWS = (nasdaqJson as [string, number][]).filter(([d]) => d >= '1995-01-01' && d <= '2015-04-23');
const TIMES = ROWS.map(([d]) => toTime(d));
const idx = (date: string): number => ROWS.findIndex(([d]) => d === date);
const M = {ipo: idx('1995-08-09'), peak: idx('2000-03-10'), low: idx('2002-10-09'), back: ROWS.length - 1};
const DOMAIN_1: [number, number] = [toTime('1994-10-01'), toTime('2000-10-01')];
const DOMAIN_2: [number, number] = [toTime('1994-10-01'), toTime('2016-01-01')];
const y = linear(0, 5500, BOX.y1, BOX.y0);
const Y_TICKS = [0, 1000, 2000, 3000, 4000, 5000].map((v) => ({y: y(v), label: fmt(v)}));

const project = (domain: [number, number]): Pt[] => {
	const x = linear(domain[0], domain[1], BOX.x0, BOX.x1);
	return ROWS.map(([, v], i) => [x(TIMES[i]), y(v)]);
};

const yearTicks = (domain: [number, number]): {x: number; label: string}[] => {
	const x = linear(domain[0], domain[1], BOX.x0, BOX.x1);
	const span = (domain[1] - domain[0]) / (365 * 864e5);
	const every = span > 12 ? 5 : 1;
	const years = Array.from({length: 22}, (_, i) => 1995 + i).filter((yr) => yr % every === 0 || every === 1);
	return years.map((yr) => ({x: x(Date.UTC(yr, 0, 1)), label: String(yr)})).filter((t) => t.x >= BOX.x0 && t.x <= BOX.x1);
};

/** Pfad von Index a bis Index b, davon Anteil t gezeichnet */
const Segment: React.FC<{pts: Pt[]; a: number; b: number; t: number; color: string; width?: number}> = ({pts, a, b, t, color, width = 5}) =>
	t <= 0 ? null : <path d={linePath(partial(pts.slice(a, b + 1), t))} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />;

const Rise: React.FC<{pts: Pt[]; t: number; marks: number; ipoText?: number}> = ({pts, t, marks, ipoText = 1}) => (
	<g>
		<Segment pts={pts} a={0} b={M.peak} t={t} color={C.text} />
		<g opacity={prog(t, 0.08, 0.05, (x) => x)}>
			<Dot x={pts[M.ipo][0]} y={pts[M.ipo][1]} color={C.amber} />
			<line x1={pts[M.ipo][0]} x2={pts[M.ipo][0]} y1={pts[M.ipo][1] - 14} y2={pts[M.ipo][1] - 70} stroke={C.amber} strokeWidth={2} opacity={ipoText} />
			<Label x={pts[M.ipo][0] - 10} y={pts[M.ipo][1] - 82} size={26} opacity={ipoText}>Börsengang Netscape · 9.8.1995</Label>
		</g>
		<g opacity={marks}>
			<Dot x={pts[M.peak][0]} y={pts[M.peak][1]} color={C.text} r={10} />
			<Label x={pts[M.peak][0] - 24} y={pts[M.peak][1] - 6} anchor="end" size={28}>Gipfel · 10.3.2000 · 5.048</Label>
		</g>
	</g>
);

const Fall: React.FC<{pts: Pt[]; crash: number; rebound: number; marks: number}> = ({pts, crash, rebound, marks}) => (
	<g>
		<Segment pts={pts} a={M.peak} b={M.low} t={crash} color={C.red} width={6} />
		<Segment pts={pts} a={M.low} b={M.back} t={rebound} color="rgba(242,242,242,0.8)" />
		<g opacity={prog(crash, 0.95, 0.05, (x) => x)}>
			<Dot x={pts[M.low][0]} y={pts[M.low][1]} color={C.red} r={10} />
			<Label x={pts[M.low][0] + 20} y={pts[M.low][1] + 52} size={30} color={C.red}>Tief · 9.10.2002 · −78 %</Label>
		</g>
		<g opacity={marks}>
			<line x1={pts[M.peak][0]} x2={pts[M.back][0]} y1={pts[M.peak][1]} y2={pts[M.peak][1]} stroke={C.teal} strokeWidth={2} strokeDasharray="10 10" />
			<Dot x={pts[M.back][0]} y={pts[M.back][1]} color={C.teal} r={10} />
			<Label x={pts[M.back][0] - 20} y={pts[M.peak][1] - 26} anchor="end" size={28} color={C.teal}>Altes Hoch wieder erreicht · 23.4.2015</Label>
		</g>
	</g>
);

const StepOne: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const pts = project(DOMAIN_1);
	const t = prog(f, 4, dur * 0.62, easeInOut);
	const marks = prog(f, 4 + dur * 0.62, 12);
	return (
		<Svg>
			<YGrid box={BOX} ticks={Y_TICKS} />
			<XTicks box={BOX} ticks={yearTicks(DOMAIN_1)} />
			<Rise pts={pts} t={t} marks={marks} />
			<Label x={BOX.x0 + 60} y={BOX.y0 + 110} size={120} weight={900} color={C.amber} opacity={marks}>× 5</Label>
			<Label x={BOX.x0 + 64} y={BOX.y0 + 160} size={28} weight={500} color={C.muted} opacity={marks}>Aug. 1995 → März 2000</Label>
		</Svg>
	);
};

const StepTwo: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const z = prog(f, 0, dur * 0.3, easeInOut);
	const domain: [number, number] = [DOMAIN_1[0], mix(DOMAIN_1[1], DOMAIN_2[1], z)];
	const pts = project(domain);
	return (
		<Svg>
			<defs><clipPath id="nqClip"><rect x={BOX.x0} y={0} width={BOX.x1 - BOX.x0 + 40} height={1080} /></clipPath></defs>
			<YGrid box={BOX} ticks={Y_TICKS} />
			<XTicks box={BOX} ticks={yearTicks(domain)} />
			<g clipPath="url(#nqClip)">
				<Rise pts={pts} t={1} marks={1} ipoText={1 - z} />
				<Fall pts={pts} crash={prog(f, dur * 0.1, dur * 0.22, easeInOut)} rebound={prog(f, dur * 0.34, dur * 0.36, easeInOut)} marks={prog(f, dur * 0.72, 12)} />
			</g>
		</Svg>
	);
};

export const Nasdaq: React.FC<ShotProps<{step?: number; source?: string}>> = ({p, dur}) => (
	<AbsoluteFill>
		<Backdrop grid />
		<ChartTitle text={p.step === 2 ? 'Nasdaq Composite 1995–2015 (Punkte)' : 'Nasdaq Composite 1995–2000 (Punkte)'} />
		<SourceTag text={p.source} />
		{p.step === 2 ? <StepTwo dur={dur} /> : <StepOne dur={dur} />}
	</AbsoluteFill>
);
