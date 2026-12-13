// Datenmodell der Timeline (erzeugt von tools/build_timeline.py)

export type AudioRef = {src: string; missing: boolean};
export type Sfx = AudioRef & {from: number};
export type Sub = {from: number; dur: number; lines: string[]};

export type Shot = {
	type: string;
	from: number; // relativ zum Beat
	dur: number;
	props: Record<string, any>;
};

export type Beat = {
	id: string;
	from: number;
	dur: number;
	silent: boolean;
	vo: AudioRef | null;
	shots: Shot[];
	sfx: Sfx[];
	subs: Sub[];
};

export type MusicCue = AudioRef & {
	from: number;
	dur: number;
	vol: number;
	fadeIn: number;
	fadeOut: number;
	loop: boolean;
	title: string;
};

export type ImageCredit = {file: string; title: string; author: string; license: string; url: string};
export type Credits = {
	images: ImageCredit[];
	music: {title: string; author: string; license: string; url: string}[];
	sources: string[];
};

export type Timeline = {
	fps: number;
	width: number;
	height: number;
	durationInFrames: number;
	meta: {title: string; subtitle: string};
	beats: Beat[];
	music: MusicCue[];
	musicBoost: {factor: number; ranges: [number, number][]};
	credits: Credits;
};

/** Props, die jede Shot-Komponente bekommt: p = Props aus dem Skript, dur = Länge in Frames */
export type ShotProps<P = Record<string, any>> = {p: P; dur: number};
