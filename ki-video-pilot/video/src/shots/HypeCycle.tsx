// Gartner-Hype-Cycle als Modell: Kurve, deutsche Phasennamen, Punkt wandert vom Gipfel Richtung Tal
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {easeInOut, mix, prog} from '../lib/anim';
import {linePath, partial, type Pt} from '../lib/chart';
import {C, F} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, ChartTitle, SourceTag} from '../ui/common';
import {Dot, Label, Svg} from '../ui/chart';

const X0 = 200;
const X1 = 1720;
const BASE = 720;
const HEIGHT = 560;
const PHASES = [
	{at: 0.07, name: 'Technologischer Auslöser'},
	{at: 0.42, name: 'Tal der Enttäuschung'},
	{at: 0.64, name: 'Pfad der Erleuchtung'},
	{at: 0.88, name: 'Plateau der Produktivität'},
];

/** Modellkurve: Gipfel (Gauß) + langsamer Anstieg zum Plateau (logistisch) */
const curve = (x: number): number =>
	0.78 * Math.exp(-(((x - 0.24) / 0.085) ** 2)) + 0.1 + 0.36 / (1 + Math.exp(-(x - 0.62) / 0.075)) - 0.1 * Math.exp(-((x / 0.1) ** 2));

const toPt = (x: number): Pt => [mix(X0, X1, x), BASE - curve(x) * HEIGHT];
const PTS: Pt[] = Array.from({length: 161}, (_, i) => toPt(i / 160));

const Axes: React.FC = () => (
	<g>
		<line x1={X0} x2={X0} y1={BASE + 10} y2={170} stroke={C.faint} strokeWidth={2} />
		<line x1={X0} x2={X1} y1={BASE + 10} y2={BASE + 10} stroke={C.faint} strokeWidth={2} />
		<text x={X0 + 18} y={196} style={{fontFamily: F.sans, fontSize: 24, fill: C.muted}}>↑ Erwartungen</text>
		<text x={X1} y={BASE + 48} textAnchor="end" style={{fontFamily: F.sans, fontSize: 24, fill: C.muted}}>Zeit →</text>
	</g>
);

const PhaseLabels: React.FC<{t: number}> = ({t}) => (
	<g opacity={t}>
		{PHASES.map((ph) => (
			<Label key={ph.name} x={mix(X0, X1, ph.at)} y={BASE + 88} anchor="middle" size={26} weight={600} color={ph.name.startsWith('Tal') ? C.red : C.muted}>
				{ph.name}
			</Label>
		))}
		<Label x={toPt(0.24)[0] + 40} y={toPt(0.24)[1] - 10} size={26} weight={600} color={C.muted}>Gipfel der überzogenen Erwartungen</Label>
	</g>
);

export const HypeCycle: React.FC<ShotProps<{label?: string; source?: string}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const draw = prog(f, 4, dur * 0.35, easeInOut);
	const move = prog(f, dur * 0.4, dur * 0.45, easeInOut);
	const [dx, dy] = toPt(mix(0.24, 0.33, move));
	return (
		<AbsoluteFill>
			<Backdrop grid />
			<ChartTitle text="Der Hype-Zyklus" />
			<SourceTag text={p.source} />
			<Svg>
				<Axes />
				<path d={linePath(partial(PTS, draw))} fill="none" stroke={C.text} strokeWidth={5} strokeLinejoin="round" />
				<PhaseLabels t={prog(f, dur * 0.3, 14)} />
				<g opacity={prog(f, dur * 0.36, 8)}>
					<Dot x={dx} y={dy} color={C.amber} r={14} />
					<Label x={dx + 34} y={dy + 12} size={40} weight={800} color={C.amber}>{p.label ?? 'Generative KI'}</Label>
				</g>
			</Svg>
		</AbsoluteFill>
	);
};
