// Tonspur: Sprecher je Beat, Geräusche, Musik mit Lautstärkeverlauf
import React from 'react';
import {Audio, interpolate, Sequence, staticFile} from 'remotion';
import type {MusicCue, Timeline} from '../types';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const SFX_VOLUME = 0.55;
const BOOST_RAMP = 12;

/** Faktor für stille Karten: 1 bei Sprache, factor während title/chapter/end (weich überblendet) */
const boostAt = (frame: number, boost: Timeline['musicBoost']): number => {
	const inside = boost.ranges.map(([a, b]) =>
		Math.min(interpolate(frame, [a - BOOST_RAMP, a], [0, 1], clamp), interpolate(frame, [b - BOOST_RAMP, b], [1, 0], clamp)),
	);
	return 1 + (boost.factor - 1) * Math.max(0, ...inside);
};

const musicVolume = (cue: MusicCue, boost: Timeline['musicBoost']) => (f: number): number => {
	const fadeIn = interpolate(f, [0, cue.fadeIn], [0, 1], clamp);
	const fadeOut = interpolate(f, [cue.dur - cue.fadeOut, cue.dur], [1, 0], clamp);
	return cue.vol * fadeIn * fadeOut * boostAt(cue.from + f, boost);
};

const Voice: React.FC<{tl: Timeline}> = ({tl}) => (
	<>
		{tl.beats.map((b) =>
			b.vo && !b.vo.missing ? (
				<Sequence key={`vo-${b.id}`} from={b.from} durationInFrames={b.dur} layout="none" name={`VO ${b.id}`}>
					<Audio src={staticFile(b.vo.src)} />
				</Sequence>
			) : null,
		)}
	</>
);

const Effects: React.FC<{tl: Timeline}> = ({tl}) => (
	<>
		{tl.beats.flatMap((b) =>
			b.sfx
				.filter((s) => !s.missing)
				.map((s) => (
					<Sequence key={`sfx-${b.id}-${s.src}`} from={b.from + s.from} layout="none" name={`SFX ${s.src}`}>
						<Audio src={staticFile(s.src)} volume={SFX_VOLUME} />
					</Sequence>
				)),
		)}
	</>
);

const Music: React.FC<{tl: Timeline}> = ({tl}) => (
	<>
		{tl.music
			.filter((m) => !m.missing)
			.map((m) => (
				<Sequence key={`mu-${m.src}`} from={m.from} durationInFrames={m.dur} layout="none" name={`Musik ${m.title}`}>
					<Audio src={staticFile(m.src)} loop={m.loop} volume={musicVolume(m, tl.musicBoost)} />
				</Sequence>
			))}
	</>
);

export const AudioLayer: React.FC<{tl: Timeline}> = ({tl}) => (
	<>
		<Voice tl={tl} />
		<Effects tl={tl} />
		<Music tl={tl} />
	</>
);
