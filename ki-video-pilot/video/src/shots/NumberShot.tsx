// Große, hochzählende Zahl mit Einheit, Beschriftung und Quelle
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fmt, prog} from '../lib/anim';
import {C, F, TONE} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, SourceTag} from '../ui/common';

type NumberProps = {value: number; decimals?: number; prefix?: string; suffix?: string; label?: string; tone?: string; source?: string};

const GLOW: Record<string, string> = {down: 'rgba(229,72,77,0.16)', up: 'rgba(46,196,182,0.13)'};

const BigValue: React.FC<{text: string; suffix?: string; color: string}> = ({text, suffix, color}) => (
	<div style={{fontFamily: F.sans, fontWeight: 900, color, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.03em', whiteSpace: 'nowrap', lineHeight: 1}}>
		<span style={{fontSize: 250}}>{text}</span>
		{suffix ? <span style={{fontSize: 112, marginLeft: 8, letterSpacing: '-0.01em'}}>{suffix.trim()}</span> : null}
	</div>
);

const Label: React.FC<{text?: string; t: number}> = ({text, t}) =>
	text ? (
		<div style={{marginTop: 36, maxWidth: 1300, textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: 44, lineHeight: 1.3, color: C.text, opacity: 0.85 * t, transform: `translateY(${(1 - t) * 20}px)`}}>
			{text}
		</div>
	) : null;

export const NumberShot: React.FC<ShotProps<NumberProps>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const t = prog(f, 3, Math.min(40, dur * 0.55));
	const color = TONE[p.tone ?? 'neutral'] ?? C.text;
	const line = prog(f, 12, 22);
	return (
		<AbsoluteFill>
			<Backdrop glow={GLOW[p.tone ?? ''] ?? 'rgba(245,165,36,0.07)'} />
			<SourceTag text={p.source} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 170}}>
				<BigValue text={`${p.prefix ?? ''}${fmt(p.value * t, p.decimals ?? 0)}`} suffix={p.suffix} color={color} />
				<div style={{width: 520 * line, height: 6, background: color, marginTop: 28, opacity: 0.9}} />
				<Label text={p.label} t={prog(f, 14, 16)} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
