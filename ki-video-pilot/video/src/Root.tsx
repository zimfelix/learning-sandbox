// Registriert die Komposition „Pilot“; Länge und Format kommen aus der Timeline
import React from 'react';
import {Composition} from 'remotion';
import {Pilot} from './Pilot';
import timelineJson from './timeline.json';
import type {Timeline} from './types';

const tl = timelineJson as unknown as Timeline;

export const RemotionRoot: React.FC = () => (
	<Composition
		id="Pilot"
		component={Pilot}
		durationInFrames={tl.durationInFrames}
		fps={tl.fps}
		width={tl.width}
		height={tl.height}
	/>
);
