// Stille Karten: Titel, Kapitel (mit Blitz/Glitch) und Abspann
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Flash, Glitch} from '../layers/Glitch';
import {prog} from '../lib/anim';
import {C, F} from '../theme';
import type {Credits, ShotProps, Timeline} from '../types';
import {Backdrop} from '../ui/common';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Glitch am Anfang (abklingend) und kurz vor dem Schnitt am Ende */
const edgeGlitch = (f: number, dur: number): number =>
	Math.max(interpolate(f, [0, 12], [1, 0], clamp), interpolate(f, [dur - 7, dur - 1], [0, 0.75], clamp));

const TitleText: React.FC<{meta: Timeline['meta']}> = ({meta}) => {
	const f = useCurrentFrame();
	const [first, ...rest] = meta.title.split(' oder ');
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
			<div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 150, lineHeight: 1.02, color: C.text}}>
				{first} <span style={{fontStyle: 'italic', fontWeight: 400, color: C.muted}}>oder</span>
				<br />
				{rest.join(' oder ')}
			</div>
			<div style={{width: 760 * prog(f, 10, 24), height: 6, background: C.red, margin: '42px 0 36px'}} />
			<div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 34, letterSpacing: '0.3em', color: C.muted, opacity: prog(f, 18, 18)}}>
				{meta.subtitle.toUpperCase()}
			</div>
		</AbsoluteFill>
	);
};

export const TitleCard: React.FC<ShotProps<{meta: Timeline['meta']}>> = ({p, dur}) => (
	<AbsoluteFill>
		<Backdrop glow="rgba(229,72,77,0.09)" />
		<Glitch strength={edgeGlitch(useCurrentFrame(), dur)} seed="title">
			<TitleText meta={p.meta} />
		</Glitch>
		<Flash len={10} />
	</AbsoluteFill>
);

const ChapterText: React.FC<{num: string; title: string}> = ({num, title}) => {
	const f = useCurrentFrame();
	const size = Math.min(130, Math.floor(1650 / (title.length * 0.6)));
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
			<div style={{position: 'absolute', fontFamily: F.sans, fontWeight: 900, fontSize: 560, color: 'transparent', WebkitTextStroke: '3px rgba(242,242,242,0.13)', letterSpacing: '-0.04em'}}>{num}</div>
			<div style={{fontFamily: F.mono, fontSize: 32, letterSpacing: '0.4em', color: C.red, marginBottom: 26}}>KAPITEL {num}</div>
			<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: size, color: C.text, letterSpacing: '-0.02em'}}>{title}</div>
			<div style={{width: 300 * prog(f, 6, 20), height: 5, background: C.red, marginTop: 34}} />
		</AbsoluteFill>
	);
};

export const ChapterCard: React.FC<ShotProps<{num: string; title: string}>> = ({p, dur}) => (
	<AbsoluteFill>
		<Backdrop glow="rgba(229,72,77,0.08)" />
		<Glitch strength={edgeGlitch(useCurrentFrame(), dur)} seed={`ch${p.num}`}>
			<ChapterText num={p.num} title={p.title} />
		</Glitch>
		<Flash len={9} />
	</AbsoluteFill>
);

const Column: React.FC<{title: string; children: React.ReactNode; delay: number}> = ({title, children, delay}) => (
	<div style={{flex: 1, opacity: prog(useCurrentFrame(), delay, 15)}}>
		<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: '0.25em', color: C.amber, marginBottom: 18}}>{title}</div>
		<div style={{fontFamily: F.sans, fontSize: 24, lineHeight: 1.5, color: C.text, opacity: 0.78}}>{children}</div>
	</div>
);

const CreditColumns: React.FC<{c: Credits}> = ({c}) => (
	<div style={{display: 'flex', gap: 70, marginTop: 50}}>
		<Column title="QUELLEN" delay={6}>
			{c.sources.join(' · ')}
		</Column>
		<Column title="BILDER" delay={12}>
			<div>KI-Bilder: lokal generiert mit Z-Image-Turbo (Apache 2.0)</div>
			{c.images.map((img) => (
				<div key={img.file} style={{marginTop: 10}}>„{img.title}“ – {img.author}, {img.license}, Wikimedia Commons</div>
			))}
		</Column>
		<Column title="MUSIK & STIMME" delay={18}>
			<div>{c.music.map((m) => `„${m.title}“`).join(', ')}</div>
			<div>Kevin MacLeod (incompetech.com), Lizenz: CC BY 4.0</div>
			<div style={{marginTop: 10}}>Stimme: Piper TTS, thorsten-high (CC0)</div>
			<div>Schnitt: Remotion (React)</div>
		</Column>
	</div>
);

export const CreditsCard: React.FC<ShotProps<{credits: Credits; meta: Timeline['meta']}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Backdrop glow="rgba(242,242,242,0.04)" />
			<div style={{position: 'absolute', left: 150, right: 150, top: 120, transform: `translateY(${-20 * (f / dur)}px)`}}>
				<div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 64, color: C.text, opacity: prog(f, 0, 12)}}>{p.meta.title}</div>
				<div style={{fontFamily: F.sans, fontSize: 28, color: C.text, opacity: 0.8 * prog(f, 4, 12), marginTop: 14}}>
					Recherche, Skript, Grafiken, Schnitt und Stimme: KI (Claude) · Ziel: ein Mensch
				</div>
				<CreditColumns c={p.credits} />
				<div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 26, color: C.text, marginTop: 54, opacity: prog(f, 24, 15)}}>
					Alle Quellen mit Links in der Videobeschreibung.
				</div>
			</div>
		</AbsoluteFill>
	);
};
