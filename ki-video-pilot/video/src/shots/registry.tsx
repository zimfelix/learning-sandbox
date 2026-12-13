// Zuordnung Shot-Typ (script.yaml) → Komponente
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../theme';
import type {Credits, Shot, ShotProps, Timeline} from '../types';
import {Drift} from '../ui/common';
import {Bars, Metr, Users} from './Bars';
import {ChapterCard, CreditsCard, TitleCard} from './Cards';
import {Headline} from './Headline';
import {Levels, Pipeline, Timeline as HistoryTimeline} from './History';
import {Horizon} from './Horizon';
import {HypeCycle} from './HypeCycle';
import {ImageShot} from './ImageShot';
import {Checklist, Kinetic, Split, StrikeList} from './Kinetic';
import {Loop} from './Loop';
import {Nasdaq} from './Nasdaq';
import {NumberShot} from './NumberShot';
import {Quote} from './Quote';
import {Stock} from './Stock';
import {Rct, Waffle} from './Study';
import {Terminal} from './Terminal';
import {Ticker} from './Ticker';

type Entry = {view: React.FC<ShotProps<any>>; drift?: boolean};

// drift: false = Komponente hat eine eigene Kamerabewegung
const REGISTRY: Record<string, Entry> = {
	image: {view: ImageShot, drift: false},
	ticker: {view: Ticker},
	stock: {view: Stock, drift: false},
	number: {view: NumberShot},
	quote: {view: Quote},
	terminal: {view: Terminal},
	title: {view: TitleCard},
	chapter: {view: ChapterCard},
	bars: {view: Bars},
	loop: {view: Loop},
	headline: {view: Headline, drift: false},
	waffle: {view: Waffle},
	rct: {view: Rct},
	metr: {view: Metr},
	kinetic: {view: Kinetic},
	hypecycle: {view: HypeCycle},
	horizon: {view: Horizon},
	users: {view: Users},
	split: {view: Split},
	strike: {view: StrikeList},
	nasdaq: {view: Nasdaq},
	timeline: {view: HistoryTimeline},
	levels: {view: Levels},
	checklist: {view: Checklist},
	pipeline: {view: Pipeline},
	credits: {view: CreditsCard},
};

const Unknown: React.FC<{type: string}> = ({type}) => (
	<AbsoluteFill style={{background: C.bg, alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontSize: 40, color: C.amber}}>
		Shot-Typ „{type}“ fehlt
	</AbsoluteFill>
);

/** Rendert einen Shot; Grafiken bekommen eine langsame Kamerafahrt */
export const ShotView: React.FC<{shot: Shot; credits: Credits; meta: Timeline['meta']}> = ({shot, credits, meta}) => {
	const entry = REGISTRY[shot.type];
	if (!entry) return <Unknown type={shot.type} />;
	const props = {...shot.props, credits, meta};
	const view = <entry.view p={props} dur={shot.dur} />;
	return entry.drift === false ? view : <Drift dur={shot.dur}>{view}</Drift>;
};
