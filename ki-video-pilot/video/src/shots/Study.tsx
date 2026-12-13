// Studien-Grafiken: waffle (10×10 Felder) und rct (Zufallszuteilung „mit KI“ / „ohne KI“)
import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {easeInOut, prog} from '../lib/anim';
import {C, F} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, ChartTitle, SourceTag} from '../ui/common';

const CELL = 54;
const GAP = 10;

/** lit zufällige, aber feste Felder aus 100 auswählen */
const litCells = (lit: number): Set<number> => {
	const order = Array.from({length: 100}, (_, i) => i).sort((a, b) => random(`w${a}`) - random(`w${b}`));
	return new Set(order.slice(0, lit));
};

const Cell: React.FC<{i: number; lit: boolean; f: number; dur: number}> = ({i, lit, f, dur}) => {
	const appear = prog(f, ((i % 10) + Math.floor(i / 10)) * 1.1, 8);
	const sort = prog(f, dur * 0.35, 16);
	const color = lit ? C.teal : `rgba(229,72,77,${0.25 + 0.35 * (1 - sort)})`;
	return (
		<div style={{width: CELL, height: CELL, borderRadius: 8, background: sort > 0 ? color : 'rgba(242,242,242,0.35)', opacity: appear, transform: `scale(${0.6 + 0.4 * appear})`, boxShadow: lit && sort > 0 ? `0 0 ${30 * sort}px ${C.teal}` : 'none'}} />
	);
};

export const Waffle: React.FC<ShotProps<{lit: number; label?: string; source?: string}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const lit = litCells(p.lit);
	return (
		<AbsoluteFill>
			<Backdrop />
			<SourceTag text={p.source} />
			<div style={{position: 'absolute', left: 190, top: 150, width: 10 * CELL + 9 * GAP, display: 'flex', flexWrap: 'wrap', gap: GAP}}>
				{Array.from({length: 100}, (_, i) => <Cell key={i} i={i} lit={lit.has(i)} f={f} dur={dur} />)}
			</div>
			<div style={{position: 'absolute', left: 900, right: 140, top: 250, opacity: prog(f, dur * 0.4, 14)}}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 200, lineHeight: 1, color: C.red}}>{100 - p.lit} %</div>
				<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, color: C.text, marginTop: 10}}>ohne messbaren Effekt</div>
				<div style={{fontFamily: F.sans, fontSize: 32, lineHeight: 1.35, color: C.muted, marginTop: 34}}>{p.label}</div>
			</div>
		</AbsoluteFill>
	);
};

const CARDS = 10;
const ORIGIN = {x: 200, y: 455};
const DIE = {x: 720, y: 455};
const LANES = [{label: 'mit KI', y: 300, color: C.amber}, {label: 'ohne KI', y: 610, color: 'rgba(242,242,242,0.7)'}];

/** Ausgeglichene Zufallszuteilung: je 5 Karten pro Spur, Reihenfolge fest per Seed */
const assignments = (): number[] =>
	Array.from({length: CARDS}, (_, i) => ({lane: i % 2, key: random(`rct-${i}`)}))
		.sort((a, b) => a.key - b.key)
		.map((c) => c.lane);

const TaskCard: React.FC<{i: number; lane: number; slot: number; start: number}> = ({i, lane, slot, start}) => {
	const f = useCurrentFrame();
	const a = prog(f, start, 14, easeInOut);
	const b = prog(f, start + 14, 16, easeInOut);
	const tx = interpolate(b, [0, 1], [DIE.x, 1050 + slot * 140]);
	const x = interpolate(a, [0, 1], [ORIGIN.x, DIE.x]) + (b > 0 ? tx - DIE.x : 0);
	const y = interpolate(b, [0, 1], [DIE.y, LANES[lane].y]);
	const color = b > 0.5 ? LANES[lane].color : C.text;
	return (
		<div style={{position: 'absolute', left: x - 56, top: y - 36, width: 112, height: 72, borderRadius: 10, border: `3px solid ${color}`, background: C.panel, opacity: prog(f, start - 4, 6), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontSize: 24, color}}>
			#{i + 1}
		</div>
	);
};

const Lane: React.FC<{label: string; y: number; color: string}> = ({label, y, color}) => (
	<>
		<div style={{position: 'absolute', left: 980, right: 120, top: y - 58, height: 116, border: `2px dashed ${C.line}`, borderRadius: 16}} />
		<div style={{position: 'absolute', left: 990, top: y - 108, fontFamily: F.sans, fontWeight: 800, fontSize: 38, color}}>{label}</div>
	</>
);

const Die: React.FC = () => (
	<div style={{position: 'absolute', left: DIE.x - 70, top: DIE.y - 70, width: 140, height: 140, borderRadius: 24, border: `4px solid ${C.text}`, background: C.panel, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', padding: 20, gap: 8}}>
		{[1, 0, 1, 0, 1, 0, 1, 0, 1].map((on, i) => <div key={i} style={{borderRadius: 999, background: on ? C.text : 'transparent'}} />)}
		<div style={{position: 'absolute', top: 156, left: -40, right: -40, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 30, color: C.muted}}>Zufall</div>
	</div>
);

export const Rct: React.FC<ShotProps<{source?: string}>> = ({p, dur}) => {
	const lanes = assignments();
	const step = (dur * 0.62) / CARDS;
	return (
		<AbsoluteFill>
			<Backdrop grid />
			<ChartTitle text="Randomisierte Studie: echte Aufgaben, Zufall entscheidet" />
			<SourceTag text={p.source} />
			<div style={{position: 'absolute', left: ORIGIN.x - 90, top: ORIGIN.y + 60, width: 180, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 30, color: C.muted}}>Aufgaben</div>
			{LANES.map((l) => <Lane key={l.label} {...l} />)}
			<Die />
			{lanes.map((lane, i) => (
				<TaskCard key={i} i={i} lane={lane} slot={lanes.slice(0, i).filter((v) => v === lane).length} start={6 + i * step} />
			))}
		</AbsoluteFill>
	);
};
