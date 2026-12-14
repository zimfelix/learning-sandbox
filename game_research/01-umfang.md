# Umfang und Aufwand

Einheit: **Kontingent** = ein 5h-Nutzungsfenster von Claude (Nutzungslimit, keine Arbeitszeit). Felix' Zeit fürs Testen und Entscheiden, Apple-Prüfung und Spielspaß-Suche kommen dazu.

## Messlatte: `farm-idle` nach ca. 1 Kontingent

~3.200 Zeilen TypeScript (Phaser 4, Vite), Regeln mit Tests, Iso-Welt, Kamera mit Pinch-Zoom, UI, ~40 Blender-Sprites, Speicherstand mit Offline-Timern. Fehlt: iOS-Paket, Cloud-Speicher, Sound, Balancing, Inhalte.

## Vergleich bis App-Store-Prototyp

| Spieltyp | Kontingente | Schwierigster Teil |
| --- | --- | --- |
| Clan-Idle (wie Cookie Clicker) | 2–3 | Balancing |
| Dorfleben (`farm-idle`) | 4–6 (1 erledigt) | Iso-Grafik, Inhalte |
| Castle-Clash-Genre, offline | 12–20 | Kampfsimulation, animierte Figuren (8 Richtungen) |
| Castle-Clash-Genre mit PvP, Server, Gacha | 25–40 | zusätzlich Server, Anti-Cheat |
| **Helden-Idle + asynchrone Arena + Gacha** | **~10–15** | Spielgefühl, Balancing, Live-Betrieb |

## Helden-Idle + Arena im Detail

| Baustein | Kontingente |
| --- | --- |
| Grundspiel (Helden, Wellen, Offline-Fortschritt) | 4–6 |
| Arena (gespeicherte Aufstellungen, Rangliste, Saisons) | 3–4 |
| Konten, Cloud-Speicher (z. B. Supabase) | 1–2 |
| Gacha + In-App-Käufe | 2–3 |

## Engpässe außerhalb des Codes

- Nutzergewinnung: bezahlte Installationen bei Rollenspielen auf iOS kosten geschätzt mehrere Dollar (ungeprüft).
- Kaltstart der Arena: Bot-Gegner nur gekennzeichnet, nie als echte Spieler ausgeben.
- Live-Betrieb: Whales bleiben nur bei regelmäßigem Nachschub (Helden, Events, Saisons).
- Gacha-Regeln: Gewinnchancen veröffentlichen (Apple), Lootbox-Verbot in Belgien, Auflagen anderswo.
- Apple-Richtlinie 4.1: keine Nachahmungen; nur Mechaniken übernehmen, nicht Namen, Figuren, Grafik.
