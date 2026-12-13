// Kreislauf Nvidia → OpenAI → Oracle → Nvidia; steps 1–3 bauen die Pfeile auf, step 4 = zirkuläre Finanzierung
import {evolvePath} from '@remotion/paths';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {easeInOut, mix, prog} from '../lib/anim';
import {C, F} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop} from '../ui/common';
import {Label, Svg} from '../ui/chart';

const CX = 960;
const CY = 455;
const R = 265;
const NODE_R = 108;
const GAP = (NODE_R / R) * (180 / Math.PI) + 5;
const NODES = [{name: 'Nvidia', angle: -90}, {name: 'OpenAI', angle: 30}, {name: 'Oracle', angle: 150}];
const ARROWS = [
	{a0: -90, a1: 30, label: ['bis zu 100 Mrd. $', 'Investition'], at: [1250, 250], anchor: 'start'},
	{a0: 30, a1: 150, label: ['Cloud-Verträge'], at: [960, 800], anchor: 'middle'},
	{a0: 150, a1: 270, label: ['Chip-Käufe'], at: [670, 270], anchor: 'end'},
] as const;

const polar = (deg: number, r = R): [number, number] => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)];

const arcPath = (a0: number, a1: number): string => {
	const [x0, y0] = polar(a0 + GAP);
	const [x1, y1] = polar(a1 - GAP);
	return `M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}`;
};

/** Pfeilspitze an der aktuellen Spitze des Bogens (Tangente im Uhrzeigersinn) */
const Head: React.FC<{angle: number; color: string}> = ({angle, color}) => {
	const [x, y] = polar(angle);
	return <path d="M-16 -14 L16 0 L-16 14 z" fill={color} transform={`translate(${x} ${y}) rotate(${angle + 90})`} />;
};

const Arrow: React.FC<{i: number; t: number; color: string; textT: number}> = ({i, t, color, textT}) => {
	const a = ARROWS[i];
	const d = arcPath(a.a0, a.a1);
	const evo = evolvePath(t, d);
	return (
		<g>
			<path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset} />
			{t > 0.02 ? <Head angle={mix(a.a0 + GAP, a.a1 - GAP, t)} color={color} /> : null}
			{a.label.map((line, k) => (
				<Label key={line} x={a.at[0]} y={a.at[1] + k * 44} anchor={a.anchor} size={36} weight={k ? 500 : 800} color={k ? C.muted : color} opacity={textT}>
					{line}
				</Label>
			))}
		</g>
	);
};

const Node: React.FC<{name: string; angle: number; lit: boolean}> = ({name, angle, lit}) => {
	const [x, y] = polar(angle);
	return (
		<g>
			<circle cx={x} cy={y} r={NODE_R} fill={C.panel} stroke={lit ? C.text : C.faint} strokeWidth={3} />
			<text x={x} y={y + 14} textAnchor="middle" style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, fill: C.text}}>{name}</text>
		</g>
	);
};

/** Geldpunkte, die im Kreis laufen (step 4) */
const Flow: React.FC<{f: number}> = ({f}) => (
	<g>
		{[0, 120, 240].map((offset) => {
			const [x, y] = polar(-90 + GAP + ((f * 2.2 + offset) % 360));
			return <circle key={offset} cx={x} cy={y} r={11} fill={C.red} opacity={0.9} />;
		})}
	</g>
);

const Center: React.FC<{t: number}> = ({t}) => (
	<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 1080 - 2 * (CY - 62), opacity: t, transform: `scale(${0.9 + 0.1 * t})`}}>
		<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 44, lineHeight: 1.1, color: C.red, textAlign: 'center', letterSpacing: '-0.01em'}}>
			Zirkuläre
			<br />
			Finanzierung
		</div>
	</AbsoluteFill>
);

export const Loop: React.FC<ShotProps<{step?: number}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const step = p.step ?? 4;
	const grow = prog(f, 4, Math.min(dur * 0.5, 40), easeInOut);
	const tOf = (i: number) => (step === 4 || i < step - 1 ? 1 : i === step - 1 ? grow : 0);
	const colorOf = (i: number) => (step === 4 ? C.red : i === step - 1 ? C.amber : 'rgba(242,242,242,0.55)');
	return (
		<AbsoluteFill>
			<Backdrop glow={step === 4 ? 'rgba(229,72,77,0.1)' : 'rgba(245,165,36,0.06)'} />
			<Svg>
				{ARROWS.map((_, i) => <Arrow key={i} i={i} t={tOf(i)} color={colorOf(i)} textT={i === step - 1 ? prog(f, 10, 12) : tOf(i)} />)}
				{step === 4 ? <Flow f={f} /> : null}
				{NODES.map((n, i) => <Node key={n.name} name={n.name} angle={n.angle} lit={step === 4 || i <= step} />)}
			</Svg>
			{step === 4 ? <Center t={prog(f, 6, 14)} /> : null}
		</AbsoluteFill>
	);
};
