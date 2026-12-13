/**
 * Kleine DOM-Helfer für die Oberfläche: Elemente bauen, Icons, Aktionen mit Hinweis ausführen.
 * innerHTML nur mit eigenen Konstanten (ICONS); Spieldaten immer über textContent.
 */
import { ASSETS, assetUrl } from '../../assets.ts';
import type { Bus } from '../events.ts';
import type { Store } from '../store.ts';
import type { GameState, Result } from '../types.ts';
import { ICONS, type IconName } from './icons.ts';

/** Gemeinsamer Kontext aller UI-Teile. */
export interface Ctx {
  root: HTMLElement;
  store: Store;
  bus: Bus;
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function svg(name: IconName, cls = 'fi-svg'): HTMLElement {
  const span = el('span', cls);
  span.innerHTML = ICONS[name];
  return span;
}

export function button(cls: string, children: (Node | string)[], onClick: () => void): HTMLButtonElement {
  const b = el('button', `fi-btn ${cls}`);
  b.type = 'button';
  b.append(...children);
  b.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
  return b;
}

/** Aktion über den Store ausführen und Ergebnis als Hinweis melden. */
export function act(ctx: Ctx, action: (s: GameState) => Result): boolean {
  const r = ctx.store.run(action);
  if (r.ok && r.message) ctx.bus.emit('toast', { text: r.message, kind: 'success' });
  if (!r.ok) ctx.bus.emit('toast', { text: r.reason, kind: 'error' });
  return r.ok;
}

/** Bild-URL eines Sprites aus dem Asset-Manifest (Schlüssel wie 'barn', 'chicken-0'). */
export function spriteUrl(key: string): string {
  const def = ASSETS.find((a) => a.key === key);
  return def ? assetUrl(def) : '';
}

// Farben der Ersatz-Kreise, falls ein Item-Bild fehlt.
const FALLBACK: Record<string, string> = {
  wheat: '#FFE066', carrot: '#F5872A', corn: '#FFE066', egg: '#FFF7E3', milk: '#9BE7F7',
  wool: '#E6D3AE', truffle: '#A0622D', coin: '#F2A922', star: '#FFE066',
};
const missing = new Set<string>();

function fallbackIcon(id: string, size: string): HTMLElement {
  if (id === 'coin' || id === 'star') return svg(id, `fi-icon ${size}`);
  const dot = el('span', `fi-icon fi-icon-dot ${size}`, id.charAt(0).toUpperCase());
  dot.style.background = FALLBACK[id] ?? '#E6D3AE';
  return dot;
}

/** Item-Icon aus public/assets/items; fehlt die Datei, schlichter Ersatz (einmalig gemerkt, kein Nachladen). */
export function itemIcon(id: string, size = 'fi-icon-m'): HTMLElement {
  if (missing.has(id)) return fallbackIcon(id, size);
  const img = el('img', `fi-icon ${size}`);
  img.alt = '';
  img.draggable = false;
  img.addEventListener('error', () => {
    missing.add(id);
    img.replaceWith(fallbackIcon(id, size));
  }, { once: true });
  img.src = spriteUrl(id) || `assets/items/${id}.png`;
  return img;
}

export const fmt = (n: number): string => Math.round(n).toLocaleString('de-DE');

/** Sekunden als kurze Dauer: 45 s, 2:30 min. */
export function fmtTime(sec: number): string {
  if (sec < 60) return `${sec} s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m}:${String(s).padStart(2, '0')} min` : `${m} min`;
}
