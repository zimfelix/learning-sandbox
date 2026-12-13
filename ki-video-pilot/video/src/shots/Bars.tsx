// Balkendiagramme: bars (waagerecht, generisch), users (ChatGPT-Wochennutzer), metr (Erwartung vs. Messung)
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import usersJson from '../data/users.json';
import {fmt, monthYear, prog} from '../lib/anim';
import {C, F, TONE} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, ChartTitle, SourceTag} from '../ui/common';

type Bar = {label: string; value: number; tone?: string};
type BarsProps = {title?: string; unit?: string; bars: Bar[]; max?: number; source?: string};

const TRACK = 1260;

const HBar: React.FC<{bar: Bar; max: number; unit: string; t: number}> = ({bar, max, unit, t}) => {
	const color = bar.tone ? TONE[bar.tone] ?? C.amber : 'rgba(242,242,242,0.38)';
	const decimals = Number.isInteger(bar.value) ? 0 : 1;
	return (
		<div style={{opacity: Math.min(1, t * 3)}}>
			<div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 38, color: C.text, marginBottom: 16}}>{bar.label}</div>
			<div style={{display: 'flex', alignItems: 'center', gap: 30}}>
				<div style={{width: (TRACK * bar.value * t) / max, height: 92, background: color, borderRadius: 6, boxShadow: bar.tone ? `0 0 40px ${color}55` : 'none'}} />
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 60, color: bar.tone ? color : C.text, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
					{fmt(bar.value * t, decimals)}{unit}
				</div>
			</div>
		</div>
	);
};

export const Bars: React.FC<ShotProps<BarsProps>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const max = p.max ?? Math.max(...p.bars.map((b) => b.value)) * 1.05;
	const step = Math.min(14, dur * 0.15);
	return (
		<AbsoluteFill>
			<Backdrop grid />
			<ChartTitle text={p.title} />
			<SourceTag text={p.source} />
			<div style={{position: 'absolute', left: 160, right: 120, top: 250, bottom: 230, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 64}}>
				{p.bars.map((bar, i) => (
					<HBar key={bar.label} bar={bar} max={max} unit={p.unit ?? ''} t={prog(f, 6 + i * step, 30)} />
				))}
			</div>
		</AbsoluteFill>
	);
};

type UserRow = {date: string; users: number; note: string};
const USERS = usersJson as UserRow[];

const UserBar: React.FC<{row: UserRow; t: number; last: boolean}> = ({row, t, last}) => (
	<div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%'}}>
		<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: last ? 46 : 34, color: last ? C.teal : C.text, opacity: t, marginBottom: 12}}>{fmt(row.users * t)}</div>
		<div style={{width: 118, height: `${(row.users / 900) * 78 * t}%`, background: last ? C.teal : 'rgba(242,242,242,0.32)', borderRadius: '6px 6px 0 0', boxShadow: last ? `0 0 50px ${C.teal}66` : 'none'}} />
		<div style={{fontFamily: F.mono, fontSize: 22, color: C.muted, marginTop: 16, height: 30}}>{monthYear(row.date)}</div>
	</div>
);

export const Users: React.FC<ShotProps<{source?: string}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const step = (dur * 0.5) / USERS.length;
	return (
		<AbsoluteFill>
			<Backdrop grid glow="rgba(46,196,182,0.08)" />
			<ChartTitle text="ChatGPT: Nutzer pro Woche (Mio.)" />
			<SourceTag text={p.source} />
			<div style={{position: 'absolute', left: 160, right: 160, top: 230, height: 590, display: 'flex', gap: 20, borderBottom: `2px solid ${C.faint}`}}>
				{USERS.map((row, i) => (
					<UserBar key={row.date} row={row} t={prog(f, 4 + i * step, 22)} last={i === USERS.length - 1} />
				))}
			</div>
		</AbsoluteFill>
	);
};

const METR_BARS = [
	{label: 'Erwartung vorher', value: 24, color: 'rgba(242,242,242,0.75)'},
	{label: 'Gefühl danach', value: 20, color: 'rgba(242,242,242,0.75)'},
	{label: 'Gemessen', value: -19, color: C.red},
];
const ZERO = 560;
const PX_PER_PCT = 8;

const MetrBar: React.FC<{bar: (typeof METR_BARS)[number]; t: number; x: number}> = ({bar, t, x}) => {
	const h = Math.abs(bar.value) * PX_PER_PCT * t;
	const up = bar.value > 0;
	return (
		<div style={{position: 'absolute', left: x - 170, width: 340, top: 0, height: 1080, opacity: t > 0 ? 1 : 0.18}}>
			<div style={{position: 'absolute', top: 214, width: '100%', textAlign: 'center', whiteSpace: 'nowrap', fontFamily: F.sans, fontWeight: 700, fontSize: 32, letterSpacing: '0.04em', color: C.text}}>{bar.label}</div>
			<div style={{position: 'absolute', left: 70, width: 200, top: up ? ZERO - h : ZERO, height: Math.max(h, 2), background: bar.color, boxShadow: up ? 'none' : `0 0 60px ${C.red}88`}} />
			<div style={{position: 'absolute', width: '100%', textAlign: 'center', top: up ? ZERO - h - 92 : ZERO + h + 8, fontFamily: F.sans, fontWeight: 900, fontSize: 76, color: bar.color, opacity: t}}>
				{bar.value > 0 ? '+' : ''}{fmt(bar.value * t)} %
			</div>
		</div>
	);
};

export const Metr: React.FC<ShotProps<{step?: number; source?: string}>> = ({p}) => {
	const f = useCurrentFrame();
	const step = p.step ?? 3;
	return (
		<AbsoluteFill>
			<Backdrop grid />
			<ChartTitle text="Wie viel schneller mit KI? (erfahrene Entwickler)" />
			<SourceTag text={p.source} />
			<div style={{position: 'absolute', left: 300, right: 300, top: ZERO, height: 3, background: C.faint}} />
			<div style={{position: 'absolute', left: 140, top: ZERO - 60, fontFamily: F.sans, fontSize: 24, color: C.teal, lineHeight: 1.2}}>↑ schneller</div>
			<div style={{position: 'absolute', left: 140, top: ZERO + 24, fontFamily: F.sans, fontSize: 24, color: C.red, lineHeight: 1.2}}>↓ langsamer</div>
			{METR_BARS.map((bar, i) => (
				<MetrBar key={bar.label} bar={bar} x={600 + i * 360} t={i + 1 < step ? 1 : i + 1 === step ? prog(f, 4, 26) : 0} />
			))}
		</AbsoluteFill>
	);
};
