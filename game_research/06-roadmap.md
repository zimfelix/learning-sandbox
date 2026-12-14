# Roadmap

Grundsatz: **lernen beim Bauen, leicht dokumentieren.** Feste Regeln nur dort, wo sie Arbeit sparen. Jede Phase endet mit einer Prüffrage; erst dann die nächste.

Status: `fest` = entschieden, `vorläufig` = Arbeitsannahme (darf kippen), `offen` = noch zu klären.

## Leitplanken (vorläufig)

1. Helden sammeln + aufwerten ist der Kern.
2. Fortschritt läuft offline weiter, ohne Obergrenze.
3. Wettbewerb über asynchrone Arena (Bots gekennzeichnet).
4. Das Fahrzeug (Schildkröte) wächst sichtbar mit.
5. Kräftig-bunter Cartoon-Look, Seitenansicht, Hochformat.

## Phasen

| Phase | Inhalt | Kontingente | Prüffrage zum Abschluss |
| --- | --- | --- | --- |
| 0 Recherche | Umfang, Referenzen, Look (dieser Ordner) | erledigt | Richtung klar? |
| 1 Kampf-Prototyp | eigenes Repo, Browser, Platzhalter: 6 Helden, 3 Plätze, Automatikkampf, Skills, Gold → Upgrade, **Treffer-Feedback** (Projektile, Schadenszahlen, Münzen) → gebaut in `~/Code/hero-arena` | 1 (erledigt) | Macht Aufstellung + Zuschauen 15 Min. Spaß? |
| 2 Stilprobe | Blender-Toon-Render: Schildkröte, 2 Helden, 1 Gegner | 0,5 | Gefällt es, auf Handygröße lesbar? |
| 3 Kern-Spiel | Offline-Fortschritt, Heldensammlung, Sterne, Schildkröten-Upgrades, 2–3 Welten | 3–4 | Spielt man es mehrere Tage freiwillig? |
| 4 Arena | Supabase, Konten, gespeicherte Aufstellungen, Rangliste, Bots | 3–4 | Funktioniert der Wettbewerb mit Freunden? |
| 5 TestFlight | iOS-Paket (Capacitor), 5–20 Tester, Wiederkehrrate messen | 1 | Kommen Tester an Tag 1 und Tag 7 zurück? |
| 6 Monetarisierung | Gacha mit veröffentlichten Chancen, Shop, In-App-Käufe | 2–3 | erst bei guter Wiederkehrrate |

Summe bis App-Store-Prototyp: ca. 10–15 Kontingente (siehe [01-umfang.md](01-umfang.md)).

## Wo was festgehalten wird

| Was | Wo |
| --- | --- |
| Recherche, Entscheidungen, Roadmap | `game_research/` (hier) |
| Spielregeln, Stack, Code-Konventionen | `AGENTS.md` + README im späteren Spiel-Repo, **erst wenn es Code gibt**, und nur was sich bewährt hat |
| Look-Regeln | Style-Guide im Spiel-Repo nach der Stilprobe (Phase 2) |
