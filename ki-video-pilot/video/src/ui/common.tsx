// Wiederverwendbare Bausteine für alle Shots
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {easeInOut, prog} from '../lib/anim';
import {C, F} from '../theme';

/** Dunkler Hintergrund mit leichtem Lichtschein, optional Raster */
export const Backdrop: React.FC<{glow?: string; grid?: boolean}> = ({glow = 'rgba(46,196,182,0.06)', grid}) => (
	<AbsoluteFill style={{background: C.bg}}>
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${glow} 0%, rgba(0,0,0,0) 65%)`}} />
		{grid ? (
			<AbsoluteFill
				style={{
					backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
					backgroundSize: '120px 120px',
					opacity: 0.35,
					maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
				}}
			/>
		) : null}
	</AbsoluteFill>
);

/** Langsame Kamerafahrt (Push-in) für Grafiken, damit jede Einstellung lebt */
export const Drift: React.FC<{dur: number; amount?: number; children: React.ReactNode}> = ({dur, amount = 0.04, children}) => {
	const t = easeInOut(Math.min(1, useCurrentFrame() / Math.max(1, dur)));
	return <AbsoluteFill style={{transform: `scale(${1 + amount * t}) translateY(${-6 * t}px)`}}>{children}</AbsoluteFill>;
};

/** Quellenangabe oben links */
export const SourceTag: React.FC<{text?: string}> = ({text}) => {
	const o = prog(useCurrentFrame(), 6, 12);
	if (!text) return null;
	return (
		<div
			style={{
				position: 'absolute',
				top: 48,
				left: 72,
				maxWidth: 1300,
				fontFamily: F.mono,
				fontSize: 21,
				letterSpacing: '0.04em',
				color: C.muted,
				opacity: o,
			}}
		>
			QUELLE: {text}
		</div>
	);
};

/** Bildunterschrift / Ortsmarke oben links mit rotem Balken */
export const Caption: React.FC<{text: string}> = ({text}) => {
	const t = prog(useCurrentFrame(), 4, 14);
	return (
		<div
			style={{
				position: 'absolute',
				top: 44,
				left: 72,
				display: 'flex',
				alignItems: 'center',
				gap: 16,
				opacity: t,
				transform: `translateX(${(1 - t) * -24}px)`,
			}}
		>
			<div style={{width: 8, height: 40, background: C.red}} />
			<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 28, letterSpacing: '0.08em', color: C.text, textTransform: 'uppercase', textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
				{text}
			</div>
		</div>
	);
};

/** Platzhalter für noch fehlende Bilder: dunkler Verlauf + Dateiname */
export const Placeholder: React.FC<{name: string}> = ({name}) => (
	<AbsoluteFill
		style={{
			background: 'radial-gradient(ellipse at 40% 35%, #26303c 0%, #141a21 45%, #07090b 100%)',
			alignItems: 'center',
			justifyContent: 'center',
		}}
	>
		<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 26px)'}} />
		<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: '0.2em', color: C.amber, opacity: 0.8}}>BILD FEHLT</div>
		<div style={{fontFamily: F.mono, fontSize: 34, color: C.muted, marginTop: 14}}>{name}</div>
	</AbsoluteFill>
);

/** Überschrift für Diagramme */
export const ChartTitle: React.FC<{text?: string; top?: number}> = ({text, top = 104}) => {
	const t = prog(useCurrentFrame(), 0, 14);
	if (!text) return null;
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 120,
				right: 120,
				fontFamily: F.sans,
				fontWeight: 800,
				fontSize: 50,
				color: C.text,
				opacity: t,
				transform: `translateY(${(1 - t) * 16}px)`,
			}}
		>
			{text}
		</div>
	);
};
