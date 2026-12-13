// Glitch (RGB-Versatz + verschobene Streifen) und weißer Blitz für Übergänge
import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';

const ghost = (dx: number, hue: number, opacity: number): React.CSSProperties => ({
	transform: `translateX(${dx}px)`,
	mixBlendMode: 'screen',
	opacity,
	filter: `sepia(1) saturate(8) hue-rotate(${hue}deg) brightness(0.9)`,
});

const Slices: React.FC<{strength: number; seed: string; children: React.ReactNode}> = ({strength, seed, children}) => {
	const f = useCurrentFrame();
	return (
		<>
			{[0, 1, 2, 3, 4].map((i) => {
				const top = random(`${seed}-t-${f}-${i}`) * 92;
				const height = 2 + random(`${seed}-h-${f}-${i}`) * 9;
				const dx = (random(`${seed}-x-${f}-${i}`) - 0.5) * 220 * strength;
				const clip = `inset(${top}% 0 ${Math.max(0, 100 - top - height)}% 0)`;
				return (
					<AbsoluteFill key={i} style={{clipPath: clip, transform: `translateX(${dx}px)`}}>
						{children}
					</AbsoluteFill>
				);
			})}
		</>
	);
};

/** Rendert children mit Glitch-Effekt der Stärke strength (0 = aus) */
export const Glitch: React.FC<{strength: number; seed?: string; children: React.ReactNode}> = ({
	strength,
	seed = 'g',
	children,
}) => {
	const f = useCurrentFrame();
	if (strength <= 0.02) return <>{children}</>;
	const jitter = (random(`${seed}-j-${f}`) - 0.5) * 30 * strength;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translateX(${jitter}px)`}}>{children}</AbsoluteFill>
			<AbsoluteFill style={ghost(18 * strength, -50, 0.55 * strength)}>{children}</AbsoluteFill>
			<AbsoluteFill style={ghost(-18 * strength, 140, 0.55 * strength)}>{children}</AbsoluteFill>
			<Slices strength={strength} seed={seed}>
				{children}
			</Slices>
		</AbsoluteFill>
	);
};

/** Weißer Blitz, der ab Frame at über len Frames abklingt */
export const Flash: React.FC<{at?: number; len?: number; peak?: number}> = ({at = 0, len = 8, peak = 0.85}) => {
	const f = useCurrentFrame();
	const opacity = interpolate(f, [at, at + 1, at + len], [peak, peak * 0.7, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	if (opacity <= 0) return null;
	return <AbsoluteFill style={{background: '#fff', opacity, mixBlendMode: 'screen'}} />;
};
