// Globale Ebenen über allen Shots: Filmkorn, Vignette, Wasserzeichen, Untertitel
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import type {Beat, Sub} from '../types';

const NOISE_SIZE = 192;
let noiseUrl: string | null = null;

/** Einmalig ein Rauschmuster als PNG-Data-URL erzeugen (deterministisch) */
const noiseTexture = (): string => {
	if (noiseUrl !== null) return noiseUrl;
	if (typeof document === 'undefined') return '';
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = NOISE_SIZE;
	const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
	const img = ctx.createImageData(NOISE_SIZE, NOISE_SIZE);
	for (let i = 0; i < img.data.length; i += 4) {
		const v = random(`grain-${i}`) * 255;
		img.data.set([v, v, v, 255], i);
	}
	ctx.putImageData(img, 0, 0);
	noiseUrl = canvas.toDataURL('image/png');
	return noiseUrl;
};

export const Grain: React.FC = () => {
	const f = useCurrentFrame();
	const x = Math.floor(random(`gx-${f}`) * NOISE_SIZE);
	const y = Math.floor(random(`gy-${f}`) * NOISE_SIZE);
	return (
		<AbsoluteFill
			style={{
				backgroundImage: `url(${noiseTexture()})`,
				backgroundPosition: `${x}px ${y}px`,
				opacity: 0.09,
				mixBlendMode: 'overlay',
				pointerEvents: 'none',
			}}
		/>
	);
};

export const Vignette: React.FC = () => (
	<AbsoluteFill
		style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.62) 100%)'}}
	/>
);

export const Watermark: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			top: 46,
			right: 64,
			fontFamily: F.sans,
			fontWeight: 800,
			fontSize: 24,
			letterSpacing: '0.32em',
			color: C.text,
			opacity: 0.5,
		}}
	>
		KI·PILOT
	</div>
);

const findSub = (beats: Beat[], frame: number): Sub | null => {
	const beat = beats.find((b) => frame >= b.from && frame < b.from + b.dur);
	if (!beat) return null;
	const rel = frame - beat.from;
	return beat.subs.find((s) => rel >= s.from && rel < s.from + s.dur) ?? null;
};

const SUB_BOX: React.CSSProperties = {
	background: 'rgba(6,8,10,0.74)',
	padding: '10px 30px 12px',
	borderRadius: 10,
	fontFamily: F.sans,
	fontWeight: 600,
	fontSize: 44,
	lineHeight: 1.3,
	color: '#fff',
	textAlign: 'center',
	maxWidth: 1500,
};

export const Subtitles: React.FC<{beats: Beat[]}> = ({beats}) => {
	const sub = findSub(beats, useCurrentFrame());
	if (!sub) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 58, display: 'flex', justifyContent: 'center'}}>
			<div style={SUB_BOX}>
				{sub.lines.map((line, i) => (
					<div key={i}>{line}</div>
				))}
			</div>
		</div>
	);
};
