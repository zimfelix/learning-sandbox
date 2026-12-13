/**
 * Spieloberfläche als DOM-Overlay über dem Phaser-Canvas.
 *
 *   store.subscribe ─▶ HUD, Seitenleiste, offenes Panel, Stufenaufstieg zeichnen neu
 *   Klick in UI     ─▶ store.run(logic…) (über act → Hinweis)  oder  bus.emit(Absicht an die Welt)
 *   Welt → bus      ─▶ bed:choose (Saatwahl), building:open (Lager/Aufträge), mode:changed (Banner), toast
 *
 * #ui hat pointer-events: none; nur die Bedienelemente fangen Klicks (ui.css).
 */
import type { Bus } from '../events.ts';
import type { Store } from '../store.ts';
import { mountLevelUp, openSettings, showWelcome } from './dialogs.ts';
import type { Ctx } from './dom.ts';
import { mountHud } from './hud.ts';
import { openOrders } from './orders.ts';
import { mountBanner, mountToasts } from './overlays.ts';
import { createPanels } from './panels.ts';
import { mountSeedPicker } from './seedPicker.ts';
import { openShop } from './shop.ts';
import { openStorage } from './storage.ts';
import { mountSidebar, mountToolbar, type Openers } from './toolbar.ts';
import './ui.css';

export function mountUI(root: HTMLElement, store: Store, bus: Bus): void {
  const ctx: Ctx = { root, store, bus };
  root.classList.add('fi-ui');
  const panels = createPanels(ctx);
  const open: Openers = {
    shop: () => openShop(ctx, panels),
    storage: () => openStorage(ctx, panels),
    orders: () => openOrders(ctx, panels),
    settings: () => openSettings(ctx, panels),
  };
  mountHud(ctx, open.storage);
  mountSidebar(ctx, open.orders);
  mountToolbar(ctx, open);
  const banner = mountBanner(ctx);
  mountToasts(ctx);
  const seeds = mountSeedPicker(ctx, panels.close);
  mountLevelUp(ctx, panels);
  bus.on('building:open', ({ type }) => (type === 'barn' ? open.storage() : open.orders()));
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (seeds.close()) return;
    if (panels.openId()) panels.close();
    else banner.cancel();
  });
  showWelcome(panels);
}
