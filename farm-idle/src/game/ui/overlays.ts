/**
 * Kleine Overlays: Hinweise (Toasts) unten mittig und das Modus-Banner oben mittig.
 */
import { button, el, type Ctx } from './dom.ts';

const TOAST_MS = 2500;
const MAX_TOASTS = 4;

export function mountToasts(ctx: Ctx): void {
  const stack = el('div', 'fi-toasts');
  stack.setAttribute('aria-live', 'polite');
  ctx.root.append(stack);
  ctx.bus.on('toast', ({ text, kind = 'info' }) => {
    const t = el('div', `fi-toast fi-toast-${kind}`, text);
    stack.append(t);
    while (stack.children.length > MAX_TOASTS) stack.firstElementChild?.remove();
    setTimeout(() => t.classList.add('fi-out'), TOAST_MS);
    setTimeout(() => t.remove(), TOAST_MS + 300);
  });
}

export interface Banner { cancel: () => boolean }

/** Banner für Platzieren/Verschieben mit Abbrechen-Knopf. */
export function mountBanner(ctx: Ctx): Banner {
  let mode: 'play' | 'place' | 'move' = 'play';
  const banner = el('div', 'fi-banner');
  const text = el('span', 'fi-banner-text');
  const cancel = (): boolean => {
    if (mode === 'place') ctx.bus.emit('place:cancel', {});
    else if (mode === 'move') ctx.bus.emit('move:toggle', { on: false });
    else return false;
    return true;
  };
  banner.append(text, button('fi-btn-red fi-btn-small', ['Abbrechen'], cancel));
  banner.hidden = true;
  ctx.root.append(banner);
  ctx.bus.on('mode:changed', ({ mode: m, label }) => {
    mode = m;
    banner.hidden = m === 'play';
    banner.classList.toggle('fi-banner-move', m === 'move');
    text.textContent = m === 'place'
      ? `Platzieren: ${label ?? 'Objekt'} – Klicke auf eine freie Fläche`
      : `Verschieben${label ? `: ${label}` : ''} – Objekt antippen, dann neuen Platz wählen`;
  });
  return { cancel };
}
