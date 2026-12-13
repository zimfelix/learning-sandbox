/**
 * Was ein Antippen im Spielmodus bewirkt. Zustand ändert sich nur über store.run(logic…);
 * Rückmeldung: Erfolg → 'float' über dem Objekt, Fehlschlag → 'toast' (error).
 *
 *   Beet leer → bed:choose │ reif → harvest │ wächst → Restzeit
 *   Tier → tapAnimal │ Scheune/Tafel → building:open │ Deko → Name
 */
import { ANIMALS, CROPS } from '../config.ts';
import { harvest, statusOf, tapAnimal } from '../logic.ts';
import type { AnimalId, Placed, Result } from '../types.ts';
import type { World } from './context.ts';
import { formatMs, nameOf } from './layout.ts';

/** Ergebnis melden; bei Erfolg optional ein Item-Icon auffliegen lassen. */
function report(w: World, id: number, result: Result, icon?: string): void {
  if (!result.ok) {
    w.bus.emit('toast', { text: result.reason, kind: 'error' });
    return;
  }
  const view = w.objects.view(id);
  if (icon && view) {
    const p = view.top();
    w.effects.flyIcon(icon, p.x, p.y);
  }
  if (result.message) w.bus.emit('float', { objectId: id, text: result.message });
}

/** Reifes Beet ernten (auch für das Ernte-Wischen). true = geerntet. */
export function harvestBed(w: World, id: number): boolean {
  const o = w.store.state.objects.find((p) => p.id === id);
  if (!o?.crop || statusOf(o, Date.now()).phase !== 'ready') return false;
  const crop = o.crop;
  const result = w.store.run((s) => harvest(s, id, Date.now()));
  report(w, id, result, crop);
  w.objects.view(id)?.squash();
  return result.ok;
}

function tapBed(w: World, o: Placed, sx: number, sy: number): void {
  const status = statusOf(o, Date.now());
  if (status.phase === 'ready') {
    harvestBed(w, o.id);
    return;
  }
  if (status.phase === 'growing' && o.crop) {
    w.bus.emit('float', { objectId: o.id, text: `${CROPS[o.crop].name} · ${formatMs(status.remainingMs)}` });
    return;
  }
  const css = w.camera.toCss(sx, sy);
  w.bus.emit('bed:choose', { id: o.id, screenX: css.x, screenY: css.y });
}

function tapAnimalObject(w: World, o: Placed): void {
  const def = ANIMALS[o.type as AnimalId];
  const ready = statusOf(o, Date.now()).phase === 'ready';
  const result = w.store.run((s) => tapAnimal(s, o.id, Date.now()));
  report(w, o.id, result, ready ? def.product : undefined);
}

/** Antippen eines Objekts im Spielmodus; (sx, sy) = Spiel-Pixel des Zeigers. */
export function tapObject(w: World, o: Placed, sx: number, sy: number): void {
  w.objects.view(o.id)?.squash();
  if (o.kind === 'bed') tapBed(w, o, sx, sy);
  else if (o.kind === 'animal') tapAnimalObject(w, o);
  else if (o.kind === 'building' && (o.type === 'barn' || o.type === 'board')) {
    w.bus.emit('building:open', { type: o.type });
  } else w.bus.emit('float', { objectId: o.id, text: nameOf(o.kind, o.type) });
}
