// Terminalfenster mit Tipp-Effekt: Befehle werden getippt, Ausgaben erscheinen zeilenweise
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {prog} from '../lib/anim';
import {C, F} from '../theme';
import type {ShotProps} from '../types';
import {Backdrop} from '../ui/common';

const PROMPT = /^(\$ |agent> )/;
const PRINT_UNITS = 9; // Ausgabezeilen erscheinen auf einmal nach kurzer Pause
const LINE_PAUSE = 5;

/** Startzeit (in Einheiten) und Länge jeder Zeile */
const schedule = (lines: string[]): {start: number; len: number}[] => {
	let at = 0;
	return lines.map((line) => {
		const len = PROMPT.test(line) ? line.length : PRINT_UNITS;
		const slot = {start: at, len};
		at += len + LINE_PAUSE;
		return slot;
	});
};

const colorFor = (line: string): string => (line.startsWith('✓') || line.includes('✓') ? C.teal : line.startsWith('→') ? C.muted : C.text);

const Line: React.FC<{text: string; shown: number; cursor: boolean}> = ({text, shown, cursor}) => {
	const prompt = text.match(PROMPT)?.[0] ?? '';
	const visible = text.slice(0, shown);
	const blink = Math.floor(useCurrentFrame() / 8) % 2 === 0;
	return (
		<div style={{whiteSpace: 'pre', color: colorFor(text), minHeight: '1.6em'}}>
			<span style={{color: prompt.startsWith('$') ? C.teal : C.amber}}>{visible.slice(0, prompt.length)}</span>
			{visible.slice(prompt.length)}
			{cursor ? <span style={{background: blink ? C.text : 'transparent', marginLeft: 2}}>{' '}</span> : null}
		</div>
	);
};

const TitleBar: React.FC = () => (
	<div style={{height: 54, display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderBottom: `1px solid ${C.line}`}}>
		{[C.red, C.amber, C.teal].map((c) => (
			<div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c, opacity: 0.85}} />
		))}
		<div style={{marginLeft: 18, fontFamily: F.mono, fontSize: 20, color: C.muted}}>zsh — ki-video-pilot</div>
	</div>
);

export const Terminal: React.FC<ShotProps<{lines: string[]}>> = ({p, dur}) => {
	const f = useCurrentFrame();
	const slots = schedule(p.lines);
	const last = slots[slots.length - 1];
	const unit = Math.min(1.3, (dur * 0.65 - 8) / (last.start + last.len));
	const current = slots.findIndex((s) => (f - 8) / unit < s.start + s.len);
	return (
		<AbsoluteFill>
			<Backdrop glow="rgba(46,196,182,0.07)" grid />
			<div style={{position: 'absolute', left: 260, right: 260, top: 150, background: 'rgba(12,15,19,0.96)', border: `1px solid ${C.line}`, borderRadius: 16, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', opacity: prog(f, 0, 8)}}>
				<TitleBar />
				<div style={{padding: '30px 44px 38px', fontFamily: F.mono, fontSize: 35, lineHeight: 1.62}}>
					{p.lines.map((line, i) => {
						const units = (f - 8) / unit - slots[i].start;
						const shown = PROMPT.test(line) ? Math.floor(units) : units >= PRINT_UNITS ? line.length : 0;
						return <Line key={i} text={line} shown={Math.max(0, shown)} cursor={i === (current === -1 ? slots.length - 1 : current)} />;
					})}
				</div>
			</div>
		</AbsoluteFill>
	);
};
