# Farm Idle

**Abgelegt (15.12.2026):** Felix hat dieses Vorhaben an den Nagel gehängt. Nicht weiterentwickeln und nicht als aktives Vorhaben vorschlagen; nur auf ausdrücklichen Wunsch von Felix wieder aufnehmen. Inhalt bleibt als Archiv erhalten.

Eigenes, spielbares Farm-Idle-Spiel im Browser (Genre der Iso-Farmspiele, eigener Look). Grafik: vorgerenderte Blender-Sprites; Spiel: Phaser 4 + TypeScript + Vite.

## Starten

```bash
npm install
npm run dev        # http://localhost:5180/  (Asset-Testseite: /assets.html)
npm test           # Regel-Tests (node --test, ohne Zusatzpaket)
npm run typecheck
```

## Spielablauf

Beete antippen → Saat wählen → reif antippen (oder darüberwischen) → Ernte ins Lager. Tiere mit Futter aus dem Lager füttern, Produkt von der Plattform einsammeln. Waren an der Auftragstafel liefern oder in der Scheune verkaufen. Mit Münzen und Stufen neue Pflanzen, Tiere, Deko, Lager- und Farmausbau freischalten. Spielstand in localStorage; Timer laufen über Zeitstempel weiter (auch offline).

## Aufbau

```text
src/main.ts            Einstieg: Store + Bus + Phaser-Welt + DOM-Oberfläche
src/game/
  types.ts config.ts   Datentypen und Balancing (nur Daten)
  logic.ts             Spielregeln als reine Funktionen (getestet in logic.test.ts)
  store.ts newGame.ts  Zustand, Speichern, Startfarm
  events.ts iso.ts     Ereignisbus Welt ↔ UI, Iso-Mathematik (Zelle 64×32 px)
  world/               Phaser-Szene: Boden, Objekte, Eingabe, Kamera, Platzieren, Effekte
  ui/                  DOM-Overlay: HUD, Shop, Lager, Aufträge, Saatwahl, Dialoge
src/assets.ts          Asset-Manifest (Anker = anchor_y der Blender-Skripte)
tools/blender/         Render-Skripte je Asset-Gruppe (siehe Kopf von kit.py)
```

Datenfluss: Klick → `store.run(logic-Funktion)` → Zustand geändert und gespeichert → Welt und UI zeichnen neu.
