// Bild mit Ken-Burns-Bewegung, Farb-Grading, optional Bildunterschrift, contain und Glitch
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Glitch} from '../layers/Glitch';
import {glitchBurst, kenBurns} from '../lib/anim';
import type {ShotProps} from '../types';
import {Caption, Placeholder} from '../ui/common';

type ImageProps = {src: string; move?: string; grade?: string; caption?: string; fit?: string; fx?: string; missing?: boolean};

const FILTERS: Record<string, string> = {
	cold: 'saturate(0.55) contrast(1.12) brightness(0.86)',
	warm: 'saturate(0.8) sepia(0.18) contrast(1.1) brightness(0.88)',
	sepia: 'sepia(0.85) saturate(0.85) contrast(1.15) brightness(0.84)',
	bw: 'grayscale(1) contrast(1.25) brightness(0.9)',
};

const TINTS: Record<string, string> = {
	cold: 'rgba(40,95,150,0.38)',
	warm: 'rgba(245,165,36,0.22)',
	sepia: 'rgba(120,80,30,0.18)',
	bw: 'rgba(0,0,0,0)',
};

/** Farbstich + Abdunklung unten (Lesbarkeit der Untertitel) */
const GradeTint: React.FC<{grade: string}> = ({grade}) => (
	<>
		<AbsoluteFill style={{background: TINTS[grade] ?? TINTS.cold, mixBlendMode: 'soft-light'}} />
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />
	</>
);

const cover: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover'};

/** Bild im Format „contain“: unscharfer, dunkler Hintergrund aus demselben Bild */
const Contained: React.FC<{src: string}> = ({src}) => (
	<AbsoluteFill>
		<Img src={staticFile(src)} style={{...cover, filter: 'blur(36px) brightness(0.35)', transform: 'scale(1.15)'}} />
		<AbsoluteFill style={{padding: '70px 160px 150px'}}>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 20px 50px rgba(0,0,0,0.7))'}} />
		</AbsoluteFill>
	</AbsoluteFill>
);

const Picture: React.FC<{p: ImageProps}> = ({p}) => {
	if (p.missing) return <Placeholder name={p.src} />;
	if (p.fit === 'contain') return <Contained src={p.src} />;
	return <Img src={staticFile(p.src)} style={cover} />;
};

export const ImageShot: React.FC<ShotProps<ImageProps>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const grade = p.grade ?? 'cold';
	const amount = p.fit === 'contain' ? 0.45 : 1;
	const strength = p.fx === 'glitch' ? glitchBurst(f, dur, p.src) : 0;
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<Glitch strength={strength} seed={p.src}>
				<AbsoluteFill style={{transform: kenBurns(p.move, f / Math.max(1, dur - 1), amount), filter: FILTERS[grade] ?? FILTERS.cold}}>
					<Picture p={p} />
				</AbsoluteFill>
				<GradeTint grade={grade} />
			</Glitch>
			{p.caption ? <Caption text={p.caption} /> : null}
		</AbsoluteFill>
	);
};
