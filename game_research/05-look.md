# Look: visuelle Analyse Bounty Bash und Folgen für uns

Grundlage: 6 Store-Screenshots und 2 Video-Vorschaubilder aus dem App Store (US) sowie das Gameplay-Video [YouTube Uiwlm-JpaV8](https://www.youtube.com/watch?v=Uiwlm-JpaV8) (F2P-Guide, 6 Min., Spielstand Lv 167, Spätspiel), als Einzelbildfolgen im Browser angesehen am 14.12.2026. Ton ignoriert. Bilder nicht im Repo (fremdes Urheberrecht), abrufbar über den Store-Eintrag.

Zweck: Bounty Bash ist **Maßstab für Qualität, Lesbarkeit und Bildaufbau**, nicht Vorlage zum Abzeichnen. Figuren, Piraten-Motive und konkrete UI-Grafiken übernehmen wir nicht.

## Beobachtungen

| Bereich | Was man sieht | Wirkung |
| --- | --- | --- |
| Zeichenstil | **2D, handgezeichnet**: dicke, leicht unregelmäßige schwarze Konturen, flache Farbflächen mit 1–2 Schattentönen (Cel-Shading), auf Porträts kratzige Pinseltextur | „Western Cartoon“, frech, nicht niedlich-weich |
| Figuren | Chibi-Proportionen (großer Kopf), viele **vermenschlichte Tiere** (Hai, Vögel, Katze, Hase, Kürbis), übertriebene Mimik, Zähne, böse Augen | Jeder Held an Silhouette + Hauptfarbe erkennbar |
| Kampfansicht | **Seitenansicht**, eigenes Schiff links, Gegner rechts, Wasserlinie horizontal | nur eine Blickrichtung nötig |
| Bildschirmaufteilung | Hochformat: **oben Kampf, unten UI** (Skill-Leiste mit Cooldown-Zahlen + AUTO-Knopf, darunter Upgrade-Liste) | spielbar mit einem Daumen |
| Zahlen | riesige schwebende Schadenszahlen mit Suffixen (`17.52bb`, `1.24aa`) | Idle-Gefühl „Zahlen explodieren“ |
| Farben | Kampf **kühl** (Cyan-Meer, blauer Himmel), UI **warm** (Holzbraun, Orange), Seltenheit Lila/Gold, Akzente Gelb | Kampf und Bedienung klar getrennt |
| UI-Elemente | Holzpaneele, dicke Knöpfe mit Fase (blau mit Goldpreis), Heldenkarten mit Sternen, Level und Rahmenfarbe nach Seltenheit | „anfassbar“, wie Spielzeug |
| Fahrzeug-Fortschritt | Schiff Lv 1 (Kahn) → Lv 60 (goldene Beschläge) → legendär (Stacheln, Totenkopf-Galionsfigur, Magiesegel) | sichtbarer Status, Kauf-Anreiz |
| PvP-Ansicht | „VS“, zwei Lebensbalken, Timer, Schadensstatistik pro Held | Wettbewerb gut lesbar |
| Store-Grafik | große ausgeschnittene Figur, gezackte Sprechblase mit 2-farbigem Slogan | starke Werbewirkung |

## Animation (aus dem Video, Bildfolgen im Abstand von 0,15 s)

- **Effekte tragen die Action, nicht die Figuren.** Helden stehen klein und dicht gedrängt auf dem Schiff (im Spätspiel ca. 15–20 px hoch), bewegen sich kaum sichtbar. Was man wahrnimmt: Kanonenkugeln, Pfeile, Blitz- und Wasserstrahlen, rote Explosionswolken, Treffer-Blitze.
- **Zahlenregen:** pro Sekunde dutzende rote/orange Schadenszahlen, übereinander gestapelt; im Spätspiel bewusst chaotisch.
- **Belohnung sichtbar:** Goldmünzen fliegen, Schatztruhe mit Goldberg und „COLLECT“ (Offline-Ertrag) steht dauerhaft im Bild.
- Gegner erscheinen, werden getroffen, versinken; Lebensbalken unter den Schiffen.
- UI-Animationen: Glanz/Funkeln auf Karten, Ausrufezeichen-Badges überall.
- Vermutung: Figuren als 2D-Skelett- oder einfache Sprite-Animation; Detail ist wegen der Größe kaum zu erkennen.

**Folge:** Der Aufwand liegt in **Effekten und Feedback** (Projektile, Treffer, Zahlen, Münzen), nicht in aufwendigen Figurenanimationen. Für uns günstig: Helden reichen mit Idle-Wippen + 1 Angriffspose; das Budget geht in Partikel und Zahlen (in Phaser gut machbar).

## Bildschirme und Systeme (aus dem Video)

| Bildschirm | Inhalt |
| --- | --- |
| Hauptbildschirm „Growth“ | Kampf oben; unten Upgrade-Liste mit Gold (Angriff, Leben, Heilung, Krit-Chance), Reiter Upgrades / Knowledge / Relics |
| Heldenwahl | Raster nach Seltenheit (z. B. „Legendary Heroes“), Sterne und Level |
| Werft (Shipyard) | Schiffssammlung, Reiter Info / Shipyard / Treasures |
| Dungeons | 5 tägliche Dungeons mit Schlüsseln (je 2/2), z. B. Edelstein-, Gold-, Kraken-Dungeon; eigenes Team und Boot pro Modus |
| Events | Boss-Raid mit Rangliste der Top-Angreifer, Arena (Beta) |
| Arena/PvP | Ligen (z. B. „Platinum II“), Rangliste mit Punkten |
| Schatzinsel | Grab-Minispiel auf Raster mit Truhen |
| Beschwören | Banner Gear / Heroes / Sea Legends / Loot, x10/x35, Banner-Level steigert Chancen; **Chancen-Tabelle** (z. B. Rare 84 %, Epic ~15 %, Legendary ~1 %, darüber Mythic, Supreme, Celeste) |
| Shops | Bronze-, Silber-, Gold-Store mit eigener Währung |
| Navigation | ca. 7 Reiter unten, rote Badges als Rückkehr-Anreize |

**Folge:** Das fertige Spiel hat ~10 Systeme. Unser Prototyp braucht davon nur: Kampf + Gold-Upgrades, Heldensammlung, Fahrzeug, 1 Dungeon, Arena, Beschwören.

## Folgen für uns

- **Seitenansicht übernehmen (Genre-Konvention):** Schildkröte läuft von links nach rechts, Gegner kommen von rechts. Riesen-Ersparnis gegenüber Castle Clash: **eine Blickrichtung statt 8**.
- **Aufteilung oben Kampf / unten UI** ist Genre-Standard, frei nutzbar.
- **Stilfrage (offen, wichtig):** Bounty Bash ist 2D handgezeichnet. Unsere Blender-Pipeline (`farm-idle`) erzeugt weiche 3D-Spielzeugoptik. Optionen:
  1. **Blender mit Toon-Shading** (flache Schattenstufen + Kontur per Freestyle oder Inverted Hull): nah an „Cartoon mit Kontur“, von mir produzierbar, wirkt aber glatter als Handzeichnung. **Empfehlung.**
  2. Handgezeichnetes 2D: am nächsten am Vorbild, braucht aber einen Zeichner (Kosten) oder KI-Bilder (Konsistenz und Rechtefragen).
  3. Weicher 3D-Look wie `farm-idle`: eigenständig, freundlicher, aber weniger „frech“.
- **Eigene Akzente statt Kopie:** Wald/Sumpf/Kristall statt Meer, Schildkröte statt Schiff, eigene Kreaturen statt Piraten-Tiere; zum Beispiel Kampf grün-türkis, UI weiterhin warm (Holz, Moos, Gold).

## Nächste Prüfung

Eine **Stilprobe** in Blender mit Toon-Shading: Schildkröte (Platzhalterform) + 2 Helden + 1 Gegner in Seitenansicht, auf Handygröße verkleinert. Kriterium: Figuren auf 60 px Höhe noch unterscheidbar, wirkt kräftig-bunt.
