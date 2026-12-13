// Farben, Schriften und Grundmaße (Stil: dunkel, filmisch, Moon-artig)
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadJetBrains} from '@remotion/google-fonts/JetBrainsMono';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';

const subsets: ('latin' | 'latin-ext')[] = ['latin', 'latin-ext'];
const inter = loadInter('normal', {weights: ['400', '500', '600', '700', '800', '900'], subsets});
const playfair = loadPlayfair('normal', {weights: ['400', '500', '700', '900'], subsets});
loadPlayfair('italic', {weights: ['400', '500'], subsets});
const mono = loadJetBrains('normal', {weights: ['400', '700'], subsets});

export const C = {
	bg: '#0b0d10',
	panel: '#12161c',
	text: '#f2f2f2',
	muted: 'rgba(242,242,242,0.62)',
	faint: 'rgba(242,242,242,0.28)',
	line: 'rgba(242,242,242,0.14)',
	red: '#e5484d',
	amber: '#f5a524',
	teal: '#2ec4b6',
	ice: '#8fb3d6',
} as const;

export const F = {
	sans: `${inter.fontFamily}, sans-serif`,
	serif: `${playfair.fontFamily}, serif`,
	mono: `${mono.fontFamily}, monospace`,
} as const;

export const TONE: Record<string, string> = {down: C.red, up: C.teal, accent: C.amber, neutral: C.text};

export const W = 1920;
export const H = 1080;
/** Untere Kante für Inhalte; darunter liegen die Untertitel */
export const SAFE_BOTTOM = 850;
