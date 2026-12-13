// Börsenticker: Laufband, hochzählender Kurs, Veränderung und Mini-Verlauf
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import nvdaJson from '../data/nvda.json';
import {easeInOut, fmt, prog} from '../lib/anim';
import {areaPath, linear, linePath, partial, type Pt} from '../lib/chart';
import {C, F, TONE} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop} from '../ui/common';
import {Dot, Svg} from '../ui/chart';

type TickerProps = {symbol: string; value: string; delta?: string; tone?: string};

const SPARK = (nvdaJson as [string, number][]).filter(([d]) => d <= '2026-10-06'); // bis zum Rekordschluss 239,24 $
const sx = linear(0, SPARK.length - 1, 1060, 1760);
const sy = linear(0, 250, 760, 300);
const SPARK_PTS: Pt[] = SPARK.map(([, v], i) => [sx(i), sy(v)]);

/** „239,24 $“ → Zahl, Nachkommastellen und Einheit */
const parseValue = (text: string): {num: number; decimals: number; unit: string} | null => {
	const m = text.match(/^([\d.]+)(?:,(\d+))?\s*(.*)$/);
	if (!m) return null;
	return {num: Number(`${m[1].replace(/\./g, '')}.${m[2] ?? '0'}`), decimals: (m[2] ?? '').length, unit: m[3]};
};

const Tape: React.FC<{text: string; color: string}> = ({text, color}) => {
	const f = useCurrentFrame();
	const item = `${text}   ●   `;
	return (
		<div style={{position: 'absolute', top: 130, left: 0, right: 0, height: 64, background: 'rgba(242,242,242,0.05)', borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}`, overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
			<div style={{whiteSpace: 'pre', fontFamily: F.mono, fontSize: 28, color, transform: `translateX(${-f * 4}px)`}}>{item.repeat(8)}</div>
		</div>
	);
};

const Spark: React.FC<{t: number; color: string}> = ({t, color}) => {
	const pts = partial(SPARK_PTS, t);
	const tip = pts[pts.length - 1];
	return (
		<Svg>
			<path d={areaPath(pts, 760)} fill={color} opacity={0.1} />
			<path d={linePath(pts)} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" />
			<Dot x={tip[0]} y={tip[1]} color={color} r={10} />
			<text x={1060} y={800} style={{fontFamily: F.mono, fontSize: 22, fill: C.muted}}>Schlusskurse 12/2022 – 10/2026</text>
		</Svg>
	);
};

export const Ticker: React.FC<ShotProps<TickerProps>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const color = TONE[p.tone ?? 'up'] ?? C.teal;
	const parsed = parseValue(p.value);
	const t = prog(f, 2, Math.min(36, dur * 0.6));
	const shown = parsed ? `${fmt(parsed.num * (0.6 + 0.4 * t), parsed.decimals)} ${parsed.unit}` : p.value;
	const arrow = p.tone === 'down' ? '▼' : '▲';
	return (
		<AbsoluteFill>
			<Backdrop glow="rgba(46,196,182,0.08)" grid />
			<Tape text={`${p.symbol} ${arrow} ${p.value} · ${p.delta ?? ''}`.toUpperCase()} color={color} />
			<Spark t={prog(f, 4, dur * 0.7, easeInOut)} color={color} />
			<div style={{position: 'absolute', left: 170, top: 330}}>
				<div style={{fontFamily: F.mono, fontSize: 34, letterSpacing: '0.2em', color: C.amber}}>NASDAQ: {p.symbol}</div>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 190, color: C.text, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.03em', lineHeight: 1.1}}>{shown}</div>
				<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 42, color, opacity: prog(f, 10, 12)}}>{arrow} {p.delta}</div>
			</div>
		</AbsoluteFill>
	);
};
