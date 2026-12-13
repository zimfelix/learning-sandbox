// SVG-Bausteine für Diagramme: Raster, Achsenbeschriftung, Punkte, Beschriftungen
import React from 'react';
import {C, F} from '../theme';

export type Box = {x0: number; x1: number; y0: number; y1: number};

/** Ganzflächiges SVG in Videogröße */
export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
		{children}
	</svg>
);

/** Waagerechte Rasterlinien mit Beschriftung links */
export const YGrid: React.FC<{box: Box; ticks: {y: number; label: string}[]; opacity?: number}> = ({box, ticks, opacity = 1}) => (
	<g opacity={opacity}>
		{ticks.map((t) => (
			<g key={t.label}>
				<line x1={box.x0} x2={box.x1} y1={t.y} y2={t.y} stroke={C.line} strokeWidth={1.5} />
				<text x={box.x0 - 18} y={t.y + 8} textAnchor="end" style={{fontFamily: F.mono, fontSize: 22, fill: C.muted}}>
					{t.label}
				</text>
			</g>
		))}
	</g>
);

/** Beschriftung der x-Achse unter dem Diagramm */
export const XTicks: React.FC<{box: Box; ticks: {x: number; label: string}[]; opacity?: number}> = ({box, ticks, opacity = 1}) => (
	<g opacity={opacity}>
		<line x1={box.x0} x2={box.x1} y1={box.y1} y2={box.y1} stroke={C.faint} strokeWidth={2} />
		{ticks.map((t) => (
			<text key={t.label} x={t.x} y={box.y1 + 42} textAnchor="middle" style={{fontFamily: F.mono, fontSize: 22, fill: C.muted}}>
				{t.label}
			</text>
		))}
	</g>
);

/** Leuchtender Punkt */
export const Dot: React.FC<{x: number; y: number; color?: string; r?: number; opacity?: number}> = ({x, y, color = C.text, r = 9, opacity = 1}) => (
	<g opacity={opacity}>
		<circle cx={x} cy={y} r={r * 2.6} fill={color} opacity={0.18} />
		<circle cx={x} cy={y} r={r} fill={color} stroke={C.bg} strokeWidth={3} />
	</g>
);

type LabelProps = {x: number; y: number; children: React.ReactNode; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; opacity?: number};

/** Text mit dunklem Rand, damit er über Linien lesbar bleibt */
export const Label: React.FC<LabelProps> = ({x, y, children, size = 28, color = C.text, anchor = 'start', weight = 700, opacity = 1}) => (
	<text x={x} y={y} textAnchor={anchor} opacity={opacity} style={{fontFamily: F.sans, fontSize: size, fontWeight: weight, fill: color, paintOrder: 'stroke', stroke: C.bg, strokeWidth: 8, strokeLinejoin: 'round'}}>
		{children}
	</text>
);
