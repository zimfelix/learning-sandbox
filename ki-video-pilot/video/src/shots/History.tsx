// Erklär-Grafiken: timeline (KI-Geschichte), levels (drei Ebenen des Urteils), pipeline (Produktionsablauf)
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {easeInOut, prog} from '../lib/anim';
import {C, F} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, ChartTitle} from '../ui/common';

type Event = {year: string; label: string; cold?: boolean};

const LINE_Y = 470;
const X0 = 200;
const X1 = 1720;

const EventMark: React.FC<{e: Event; x: number; t: number; last: boolean}> = ({e, x, t, last}) => {
	const color = e.cold ? C.ice : last ? C.red : C.text;
	return (
		<div style={{position: 'absolute', left: x - 150, width: 300, top: LINE_Y - 120, textAlign: 'center', opacity: 0.25 + 0.75 * t}}>
			<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 58, color, height: 80}}>{e.year}</div>
			<div style={{margin: '12px auto', width: 26, height: 26, borderRadius: 13, background: t > 0.5 ? color : C.bg, border: `4px solid ${color}`, boxShadow: t > 0.5 ? `0 0 24px ${color}` : 'none'}} />
			<div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: e.cold ? C.ice : C.text, marginTop: 14}}>{e.label}</div>
			{last ? <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: '0.2em', color: C.red, marginTop: 18, opacity: t}}>WIR SIND HIER</div> : null}
		</div>
	);
};

export const Timeline: React.FC<ShotProps<{events: Event[]}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const n = p.events.length;
	const head = prog(f, 4, dur * 0.7, easeInOut) * (n - 1);
	const xs = p.events.map((_, i) => X0 + ((X1 - X0) * i) / (n - 1));
	return (
		<AbsoluteFill>
			<Backdrop grid />
			<ChartTitle text="Hype und Ernüchterung: KI seit 1958" />
			<div style={{position: 'absolute', left: X0, width: X1 - X0, top: LINE_Y - 2, height: 4, background: C.line}} />
			<div style={{position: 'absolute', left: X0, width: (X1 - X0) * (head / (n - 1)), top: LINE_Y - 2, height: 4, background: C.text}} />
			{p.events.map((e, i) => (
				<EventMark key={e.year} e={e} x={xs[i]} t={prog(head, i - 0.3, 0.3, (x) => x)} last={i === n - 1} />
			))}
		</AbsoluteFill>
	);
};

const LEVELS = [
	{n: 1, name: 'Börse', verdict: 'überhypt', color: C.red},
	{n: 2, name: 'Unternehmen', verdict: 'zu früh', color: C.amber},
	{n: 3, name: 'Technologie', verdict: 'unterschätzt', color: C.teal},
];

const LevelCard: React.FC<{lv: (typeof LEVELS)[number]; active: number; i: number}> = ({lv, active, i}) => {
	const f = useCurrentFrame();
	const on = lv.n === active;
	const shown = lv.n <= active;
	const v = on ? prog(f, 8, 14) : shown ? 1 : 0;
	return (
		<div style={{height: 160, display: 'flex', alignItems: 'center', padding: '0 60px', background: C.panel, borderRadius: 18, border: `3px solid ${on ? lv.color : C.line}`, boxShadow: on ? `0 0 60px ${lv.color}40` : 'none', opacity: (active === 0 || on ? 1 : 0.45) * prog(f, i * 5, 12), transform: `scale(${on ? 1.03 : 1})`}}>
			<div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: '0.2em', color: C.muted, width: 200}}>EBENE {lv.n}</div>
			<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 64, color: C.text, flex: 1}}>{lv.name}</div>
			<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: lv.color, opacity: v, transform: `translateX(${(1 - v) * 30}px)`}}>{shown ? lv.verdict : ''}</div>
			{!shown ? <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: C.faint}}>?</div> : null}
		</div>
	);
};

export const Levels: React.FC<ShotProps<{active?: number}>> = ({p}) => (
	<AbsoluteFill>
		<Backdrop />
		<ChartTitle text="Überhypt oder unterschätzt? Es kommt auf die Ebene an." />
		<div style={{position: 'absolute', left: 220, right: 220, top: 240, display: 'flex', flexDirection: 'column', gap: 40}}>
			{LEVELS.map((lv, i) => <LevelCard key={lv.n} lv={lv} active={p.active ?? 0} i={i} />)}
		</div>
	</AbsoluteFill>
);

const STEPS = [
	{name: 'Recherche', tool: 'Claude + Websuche'},
	{name: 'Skript', tool: 'Claude'},
	{name: 'Bilder', tool: 'Z-Image-Turbo (lokal)'},
	{name: 'Stimme', tool: 'Piper TTS (lokal)'},
	{name: 'Schnitt', tool: 'Remotion (React)'},
	{name: 'Render', tool: 'FFmpeg → MP4'},
];
const BOX_W = 232;
const ARROW_W = 46;
const START_X = (1920 - (STEPS.length * BOX_W + (STEPS.length - 1) * ARROW_W)) / 2;

const StepBox: React.FC<{s: (typeof STEPS)[number]; i: number; t: number}> = ({s, i, t}) => (
	<div style={{position: 'absolute', left: START_X + i * (BOX_W + ARROW_W), top: 430, width: BOX_W, height: 190, borderRadius: 16, background: C.panel, border: `3px solid ${t > 0.5 ? C.teal : C.line}`, boxShadow: t > 0.5 ? `0 0 40px ${C.teal}40` : 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: 0.35 + 0.65 * t}}>
		<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 38, color: C.text}}>{s.name}</div>
		<div style={{fontFamily: F.mono, fontSize: 22, color: C.muted, textAlign: 'center', padding: '0 12px', lineHeight: 1.35}}>{s.tool}</div>
		{i < STEPS.length - 1 ? <div style={{position: 'absolute', right: -ARROW_W + 6, top: 58, fontFamily: F.sans, fontWeight: 800, fontSize: 56, color: t > 0.5 ? C.teal : C.faint}}>›</div> : null}
	</div>
);

export const Pipeline: React.FC<ShotProps<Record<string, never>>> = ({dur}) => {
	const f = useCurrentFrame();
	const head = prog(f, 14, dur * 0.65, easeInOut) * STEPS.length;
	return (
		<AbsoluteFill>
			<Backdrop grid glow="rgba(46,196,182,0.07)" />
			<ChartTitle text="So entstand dieses Video" />
			<div style={{position: 'absolute', left: START_X, top: 290, display: 'flex', alignItems: 'center', gap: 18, opacity: prog(f, 2, 12)}}>
				<div style={{padding: '12px 24px', borderRadius: 999, border: `3px solid ${C.amber}`, fontFamily: F.sans, fontWeight: 800, fontSize: 30, color: C.amber}}>Mensch: Ziel vorgeben</div>
				<div style={{fontFamily: F.sans, fontSize: 28, color: C.muted}}>↓ danach alles KI</div>
			</div>
			{STEPS.map((s, i) => <StepBox key={s.name} s={s} i={i} t={prog(head, i, 0.6, (x) => x)} />)}
		</AbsoluteFill>
	);
};
