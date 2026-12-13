// Hauptkomposition: alle Shots als harte Schnitte, darüber globale Ebenen und Ton
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {AudioLayer} from './layers/AudioLayer';
import {Grain, Subtitles, Vignette, Watermark} from './layers/Overlays';
import {ShotView} from './shots/registry';
import timelineJson from './timeline.json';
import {C} from './theme';
import type {Shot, Timeline} from './types';

const tl = timelineJson as unknown as Timeline;

/** Alle Shots mit absoluter Startzeit */
const flatShots = (): (Shot & {key: string; at: number})[] =>
	tl.beats.flatMap((b) => b.shots.map((s, i) => ({...s, key: `${b.id}-${i}`, at: b.from + s.from})));

export const Pilot: React.FC = () => (
	<AbsoluteFill style={{background: C.bg}}>
		{flatShots().map((s) => (
			<Sequence key={s.key} from={s.at} durationInFrames={s.dur} name={`${s.key} ${s.type}`}>
				<ShotView shot={s} credits={tl.credits} meta={tl.meta} />
			</Sequence>
		))}
		<Vignette />
		<Grain />
		<Watermark />
		<Subtitles beats={tl.beats} />
		<AudioLayer tl={tl} />
	</AbsoluteFill>
);
