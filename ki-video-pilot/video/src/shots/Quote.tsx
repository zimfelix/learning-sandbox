// Zitat in großer Serifenschrift, Wort für Wort eingeblendet, optional mit Porträt (s/w)
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {prog} from '../lib/anim';
import {C, F} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop, Placeholder} from '../ui/common';

type QuoteProps = {text: string; author: string; role?: string; img?: string; imgMissing?: boolean};

const Words: React.FC<{text: string; size: number; window: number}> = ({text, size, window}) => {
	const f = useCurrentFrame();
	const words = text.split(' ');
	const step = Math.min(5, window / words.length);
	return (
		<div style={{fontFamily: F.serif, fontWeight: 500, fontSize: size, lineHeight: 1.22, color: C.text}}>
			{words.map((w, i) => {
				const t = prog(f, 6 + i * step, 12);
				return (
					<span key={i} style={{opacity: t, display: 'inline-block', transform: `translateY(${(1 - t) * 18}px)`, marginRight: '0.26em'}}>
						{w}
					</span>
				);
			})}
		</div>
	);
};

const Attribution: React.FC<{author: string; role?: string; t: number}> = ({author, role, t}) => (
	<div style={{marginTop: 44, opacity: t, transform: `translateX(${(1 - t) * -20}px)`, display: 'flex', alignItems: 'center', gap: 22}}>
		<div style={{width: 60, height: 4, background: C.red}} />
		<div>
			<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.text}}>{author}</div>
			{role ? <div style={{fontFamily: F.sans, fontSize: 26, color: C.muted, marginTop: 6}}>{role}</div> : null}
		</div>
	</div>
);

const Portrait: React.FC<{src: string; missing?: boolean; dur: number}> = ({src, missing, dur}) => {
	const s = 1.04 + 0.06 * (useCurrentFrame() / Math.max(1, dur));
	const mask = 'linear-gradient(90deg, black 55%, transparent 100%)';
	return (
		<AbsoluteFill style={{width: 820, maskImage: mask, WebkitMaskImage: mask, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${s})`, filter: 'grayscale(1) contrast(1.15) brightness(0.8)'}}>
				{missing ? <Placeholder name={src} /> : <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%'}} />}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const Quote: React.FC<ShotProps<QuoteProps>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const withImg = Boolean(p.img);
	const size = p.text.length > 95 ? 62 : p.text.length > 60 ? 70 : 84;
	const words = p.text.split(' ').length;
	return (
		<AbsoluteFill>
			<Backdrop glow="rgba(245,165,36,0.05)" />
			{withImg ? <Portrait src={p.img as string} missing={p.imgMissing} dur={dur} /> : null}
			<div style={{position: 'absolute', left: withImg ? 760 : 220, right: withImg ? 130 : 220, top: 90, bottom: 240, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
				<div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 220, lineHeight: 1, height: 110, marginTop: -40, color: C.red, opacity: prog(f, 0, 10)}}>“</div>
				<Words text={p.text} size={size} window={Math.min(dur * 0.45, words * 5)} />
				<Attribution author={p.author} role={p.role} t={prog(f, Math.min(dur * 0.4, 30), 16)} />
			</div>
		</AbsoluteFill>
	);
};
