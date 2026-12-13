// Typografische Shots: kinetic (große Zeilen), strike (Namen durchstreichen), checklist, split
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {prog} from '../lib/anim';
import {C, F, TONE} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, SourceTag} from '../ui/common';

/** Text mit animierter roter Durchstreichung (t = 0..1) */
const Struck: React.FC<{t: number; thickness: number; children: React.ReactNode}> = ({t, thickness, children}) => (
	<span style={{position: 'relative', display: 'inline-block', opacity: 1 - 0.45 * t}}>
		{children}
		<span style={{position: 'absolute', left: '-3%', width: '106%', top: '52%', height: thickness, marginTop: -thickness / 2, background: C.red, transform: `scaleX(${t})`, transformOrigin: 'left center', borderRadius: 4}} />
	</span>
);

type KineticProps = {lines: string[]; accent?: number; strike?: boolean; source?: string};

const sizeFor = (lines: string[]): number => Math.min(170, Math.floor(1650 / (Math.max(...lines.map((l) => l.length)) * 0.56)));

const KineticLine: React.FC<{text: string; i: number; size: number; color: string; strikeAt: number | null}> = ({text, i, size, color, strikeAt}) => {
	const f = useCurrentFrame();
	const t = prog(f, 2 + i * 9, 16);
	const s = strikeAt === null ? 0 : prog(f, strikeAt, 12);
	return (
		<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: size, lineHeight: 1.12, color, letterSpacing: '-0.02em', opacity: t, transform: `translateY(${(1 - t) * 50}px)`, filter: `blur(${(1 - t) * 10}px)`}}>
			<Struck t={s} thickness={Math.max(8, size * 0.09)}>
				{text}
			</Struck>
		</div>
	);
};

export const Kinetic: React.FC<ShotProps<KineticProps>> = ({p, dur}) => {
	const size = sizeFor(p.lines);
	const strikeStart = Math.max(p.lines.length * 9 + 14, dur * 0.4);
	return (
		<AbsoluteFill>
			<Backdrop glow="rgba(245,165,36,0.06)" />
			<SourceTag text={p.source} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingBottom: 150, gap: size * 0.28}}>
				{p.lines.map((line, i) => (
					<KineticLine key={i} text={line} i={i} size={size} color={i === p.accent ? C.amber : C.text} strikeAt={p.strike ? strikeStart + i * 14 : null} />
				))}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const StrikeList: React.FC<ShotProps<{items: string[]}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const step = (dur * 0.75 - 14) / p.items.length;
	return (
		<AbsoluteFill>
			<Backdrop glow="rgba(229,72,77,0.07)" />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 150, gap: 6}}>
				{p.items.map((item, i) => (
					<div key={item} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 82, color: C.text, opacity: prog(f, i * 4, 10)}}>
						<Struck t={prog(f, 14 + i * step, 10)} thickness={9}>
							{item}
						</Struck>
					</div>
				))}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const CheckBox: React.FC<{t: number}> = ({t}) => (
	<svg width={70} height={70} viewBox="0 0 70 70" style={{flexShrink: 0}}>
		<rect x={4} y={4} width={62} height={62} rx={10} fill="none" stroke={t > 0 ? C.teal : C.faint} strokeWidth={4} />
		<path d="M18 36 L30 48 L53 22" fill="none" stroke={C.teal} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
	</svg>
);

export const Checklist: React.FC<ShotProps<{items: string[]; title?: string}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const step = (dur * 0.7) / p.items.length;
	return (
		<AbsoluteFill>
			<Backdrop glow="rgba(46,196,182,0.06)" />
			<div style={{position: 'absolute', left: 260, right: 200, top: 150, display: 'flex', flexDirection: 'column', gap: 54}}>
				<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 34, letterSpacing: '0.16em', color: C.amber, opacity: prog(f, 0, 12)}}>
					{(p.title ?? 'Darauf solltest du achten').toUpperCase()}
				</div>
				{p.items.map((item, i) => (
					<div key={item} style={{display: 'flex', alignItems: 'center', gap: 40, opacity: prog(f, 6 + i * step, 12)}}>
						<CheckBox t={prog(f, 16 + i * step, 14)} />
						<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 52, color: C.text}}>{item}</div>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

type Side = {value: string; label: string; tone?: string};

const Half: React.FC<{side: Side; t: number}> = ({side, t}) => (
	<div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: t, transform: `translateY(${(1 - t) * 30}px)`}}>
		<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 220, lineHeight: 1, color: TONE[side.tone ?? 'neutral'] ?? C.text, letterSpacing: '-0.03em'}}>{side.value}</div>
		<div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 46, color: C.text, opacity: 0.85, marginTop: 30, textAlign: 'center', maxWidth: 700}}>{side.label}</div>
	</div>
);

export const Split: React.FC<ShotProps<{left: Side; right: Side; source?: string}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Backdrop />
			<SourceTag text={p.source} />
			<div style={{position: 'absolute', left: 959, top: 200, width: 2, height: 520 * prog(f, 0, 18), background: C.line}} />
			<AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', paddingBottom: 160}}>
				<Half side={p.left} t={prog(f, 2, 16)} />
				<Half side={p.right} t={prog(f, dur * 0.32, 16)} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
