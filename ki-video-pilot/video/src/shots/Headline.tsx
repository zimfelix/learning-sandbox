// Typografisch nachgebaute Schlagzeile (Web-Artikel oder Zeitungspapier) mit roter Unterstreichung
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {easeInOut, mix, prog} from '../lib/anim';
import {C, F} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop} from '../ui/common';

type HeadlineProps = {outlet: string; date: string; title: string; highlight?: string; de?: string; style?: string};

/** Hervorgehobener Teil mit wachsender roter Unterstreichung (funktioniert auch über Zeilenumbrüche) */
const Marked: React.FC<{text: string; t: number}> = ({text, t}) => (
	<span style={{backgroundImage: `linear-gradient(${C.red}, ${C.red})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 96%', backgroundSize: `${t * 100}% 0.11em`, paddingBottom: '0.04em'}}>
		{text}
	</span>
);

const TitleText: React.FC<{title: string; highlight?: string; t: number}> = ({title, highlight, t}) => {
	const i = highlight ? title.indexOf(highlight) : -1;
	if (i < 0 || !highlight) return <>{title}</>;
	return (
		<>
			{title.slice(0, i)}
			<Marked text={highlight} t={t} />
			{title.slice(i + highlight.length)}
		</>
	);
};

/** Graue Balken als angedeuteter Fließtext */
const BodyLines: React.FC<{n: number; color: string}> = ({n, color}) => (
	<div style={{marginTop: 34, display: 'flex', flexDirection: 'column', gap: 16}}>
		{Array.from({length: n}, (_, k) => (
			<div key={k} style={{height: 14, width: `${[96, 88, 92, 70][k % 4]}%`, background: color, borderRadius: 3}} />
		))}
	</div>
);

const WebCard: React.FC<{p: HeadlineProps; t: number}> = ({p, t}) => (
	<div style={{width: 1440, background: '#f4f4f1', padding: '54px 80px 60px', boxShadow: '0 40px 120px rgba(0,0,0,0.7)', borderRadius: 6}}>
		<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '2px solid #d9d9d4', paddingBottom: 22}}>
			<div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 46, letterSpacing: '0.12em', color: '#111'}}>{p.outlet}</div>
			<div style={{fontFamily: F.sans, fontSize: 26, color: '#666'}}>{p.date}</div>
		</div>
		<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 74, lineHeight: 1.12, color: '#111', marginTop: 34, letterSpacing: '-0.01em'}}>
			<TitleText title={p.title} highlight={p.highlight} t={t} />
		</div>
		<BodyLines n={3} color="#d6d6d0" />
	</div>
);

/** Feines Papier-/Druckrauschen über der Zeitung */
const PaperTexture: React.FC = () => (
	<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(60,40,10,0.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(60,40,10,0.03) 0 1px, transparent 1px 4px)', mixBlendMode: 'multiply'}} />
);

const PaperCard: React.FC<{p: HeadlineProps; t: number}> = ({p, t}) => (
	<div style={{position: 'relative', width: 1500, background: 'radial-gradient(ellipse at 40% 30%, #ece2c8 0%, #dccfae 70%, #c9b88f 100%)', padding: '40px 80px 54px', boxShadow: '0 40px 120px rgba(0,0,0,0.75)', color: '#1b1712', textAlign: 'center'}}>
		<div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 84, letterSpacing: '0.01em'}}>{p.outlet}</div>
		<div style={{borderTop: '3px double #3a3226', borderBottom: '1px solid #3a3226', margin: '14px 0 26px', padding: '8px 0', fontFamily: F.serif, fontSize: 24, letterSpacing: '0.2em'}}>
			{p.date.toUpperCase()}
		</div>
		<div style={{fontFamily: F.serif, fontWeight: 800, fontSize: 92, lineHeight: 1.05, textTransform: 'uppercase'}}>
			<TitleText title={p.title} highlight={p.highlight} t={t} />
		</div>
		<div style={{display: 'flex', gap: 40, textAlign: 'left'}}>
			{[0, 1, 2].map((k) => <div key={k} style={{flex: 1}}><BodyLines n={4} color="rgba(40,32,20,0.28)" /></div>)}
		</div>
		<PaperTexture />
	</div>
);

const Translation: React.FC<{text?: string; t: number}> = ({text, t}) =>
	text ? (
		<div style={{position: 'absolute', left: 240, right: 240, top: 742, textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: 31, lineHeight: 1.35, color: C.text, opacity: t}}>
			<span style={{fontFamily: F.mono, fontSize: 22, color: C.amber, marginRight: 14, letterSpacing: '0.1em'}}>DE</span>
			{text.replace(/-/g, '\u2011')}
		</div>
	) : null;

export const Headline: React.FC<ShotProps<HeadlineProps>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const k = easeInOut(Math.min(1, f / dur));
	const paper = p.style === 'paper';
	const t = prog(f, 14, 18);
	return (
		<AbsoluteFill>
			<Backdrop glow={paper ? 'rgba(245,165,36,0.08)' : 'rgba(242,242,242,0.05)'} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 300, transform: `scale(${mix(0.86, 0.94, k)}) rotate(${mix(paper ? 1.2 : -1.4, paper ? 0.4 : -0.5, k)}deg)`}}>
				{paper ? <PaperCard p={p} t={t} /> : <WebCard p={p} t={t} />}
			</AbsoluteFill>
			<Translation text={p.de} t={prog(f, 20, 14)} />
		</AbsoluteFill>
	);
};
