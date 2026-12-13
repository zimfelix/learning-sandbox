/**
 * Panel-Verwaltung: höchstens ein Panel (Shop, Lager, Aufträge, …) ist offen.
 * Der Inhalt wird bei jeder Zustandsänderung neu gezeichnet, solange das Panel offen ist.
 *
 *   open(spec) ─▶ Hintergrund + Holzrahmen ─▶ spec.render(body, state)
 *   store change ─▶ render erneut (Scroll-Position bleibt)
 */
import type { GameState } from '../types.ts';
import { button, el, svg, type Ctx } from './dom.ts';

export interface PanelSpec {
  id: string;
  title: string;
  cls?: string;
  render: (body: HTMLElement, s: GameState) => void;
}

export interface Panels {
  open: (spec: PanelSpec) => void;
  close: () => void;
  openId: () => string | null;
}

function buildFrame(spec: PanelSpec, onClose: () => void): { layer: HTMLElement; body: HTMLElement } {
  const layer = el('div', 'fi-layer fi-backdrop');
  const panel = el('section', `fi-panel ${spec.cls ?? ''}`);
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', spec.title);
  const head = el('header', 'fi-panel-head');
  head.append(el('h2', 'fi-panel-title', spec.title), button('fi-close', [svg('close')], onClose));
  const body = el('div', 'fi-panel-body');
  panel.append(head, body);
  panel.addEventListener('pointerdown', (e) => e.stopPropagation());
  layer.addEventListener('pointerdown', (e) => { if (e.target === layer) onClose(); });
  layer.append(panel);
  return { layer, body };
}

export function createPanels(ctx: Ctx): Panels {
  let current: { spec: PanelSpec; layer: HTMLElement; body: HTMLElement } | null = null;
  const draw = (): void => {
    if (!current) return;
    const top = current.body.scrollTop;
    current.body.replaceChildren();
    current.spec.render(current.body, ctx.store.state);
    current.body.scrollTop = top;
  };
  const close = (): void => {
    current?.layer.remove();
    current = null;
  };
  const open = (spec: PanelSpec): void => {
    close();
    const frame = buildFrame(spec, close);
    current = { spec, ...frame };
    ctx.root.append(frame.layer);
    draw();
  };
  ctx.store.subscribe(draw);
  return { open, close, openId: () => current?.spec.id ?? null };
}
