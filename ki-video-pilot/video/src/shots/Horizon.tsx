// METR Time Horizon: Aufgabenlänge (50 % Erfolg) auf logarithmischer Achse, gezeichnet bis „until“
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import metrJson from '../data/metr.json';
import {easeInOut, prog, toTime} from '../lib/anim';
import {linear, linePath, logScale, partial, type Pt} from '../lib/chart';
import {C, F} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, ChartTitle, SourceTag} from '../ui/common';
import {Dot, Label, Svg, XTicks, YGrid, type Box} from '../ui/chart';

type HorizonProps = {until: string; prevUntil?: string; source?: string};
type Row = {model: string; date: string; minutes: number};

const ROWS = metrJson as Row[];
const BOX: Box = {x0: 250, x1: 1700, y0: 250, y1: 790};
const x = linear(toTime('2019-01-01'), toTime('2026-09-01'), BOX.x0, BOX.x1);
const y = logScale(0.05, 2400, BOX.y1, BOX.y0);
const PTS: Pt[] = ROWS.map((r) => [x(toTime(r.date)), y(r.minutes)]);
const Y_TICKS = [[0.1, '6 Sek.'], [1, '1 Min.'], [10, '10 Min.'], [60, '1 Std.'], [480, '8 Std.']].map(([v, label]) => ({y: y(v as number), label: label as string}));
const X_TICKS = Array.from({length: 8}, (_, i) => 2019 + i).map((yr) => ({x: x(Date.UTC(yr, 0, 1)), label: String(yr)}));
const GPT4 = ROWS.findIndex((r) => r.model === 'GPT-4');
const lastIndex = (until?: string): number => (until ? ROWS.filter((r) => r.date <= until).length - 1 : 0);

/** Bereich über 16 Std.: Messungen unsicher */
const UncertainBand: React.FC = () => (
	<g>
		<defs>
			<pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
				<line x1="0" y1="0" x2="0" y2="14" stroke={C.amber} strokeWidth="2" opacity="0.18" />
			</pattern>
		</defs>
		<rect x={BOX.x0} y={BOX.y0 - 20} width={BOX.x1 - BOX.x0} height={y(960) - BOX.y0 + 20} fill="url(#hatch)" />
		<line x1={BOX.x0} x2={BOX.x1} y1={y(960)} y2={y(960)} stroke={C.amber} strokeWidth={2} strokeDasharray="10 8" />
		<Label x={BOX.x0 + 16} y={y(960) - 14} size={22} weight={600} color={C.amber}>16 Std. · Messungen über 16 Std. unsicher</Label>
	</g>
);

const Points: React.FC<{upto: number}> = ({upto}) => (
	<g>
		{PTS.map(([px, py], i) => (i <= upto ? <circle key={i} cx={px} cy={py} r={7} fill={i === GPT4 ? C.text : C.teal} stroke={C.bg} strokeWidth={3} /> : null))}
	</g>
);

const Callouts: React.FC<{end: number; tGpt: number; tEnd: number}> = ({end, tGpt, tEnd}) => (
	<g>
		<g opacity={tGpt}>
		<Dot x={PTS[GPT4][0]} y={PTS[GPT4][1]} color={C.text} r={10} />
		<Label x={PTS[GPT4][0] - 24} y={PTS[GPT4][1] - 26} anchor="end" size={34}>GPT-4 · 4 Min.</Label>
		<Label x={PTS[GPT4][0] - 24} y={PTS[GPT4][1] + 8} anchor="end" size={22} weight={500} color={C.muted}>März 2023</Label>
		</g>
		{end === ROWS.length - 1 ? (
			<g opacity={tEnd}>
				<Dot x={PTS[end][0]} y={PTS[end][1]} color={C.amber} r={12} />
				<Label x={PTS[end][0] - 40} y={PTS[end][1] + 14} anchor="end" size={48} weight={900} color={C.amber}>≈ 17 Std.</Label>
				<Label x={PTS[end][0] - 40} y={PTS[end][1] - 40} anchor="end" size={24} weight={500} color={C.muted}>April 2026</Label>
			</g>
		) : null}
	</g>
);

export const Horizon: React.FC<ShotProps<HorizonProps>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const [start, end] = [lastIndex(p.prevUntil), lastIndex(p.until)];
	const t = prog(f, 6, dur * 0.6, easeInOut);
	const drawn = start + (end - start) * t;
	const line = partial(PTS.slice(0, end + 1), end ? drawn / end : 0);
	return (
		<AbsoluteFill>
			<Backdrop grid />
			<ChartTitle text="Wie lange KI-Agenten selbstständig arbeiten können" />
			<div style={{position: 'absolute', top: 172, left: 120, fontFamily: F.sans, fontSize: 26, color: C.muted}}>Aufgabenlänge (Arbeitszeit eines Profis), die zu 50 % gelöst wird · logarithmische Skala</div>
			<SourceTag text={p.source} />
			<Svg>
				<YGrid box={BOX} ticks={Y_TICKS} />
				<XTicks box={BOX} ticks={X_TICKS} />
				<UncertainBand />
				<path d={linePath(line)} fill="none" stroke={C.teal} strokeWidth={5} strokeLinejoin="round" />
				<Points upto={Math.floor(drawn + 1e-6)} />
				<Callouts end={end} tGpt={start >= GPT4 ? 1 : prog(f, 6 + dur * 0.6, 12)} tEnd={prog(f, 6 + dur * 0.6, 12)} />
			</Svg>
		</AbsoluteFill>
	);
};
