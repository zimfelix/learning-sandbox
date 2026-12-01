# Abschlussbericht: Entscheider-Kontakte bei großen Firmen (DACH)

Stand: 01.12.2026 · Grundlage: Deep Research mit fünf Recherchesträngen (`notes/`) und dem ausführlichen Quellenbericht (`bericht.md`). Keine Rechtsberatung; vor einem produktiven Einsatz anwaltlich prüfen lassen.

**Leitfrage:** Wie kommen wir legal an hochwertige Ansprechpartner (Entscheider) bei großen Firmen und, wo möglich, an ihre Direkt- oder Mobilnummer, ohne den Weg über das Kontaktformular der Website?

## 1. Kernaussagen

1. **Es gibt zwei Wege, die man kombiniert, statt zwischen ihnen zu wählen.**
   - **Weg A:** Nummern über Datenanbieter beziehen.
   - **Weg B:** Zuerst nur den Ansprechpartner aus legalen Quellen ermitteln, dann gezielt über offizielle Wege (Zentrale, Vorzimmer) mit Namen, Anlass und Skript ansprechen.
   - Weg B entscheidet, **wer** angesprochen wird. Weg A dient nur noch dazu, **diese** Namen gezielt mit Nummern zu ergänzen.
2. **Anbieterdaten sind lückenhaft.** Im einzigen DACH-Test lieferten Lusha und Kaspr bei C-Level nur in 31–43 % der Fälle eine Nummer, und nur 22–31 % erreichten die richtige Person. Ein Praxistest mit echten Anrufen kam auf 19–25 % in Deutschland.
3. **Bei Bußgeldern zählt die Herkunft der Daten, nicht ob sie auffindbar sind.**
   - Das BVerwG (6 C 3.23, 2025) koppelt die Beschaffung an den späteren Anruf: Wer eine Nummer nicht zulässig anrufen darf, darf sie für die Akquise auch nicht erheben.
   - Behörden haben Anbieter sanktioniert: Kaspr 240.000 €, Lusha 2 Mio. € (angefochten).
   - Auch ein Datennutzer wurde belangt: Solocal 900.000 €.
4. **Im Konzern sind Bereichs- und Abteilungsleiter das realistischere Ziel als C-Level.** Sie sind etwa vier- bis fünfmal häufiger erreichbar (Agentur-Erfahrungswert: 1,75 gegenüber 0,4 Gesprächen pro Stunde) und oft die eigentlichen Fachentscheider.
5. **Die Daten sind nicht der Engpass, die Wählzeit ist es.** Rechnerisch kosten die Daten rund 2,80 € pro erreichtem Entscheider. Teuer sind falsche Nummern. Geld gehört deshalb in Verifikation und saubere Herkunft, nicht in maximale Abdeckung.

## 2. Begriffe, die man auseinanderhalten muss

| Begriff | Bedeutung |
|---|---|
| **Data Quality** (Datenqualität) | Ist die Nummer korrekt und aktuell, ist sie eine Mobilnummer und keine Zentrale, gehört sie der Person? |
| **Lead Quality** (Lead-Qualität) | Richtige Firma (ICP), richtige Rolle im Einkaufsgremium, richtiger Zeitpunkt (Anlass)? |
| **Rechtliche Nutzbarkeit** | Ist die Herkunft belegt und gibt es einen konkreten Anlass für den Anruf? |
| **ICP** (Ideal Customer Profile, ideales Kundenprofil) | Festgelegte Merkmale der Zielfirmen: Branche, Größe, Region, Auslöser |
| **Durchwahl** (Direct Dial) | Gehört der Firma und bleibt dort, wenn die Person wechselt |
| **Mobilnummer** | Kann ein Firmenhandy oder privat sein. Private Nummern sind rechtlich am riskantesten |
| **Enrichment** (Anreicherung) | Eine vorhandene Namensliste wird um Kontaktdaten ergänzt |
| **Waterfall Enrichment** (Kaskadenabfrage) | Mehrere Anbieter werden nacheinander abgefragt, bis einer einen Treffer liefert |
| **Scraping** (automatisiertes Auslesen) | Ein Programm liest Webseiten oder Profile automatisch aus. Das ist etwas anderes als Vernetzung |

## 3. Was funktioniert, was nicht

### ✅ Umsetzbar (legal bzw. gut vertretbar)

| Weg | Liefert | Bedingung |
|---|---|---|
| Pressemitteilungen, Fachpresse, Personalmeldungen | Name, Rolle, oft Themenbezug | Nur freiwillig Veröffentlichtes, Quelle mitspeichern |
| Lizenzierte Firmendatenbanken (North Data, Dealfront, D&B, Implisense) | Geschäftsführung, Vorstand, Prokura, Firmenstruktur | Lizenzbedingungen einhalten |
| Handelsregister/Unternehmensregister, **einzeln** abgerufen | Geschäftsführung, Vorstand, Prokura, Jahresabschlüsse | § 9 HGB: nur einzelne Abrufe zu Informationszwecken |
| Sales Navigator / Xing, **manuell** recherchiert | Name, Rolle, Organigramm-Bild | Nur ansehen und identifizieren, nicht automatisiert auslesen |
| Messe-Aussteller-, Referenten- und Konferenzlisten | Name, Rolle, Themenbezug | Messegespräch zählt als Vorkontakt, bloße Teilnahme nicht |
| Trigger-Events (Führungswechsel, Expansion, Finanzierung) | Person **plus Anlass** | Stärkt die mutmaßliche Einwilligung nach § 7 UWG |
| Recherche-Anruf in der Zentrale („Wer verantwortet Thema X?“) | Name der zuständigen Person | Ehrlich auftreten, kein Pretexting |
| Zentrale oder Vorzimmer **mit Namen, Anlass und Skript** | Gespräch oder Durchwahl | Anlass muss konkret sein. Rechtlich bleibt es ein Werbeanruf |
| Nummer vom Entscheider selbst (Visitenkarte, Gespräch, Antwort-Signatur) | Mobilnummer oder Durchwahl | Stärkste Quelle, setzt aber bereits Kontakt voraus |

### ⚠️ Grauzone (nur mit Bedingungen)

| Weg | Problem | Bedingung, unter der es vertretbar wird |
|---|---|---|
| Datenanbieter (Cognism, Kaspr, Lusha, Dealfront, Apollo) | Herkunft der Mobilnummern oft unklar; Käufer haftet mit | Herkunft schriftlich belegen lassen, nur geschäftliche Nummern, Benachrichtigung der Betroffenen nach Art. 14 DSGVO, Opt-out |
| Browser-Erweiterungen auf LinkedIn/Xing | Für den Nutzer ist die Herkunft kaum prüfbar; Plattformrisiko | Nur gezielt für einzelne vorher bestimmte Personen, nicht in der Masse |
| Kaskadenabfrage (Clay, FullEnrich, BetterContact) | Mehr Treffer, aber auch mehr Lieferanten mit ungeklärter Herkunft | Liste der Unterlieferanten anfordern, Treffer selbst verifizieren |
| Eigener Crawler auf **Firmenwebsites** (Team- und Ansprechpartnerseiten, Presse-PDFs) | Erheben ist vertretbar, der Anruf braucht trotzdem einen Anlass | Nur freiwillig veröffentlichte Seiten, **kein Impressum**, robots.txt und Nutzungsbedingungen beachten, Quell-URL je Datensatz speichern |
| Signaturen aus bestehender Korrespondenz | Funktioniert nur bei bestehendem Kontakt | Nur aus echter, rechtmäßiger Korrespondenz |

### ❌ Nicht machen

| Weg | Warum |
|---|---|
| Bot oder Scraper auf LinkedIn/Xing, vor allem mit Login | Verstößt gegen die Nutzungsbedingungen; CNIL-Bußgeld gegen Kaspr, Proxycurl nach Klage von LinkedIn eingestellt; Profile enthalten ohnehin kaum Nummern |
| Impressum oder Branchenverzeichnisse für Kaltakquise auslesen | DSK-Orientierungshilfe Ziff. 4.2; BVerwG 6 C 3.23 |
| Massenabruf aus dem Handelsregister | § 9 HGB erlaubt nur einzelne Abrufe |
| Kalt-Mails, nur um Abwesenheitsnotizen mit Nummern auszulösen | Schon der Versand verstößt gegen § 7 UWG |
| Give-to-get (eigene Kontakte oder das Postfach an Anbieter geben) | Fremde Kontaktdaten darf man nicht weitergeben |
| Private Mobilnummern ohne Herkunftsnachweis | Kern der Bußgelder gegen Kaspr und Lusha |
| Pretexting (sich als Kunde, Lieferant oder Kollege ausgeben) | Irreführung nach §§ 3, 5 UWG, und kontraproduktiv |

## 4. Weg A: Datenanbieter

### Woher die Anbieter ihre Daten haben

| Anbieter | Datenherkunft laut Quellen | Stärke DACH | Risikosignal |
|---|---|---|---|
| **Cognism** | Quellen nicht offengelegt; ruft einen Teil der Nummern zur Prüfung an (~10 Mio. Kontakte, etwa 2 % des Bestands) | hoch (Anbieterangabe) | wenig öffentlich |
| **Kaspr** (gehört zu Cognism) | LinkedIn-Scraping, auch von eingeschränkt sichtbaren Daten | hoch | CNIL 240.000 €; Datenbank 2026 gelöscht, neue Herkunft offen |
| **Lusha** | Signaturen, E-Mail-Header und Kalender aus den Postfächern von Community-Mitgliedern; Datenkauf; Scraping; früher Adressbuch-Upload | eher USA-lastig | Garante 2 Mio. € (angefochten) |
| **ZoomInfo** | Signaturen und Kontaktbücher der Gratis-Nutzer (Give-to-get) | eher USA-lastig | US-Sammelklagen |
| **Apollo** | „öffentlich gesammelte“ Datenbank; benachrichtigt Betroffene, bietet Opt-out | dünn | Datenleck 2018 |
| **Dealfront** | Handelsregister, Pressemonitoring, Erweiterung für Xing | hoch bei Firmendaten | Mobilnummern-Abdeckung unbelegt |
| **Kaskaden** (Clay, FullEnrich, BetterContact) | Fragen über 20 Anbieter ab (RocketReach, People Data Labs, ContactOut, Datagma …) | Abdeckung ↑ | Herkunft vervielfacht sich |

**Muster:** Mobilnummern bei Massenanbietern stammen überwiegend aus **Signaturen und Adressbüchern anderer Leute**, aus Scraping und aus Datenkauf. Nur Cognism dokumentiert eine telefonische Prüfung, und auch das nur für einen kleinen Teil.

### Kosten (Listenpreise, meist Anbieterangaben)

| Anbieter | Kosten |
|---|---|
| Self-Service-Tools (Lusha, Kaspr, Kaskaden) | etwa 0,35–0,75 USD pro gefundener Mobilnummer |
| Dealfront | 79–599 €/Monat, Telefonnummern erst ab 369 €/Monat |
| Cognism, ZoomInfo | nur auf Anfrage, Schätzungen ab etwa 15.000 USD/Jahr |

## 5. Weg B: Erst den Ansprechpartner, dann der offizielle Weg

```text
Quellen (Presse, Register, Firmenseiten, Sales Navigator, Trigger)
   → Name + Rolle + Firma + Anlass + Quell-URL
   → Recherche-Anruf: Zuständigkeit bestätigen
   → ca. 48 h später: Zentrale/Vorzimmer, gezielt nach Namen fragen, Skript mit konkretem Anlass
   → Gespräch, Termin oder Durchwahl/Mobil direkt von der Person
```

**Was die Recherche dazu sagt:**

- **Wählversuche pro Gespräch:** etwa 19 über die Zentrale, etwa 13 über die Durchwahl, weniger als 10 über die Mobilnummer. Das sind Anbieterzahlen von Prospeo.
- **Konzern:** Agenturen rechnen damit, dass es Monate dauern kann, bis man den richtigen Ansprechpartner erreicht. Ein Einstieg über Bereichs- und Abteilungsleiter klappt deutlich häufiger.
- **Tonalität:** ehrlich, bestimmt, mit vollem Namen nach der Person fragen. Die Assistenz behandelt man als Verbündete. Tricks gelten in allen Quellen als kontraproduktiv.
- **Vorteil:** Der Anlass wird gleich mit dokumentiert. Das hilft rechtlich (mutmaßliche Einwilligung) und verbessert die Lead-Qualität.

## 6. Wie ein System aussehen könnte (Konzept)

```text
┌─────────────┐   ┌──────────────────┐   ┌──────────────┐   ┌─────────────┐   ┌──────────────┐
│ 1. ICP +    │ → │ 2. Identifikation│ → │ 3. Abgleich  │ → │ 4. Kontakt- │ → │ 5. Ansprache │
│ Trigger     │   │ Presse, Register,│   │ 2 Quellen?   │   │ weg wählen  │   │ + Rückmeldung│
│ (Zielfirmen)│   │ Firmenseiten     │   │ Rolle aktuell│   │ A oder B    │   │ ins CRM      │
└─────────────┘   └──────────────────┘   └──────────────┘   └─────────────┘   └──────┬───────┘
                                                                                     │
        ▲────────────────── Ergebnisse (richtige/falsche Person, Zentrale) ──────────┘
```

| Baustein | Aufgabe | Quellen und Tools |
|---|---|---|
| **1. Zielfirmen** | Firmen nach ICP filtern; Auslöser beobachten | North Data, Dealfront, Fachpresse, Personalmeldungen |
| **2. Identifikation** | Namen und Rollen finden | eigener Crawler nur auf Firmenwebsites und Presse-PDFs; Register einzeln; Sales Navigator manuell |
| **3. Abgleich** | Ist die Person noch in der Rolle? Bestätigen zwei unabhängige Quellen dasselbe? | zweite Quelle, Recherche-Anruf |
| **4. Kontaktweg** | Weg A: Nummer nur für diese Namen anfragen. Weg B: Zentrale mit Namen | getesteter Anbieter mit belegter Herkunft; Leitungstyp- und HLR-Abfrage (aktiv? mobil?) |
| **5. Rückmeldung** | Jedes Anrufergebnis erfassen; falsche Nummern sperren und reklamieren | CRM |

**Pflichtfelder je Datensatz** (bilden Qualität und Nachweis zugleich):

| Feld | Zweck |
|---|---|
| Firma, Name, Rolle | Lead-Qualität |
| Quell-URL, Quelltyp, Erhebungsdatum | Herkunftsnachweis, Abgleich |
| Anlass/Trigger | Rechtlicher Anrufgrund und Lead-Qualität |
| Nummer, Nummerntyp (Zentrale, Durchwahl, geschäftlich mobil, privat), Nummernquelle (welcher Anbieter) | Datenqualität, Anbietervergleich |
| Prüfstatus, letztes Prüfdatum | Datenverfall erkennen (etwa 15–25 % pro Jahr) |
| Datum der Art.-14-Information, Widerspruch | DSGVO |

**Qualitäts-Gates (Prüfpunkte):**
- Kein Datensatz ohne Quelle.
- Kein Anruf ohne Anlass.
- Keine private Mobilnummer ohne Herkunftsnachweis.
- Listen, die älter als 6–12 Monate sind, vor dem Wählen neu prüfen.

## 7. Nächste Schritte

1. **ICP und Zielrollen festlegen:** Branche, Firmengröße, Region; welche Rollen (Bereichs- oder Abteilungsleitung welcher Funktion); welche Auslöser einen Anruf begründen.
2. **Manueller Pilot für Weg B:** 20–30 Zielfirmen per Hand durch die Pipeline führen, mit Quellen, Abgleich, Recherche-Anruf und Ansprache mit Skript. Messen: Wie viele Ansprechpartner wurden gefunden, wie viele Gespräche kamen zustande, wie lange hat es pro Firma gedauert?
3. **Anbietertest für Weg A:**
   - 200 Kontakte aus dem ICP an 2–3 Anbieter geben (z. B. Cognism oder Kaspr, Dealfront, eine Kaskade), aufgeteilt nach Land und Hierarchie.
   - Davon etwa 50 tatsächlich anrufen.
   - Kennzahl: **Preis pro gültiger Nummer**.
   - Ground-Truth-Nummern (intern bestätigte Nummern als Vergleichsbasis) nicht vorab bei Anbietern mit Community-Netzwerk hochladen.
4. **Fragenkatalog an die Anbieter, schriftlich:**
   - Woher stammt jeder Datensatz?
   - Ist die Nummer geschäftlich oder privat?
   - Werden die Betroffenen nach Art. 14 DSGVO benachrichtigt?
   - Wie lange werden die Daten gespeichert?
   - Welche Unterlieferanten gibt es?
   - Laufen Behördenverfahren gegen den Anbieter?
5. **Nachrecherche zu den Lücken:** Stellenanzeigen, öffentliche Ausschreibungen, Verbände und IHK-Gremien als Quellen für Ansprechpartner.
6. **Anwaltliche Prüfung**, bevor der Prozess automatisiert oder hochskaliert wird. Bei Zielen in Österreich gilt § 174 TKG: auch im B2B nur mit vorheriger Einwilligung.
7. **Erst danach bauen:** den Crawler und die Pipeline als Liefer-Vorhaben, nicht in der `learning-sandbox`, sondern im Repo `zimfelix/leadfinder`.

## 8. Grenzen dieser Recherche

- Es gibt keinen unabhängigen DACH-Benchmark für Anbieter. Fast alle Zahlen stammen von Anbietern oder Wettbewerbern.
- Es gibt keine deutsche Behördenentscheidung gegen Mobilnummern-Anbieter oder deren B2B-Käufer und kein Urteil, das private und geschäftliche Mobilnummern trennt.
- Einige Entscheidungen (BVerwG, Garante) wurden nur über Pressemitteilungen und Sekundärquellen geprüft, nicht im Volltext.
- Nicht recherchiert: Stellenanzeigen, Ausschreibungen, Verbände, Alumni-Netzwerke; die Lage in der Schweiz nur am Rande.
