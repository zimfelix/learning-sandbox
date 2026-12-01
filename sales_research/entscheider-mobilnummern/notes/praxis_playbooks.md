# Praxis-Playbooks: Phone-first-Prospecting für Entscheider in größeren Unternehmen (DACH, Stand Dez. 2026)

Hinweise zur Quellenlage (gilt für alle Abschnitte): Fast alle verfügbaren Zahlen stammen von Anbietern (Datenanbieter, Dialer-Hersteller, Agenturen), die mit diesen Zahlen verkaufen. Unabhängige, DACH-spezifische Messungen sind selten. Die einzige gefundene Quelle mit offengelegter Methodik und echten DACH-Wähldaten ist der Answrd/Profitbl-Benchmark (Okt. 2026), allerdings mit kleinen Stichproben. US-zentrierte Daten sind jeweils als solche markiert. Es wurden keine Kontaktdaten konkreter Personen recherchiert oder notiert. Reddit-Threads (r/sales) wurden über die Suche nicht gefunden.

## 1. Wie DACH-Agenturen und SaaS-Teams Mobil-/Durchwahlnummern beschaffen (Prozess: List Building → Enrichment → Verifikation → Calling)

### Takeaway
Der beschriebene Praxisprozess ist: ICP-Liste (Firmendaten, oft Sales Navigator/Handelsregister-basierte Tools) → Anreicherung mit Mobilnummern über einen oder mehrere Datenanbieter (zunehmend als "Waterfall") → Verifikation fast nur durch tatsächliches Anwählen → Calling mit mehreren Versuchen und CRM-Nachverfolgung. Kleinere DACH-Agenturen arbeiten weiterhin stark über Zentrale/Firmennummern und das Vorzimmer; teure, telefonverifizierte Mobilnummern (Cognism "Diamond Data") sind eher bei SaaS-Teams mit UK/EU-Fokus verbreitet.

### Cited Findings
**Quellen für Nummern (Agenturpraxis):**
- OB2B (Outbound-Agentur mit DACH-Fokus, Team in Kroatien; COO im eigenen Podcast): Quellen sind öffentlich verfügbare Firmennummern, im Internet recherchierte Kontakte sowie gekaufte oder interne Listen, gruppiert nach Fit; LinkedIn Sales Navigator wird zur Recherche vor dem Anruf genutzt, die eigentliche Qualifizierung passiert aber im Gespräch. Gekaufte Listen ohne Nachfassen seien "worthless". — [OB2B Podcast "B2B Lead Generation in the DACH Region"](https://ob2b.io/en/podcast/b2b-lead-generation-in-the-dach-region)
- Vangates (DE-Agentur, Blog vom 30.09.2026): "Gute" Mobilnummern kosten beim Datenlieferanten 10–50 Cent pro Stück, Festnetznummern sind teils kostenlos; viele Mobilnummern von Datenanbietern seien falsch oder nicht vergeben; 0180-Nummern gingen "meist schief". — [Vangates: Kaltakquise 2026](https://vangates.com/blog/kaltakquise/)
- Leadbase (DE-Anbieter für Entscheider-Mobilnummern) wirbt damit, "95 % der B2B-Entscheider direkt zu erreichen" – reines Anbieterversprechen, keine Messung. — [Leadbase Use Case Cold Calling](https://www.leadbase.io/use-case/cold-calling)

**Datenanbieter-Landschaft für DACH (laut Vergleichsblogs, Herkunft der Zahlen meist unklar):**
- Cognism gilt in Vergleichsartikeln als stärkster Anbieter für europäische, telefonverifizierte Mobilnummern; ein Blog nennt 80–90 % Mobil-Genauigkeit für Diamond Data vs. 60–70 % bei Lusha (Herkunft unklar). Ob DACH bei Cognism stark oder nur "ordentlich" (Schwerpunkt UK/US) ist, wird widersprüchlich bewertet. — [syncgtm: Phone Databases Europe](https://syncgtm.com/blog/best-phone-databases-europe); [leadhaste: Cognism vs Lusha](https://leadhaste.com/blog/cognism-vs-lusha); [b2bdatareviews: Cognism vs Dealfront](https://b2bdatareviews.com/compare/cognism-vs-dealfront/)
- Dealfront (ehem. Echobot) wird für DACH-Firmentiefe (Handelsregisterdaten DE/AT/CH) und Website-Besucher-Intent empfohlen, aber als schwach bzw. ohne menschlich verifizierte Mobilnummern beschrieben. Lusha gilt als US-stark, in Europa schwächer und weniger streng validiert. — [b2bdatareviews: Cognism vs Dealfront](https://b2bdatareviews.com/compare/cognism-vs-dealfront/); [anilead: Sales Intelligence Tools Vergleich Deutschland](https://anilead.io/en/blog/sales-intelligence-tools-vergleich-deutschland)
- In einem europäischen Praxis-Benchmark (Okt. 2026) wurden für DACH v. a. Kaspr und Eficia als Hauptquellen genutzt, ergänzt um Tomba, FullEnrich, Lusha, Prospeo u. a. im Waterfall. — [Answrd/Profitbl: European B2B Data Enrichment 2026](https://www.answrd.co/blog/european-b2b-data-enrichment-2026)

**Waterfall-Enrichment (mehrere Anbieter nacheinander):**
- Answrd-Waterfall auf 461 Senior-IT/Security-Kontakten (Benelux): 85 % mit nutzbarer Mobilnummer (Kaspr 225, Tomba +31, Eficia +133). Wichtig: "Win share" spiegelt die Position im Waterfall, nicht die Anbieterqualität. — [Answrd/Profitbl](https://www.answrd.co/blog/european-b2b-data-enrichment-2026)
- Cleanlist (Anbieter, 500 Leads): Waterfall lieferte für 85 % eine Durchwahl/Mobilnummer, Einzelquellen auf derselben Liste 30–60 %. — [Cleanlist Benchmark 2026](https://www.cleanlist.ai/blog/2026-07-05-b2b-data-enrichment-accuracy-benchmark-2026)
- Outbound-Kitchen-Benchmark (US-Kontakte, zitiert von Datamagnet): bester Einzelanbieter 87 % Roh-Abdeckung, aber nur 51 % verifiziert richtige Person; Waterfall mit vier Anbietern ca. 65 % richtige Person, mit abnehmendem Grenznutzen je zusätzlicher Quelle. [US-Daten] — [Datamagnet: State of B2B Data 2026](https://www.datamagnet.co/post/state-of-b2b-data-2026-enrichment-benchmark-report/)

**Verifikation:**
- Answrd definiert drei Stufen: "found" (Nummer geliefert) → "usable" (Mobilnummer im Land des Kontakts, Format-/Ländercheck, nicht bekannt schlecht) → "reached the person" (live angewählt, richtige Person hebt ab). Einzige echte Genauigkeitsprüfung ist das Live-Anwählen; ein reiner Line-Check (z. B. HLR) erkenne private Nummern und Jobwechsel nicht. — [Answrd/Profitbl](https://www.answrd.co/blog/european-b2b-data-enrichment-2026)

**Calling-Kadenz:**
- Akquisebüro (AT): oft 7–8 Anrufversuche nötig, um den Entscheider zu erreichen. — [Akquisebüro: Ist Telefonakquise noch relevant?](https://www.akquisebuero.at/blog/ist-telefonakquise-noch-relevant)
- Selling2B zitiert Cognism: 93 % aller Gespräche kommen bis zum dritten Anrufversuch bei derselben Person zustande. — [Selling2B: Kaltakquise](https://selling2b.de/kaltakquise/)
- Cognism (eigene Daten, 200k+ Calls 2025): im Schnitt 1,55 Anrufe bis zum Erreichen eines Prospects (Vorjahr 2,9); beste Zeitfenster 10–11 Uhr und 14–15 Uhr, Donnerstag stärkster, Freitag schwächster Tag. Keine DACH-Aufschlüsselung im Text. — [Cognism Cold Calling Report 2026](https://www.cognism.com/reports/cold-calling-report-2026)
- OB2B: zwischen Anrufen kurze, personalisierte E-Mail mit Bezug aufs Gespräch; ohne CRM gehen Long-Cycle-Leads ("Rufen Sie in einem Jahr wieder an") verloren. — [OB2B Podcast](https://ob2b.io/en/podcast/b2b-lead-generation-in-the-dach-region)

**Produktivität/Volumen:**
- Vangates: Benchmark 300–400 Anrufe pro 8-Stunden-Tag (Erfahrungswert); ein guter Agent bucht 1–10 Termine pro Tag (bis 15 in sehr einfachen Fällen). Fallbeispiel: Mitarbeitende eines Kunden schafften nur 3–5 Anrufe pro Tag; nach Auslagerung >100 telefonisch gebuchte Termine/Monat (April–Sept. 2026). — [Vangates](https://vangates.com/blog/kaltakquise/)

### Inferences
- Der "Standard-Stack" einer DACH-Outbound-Organisation 2026 scheint zu sein: Firmen-/Account-Liste (Sales Navigator, Dealfront o. Ä.) + Mobilnummern aus 1–4 Enrichment-Quellen + Verifikation durch Wählen + Kadenz von 3–8 Versuchen pro Person, kombiniert mit E-Mail/LinkedIn. Agenturen mit älterer Tradition (Callcenter-Stil) setzen weiterhin stark auf Zentrale und Vorzimmer statt Mobilnummern.
- Der Unterschied zwischen "Nummer gefunden" und "richtige Person erreicht" ist der zentrale Prüfpunkt; Anbieter-Abdeckungsquoten messen fast immer nur "found".

### Gaps
- Keine veröffentlichten, detaillierten Playbooks großer deutscher SDR-as-a-Service-/Terminierungsagenturen mit Quellenmix gefunden (Agenturen legen ihre Datenquellen in der Regel nicht offen).
- Keine OMR-Artikel, LinkedIn-Posts von DACH-Sales-Leadern oder Reddit-Threads mit konkreten Zahlen gefunden (Suchen lieferten nur Anbieter-Blogs).
- Kein Befund dazu, ob große DACH-Agenturen eigene Telefon-Verifikationsteams betreiben.

## 2. Benchmarks: Connect Rates (Mobil vs. Durchwahl vs. Zentrale), Auffindbarkeit von Mobilnummern DACH vs. US, Kosten pro Gespräch

### Takeaway
Richtung ist konsistent (Mobil > Durchwahl > Zentrale), absolute Werte schwanken je nach Definition von "Connect" stark (von ~4,5 % bis 67 %). Für DACH zeigt der einzige gefundene unabhängigere Praxis-Benchmark: In Deutschland erreichen ca. 19–25 % der angewählten "nutzbaren" Mobilnummern tatsächlich die richtige Person, in der Schweiz ca. 20 %. Die Auffindbarkeit von Mobilnummern liegt in DACH laut Anbietern spürbar unter den USA (DE ca. 45–60 % vs. US 55–86 % je Anbieter; eine Quelle nennt EU nur 15–35 %).

### Cited Findings
**Connect Rates nach Nummerntyp:**
- Cognism: Durchwahlen sind "147 % more likely to connect than switchboard"; verifizierte Mobilnummern "3x more likely to connect" (Basis nicht angegeben); Zentrale hat die "lowest" Connect Rate; Branchenschnitt "about one live conversation for every 22 calls" (≈ 4,5 %). Anbieter-Marketing, Basis nicht offengelegt. — [Cognism: B2B Direct Dials](https://www.cognism.com/blog/b2b-direct-dials)
- Cognism-Blog behauptet 4–10x höhere Pickup Rates mit Mobilnummern (keine Primärquelle gefunden). — [Cognism: Is Cold Calling Dead?](https://www.cognism.com/blog/is-cold-calling-dead)
- Cognism "State of Outbound 2026" (nur Such-Snippet, Volltext nicht geprüft): SDRs mit verifizierten Kontaktdaten erreichten eine Answered Rate von 13,3 %, fast so hoch wie AEs, die warme Leads anrufen (14,4 %). — [Cognism State of Outbound 2026](https://www.cognism.com/reports/state-of-outbound-2026)
- Skipcall (Dialer-Anbieter): Connect Rate 2026 8–12 % auf generischen Daten vs. 18–22 % auf verifizierten Mobil-Durchwahlen. [Global/US-lastig, Anbieter] — [Skipcall: Cold Call Connect Rate Benchmarks](https://skipcall.io/en/blog/cold-call-connect-rate-benchmarks)
- Skipcall (DE-Artikel) rechnet mit 11 % Baseline-Connect-Rate auf einer Nummer (Annahme, nicht belegt). — [Skipcall: Local Presence Dialing Deutschland](https://skipcall.io/de/blog/local-presence-dialing-deutschland)
- Vangates (eigene DE-Anrufdaten 2026): ca. 67 von 100 Wählversuchen kommen zustande, bei ca. 25 % nimmt niemand ab, ca. 3 % der Nummern sind tot/gesperrt; von 100 Verbindungen dauern ca. 34 länger als 30 Sekunden. Nicht nach Mobil/Festnetz getrennt; "Verbindung" umfasst offenbar auch Zentrale/Gatekeeper/nicht-Entscheider. — [Vangates](https://vangates.com/blog/kaltakquise/)
- Die Vertriebswikinger nennen 23 % durchschnittliche Erreichbarkeit von Entscheidern (Eigenangabe). — [Die Vertriebswikinger: Kaltakquise](https://dievertriebswikinger.de/glossar/kaltakquise/)
- Cognism-naher Review: Teams mit ICP in UK, DACH und Nordeuropa sähen 2–3x Connect Rates gegenüber Standarddatenbanken; derselbe Review zitiert einen unabhängigen Test, wonach 62,5 % der Cognism-Nummern (Mobil, Durchwahl, Festnetz) unvollständig waren. — [Cold Email Manifesto: Cognism Review](https://coldemailmanifesto.com/cognism-review)

**DACH-Praxisdaten (Answrd/Profitbl, Okt. 2026; einzige gefundene Quelle mit Live-Wähldaten pro Land):**
- Deutschland, Kaspr: 130 von 168 "usable" (77 %); 22 von 87 angewählten erreichten die richtige Person (25 %).
- Deutschland, Eficia: 91 von 93 usable; 11 von 57 angewählten erreichten die Person (19 %).
- Schweiz, Kaspr: 46 von 88 usable (52 %); 8 von 40 erreichten die Person (20 %). Schweiz, Eficia: 27/27 usable, aber 0 von 14 erreicht.
- "Cheap tier": nur 3 von 71 Senior-Security-Kontakten in DE/AT/CH usable (4 %); bei 60 Mittelstand-/Public-Sector-Kontakten ergaben 133 Anrufe keine nutzbare Nummer.
- Frühere Läufe: breite Liste "DACH, 10–200 MA" 65–70 % Mobil-Qualität, bei Schweizer Firmen mit 11–50 MA 22 % Festnetz statt Mobil; enge Liste deutscher Marketing-Leiter/CEOs 99 % deutsche Mobil-Qualität (191 Kontakte).
- Vergleich: UK (Kaspr) 21 % erreicht, Frankreich 22 %, Schweden 43 %, Dänemark 42 %. Österreich ohne eigene Zahlen. Stichproben oft < 50 Wählversuche. — alle: [Answrd/Profitbl: European B2B Data Enrichment 2026](https://www.answrd.co/blog/european-b2b-data-enrichment-2026)

**Auffindbarkeit (Match Rate) DACH vs. US (alles Anbieterangaben):**
- Derrick: Mobil-Match-Rate US 56 %, Deutschland 49 %, UK 54 %, Frankreich 51 %. — [Derrick Phone Finder](https://derrick-app.com/features/phone-finder)
- Mapsleads: US-Tech-Buyer ab Director 55–75 %, EU-Buyer 15–35 % (Cognism führend). — [Mapsleads: Phone Number Enrichment Tools 2026](https://www.mapsleads.co/blog/phone-number-enrichment-tools-2026)
- Datagma: erwartete Match Rate 45–60 % für deutsche C-Suite, 35–50 % für westeuropäisches mittleres Management (kein US-Vergleich). — [Datagma: Best B2B Phone Data Europe](https://datagma.com/en/blog/best-b2b-phone-data-europe)
- FullEnrich: US-Mobil 86 %, EMEA-Telefon 71 % (nicht nach Land getrennt). — [FullEnrich: B2B Lead Enrichment](https://fullenrich.com/content/b2b-lead-enrichment)

**Kosten pro Nummer / Gespräch / Termin:**
- Answrd (Okt. 2026, auf Restkontakten, die andere Anbieter verfehlt hatten): Kosten pro nutzbarer Nummer Tomba ca. 0,05 USD, Eficia ca. 0,27 USD, FullEnrich ca. 0,75 USD, Lusha ca. 7,75 USD, Prospeo ca. 14 USD; Kaspr standalone ca. 0,69 EUR pro sauberer Mobilnummer. Da nur ca. 1 von 4 nutzbaren Mobilnummern die Person erreicht, liegen die Kosten pro Gespräch etwa beim Vierfachen der Kosten pro nutzbarer Nummer. — [Answrd/Profitbl](https://www.answrd.co/blog/european-b2b-data-enrichment-2026)
- Vangates: Agentur typisch 1.000–5.000 EUR fix/Monat plus Erfolgshonorar, 200–500 EUR pro gebuchtem Termin; rein erfolgsbasiert 300–500 EUR nur bei einfachen Fällen; über gute Agentur 200–300 EUR pro Termin, in schwierigen Fällen etwa doppelt; Ads ca. 1.000–1.500 EUR pro Termin; eigener Telefonagent ca. 3.000 EUR brutto/Monat. Eigenes Team erst ab ca. 3–5 Mio. EUR Umsatz sinnvoll. — [Vangates](https://vangates.com/blog/kaltakquise/)
- Vangates (Plattformdaten Jan. 2025–Sept. 2026): Cold-Call-Termine finden zu 69,6 % statt, 18,2 % werden abgesagt, 12,2 % No-Show (Cold-E-Mail-Termine: 83,7 % / 4,9 % / 11,4 %). — [Vangates](https://vangates.com/blog/kaltakquise/)
- Skipcall-Rechenbeispiel (DE): 5.400 Anrufe → 594 Gespräche bei 11 % Connect Rate. — [Skipcall DE](https://skipcall.io/de/blog/local-presence-dialing-deutschland)

**Conversion Gespräch → Termin (DACH):**
- Phocus Direct (30 Jahre Praxis): 6–12 % der Entscheidergespräche führen zu einem qualifizierten Termin (pessimistisch 6 %, realistisch 9 %, optimistisch 12 %). — [Phocus Direct: Realistische Outbound-Quote](https://www.phocus-direct.de/blog/realistische-outbound-quote)
- Dirk Kreuter: 8–15 % Terminquote im B2B-Telefon bei guter Liste und Skript. — [Dirk Kreuter: Kaltakquise](https://www.dirkkreuter.com/blog/kaltakquise)
- Vangates: von 100 Gesprächen > 30 s werden 1–11 zum Termin (komplexe Software/IT ca. 1, Durchschnitt ca. 6). — [Vangates](https://vangates.com/blog/kaltakquise/)
- Cognism: Cold-Call-Success-Rate Branchenschnitt 2,7 % (2025er Daten; Vorjahr 2,3 %), Cognism-Team 11,3 %, Europa 16 % (Rang 1 der Regionen). Definition "success" ≠ Connect. — [Cognism Cold Calling Report 2026](https://www.cognism.com/reports/cold-calling-report-2026)

### Inferences
- Grobe Rechnung für DACH mit Answrd-Daten: Bei ca. 0,69 EUR pro sauberer Mobilnummer (Kaspr) und ca. 25 % Right-Person-Reach liegen die reinen Datenkosten pro erreichtem Entscheider bei ca. 2,80 EUR; teure Einzelquellen (Lusha 7,75 USD auf Restkontakten) würden ca. 30 USD pro Gespräch nur an Daten bedeuten. Die Personalkosten (Wählzeit) dominieren in jedem Fall; Datenkosten sind selten der Engpass.
- Die US-DACH-Lücke bei Mobilnummern ist laut allen Quellen real, aber ihre Größe hängt stark von Seniorität, Branche und Firmengröße ab (enge Marketing-/CEO-Listen bis 99 % Qualität, Security/Public Sector nahezu 0 % im Cheap Tier).
- Connect-Rate-Zahlen sind nicht vergleichbar, solange "Connect" einmal "jemand hebt ab" (Vangates 67 %), einmal "Gespräch mit Prospect" (Cognism ~4,5 %) und einmal "richtige Person erreicht" (Answrd 19–25 % pro angewählter usable Mobilnummer) bedeutet.

### Gaps
- Keine unabhängige, kontrollierte Messung "Mobil vs. Durchwahl vs. Zentrale" für DACH gefunden; das Verhältnis (147 %, 3x, 4–10x) stammt ausschließlich von Cognism.
- Keine belastbare Zahl zum Anteil der Entscheider in Konzernen (>2.000 MA) mit auffindbarer Mobilnummer in DACH.
- Cognism-Regionaldaten (Europa vs. UK vs. US) liegen nur als Grafik vor, DACH nicht separat.

## 3. Rolle telefonverifizierter Daten, Verifikationsteams, Datenhygiene und Decay

### Takeaway
"Phone-verified" (manuelles Anrufen der Nummer durch ein Research-Team) ist v. a. ein Cognism-Verkaufsargument; die Mehrheit der Praxis verifiziert durch das eigene Anwählen. Decay-Raten werden meist mit 20–30 % pro Jahr für Kontaktdaten angegeben (Telefon ca. 18 %), alle Werte von Anbietern ohne offengelegte Methodik. Mehrere Praktiker betonen: Datenqualität schlägt Dialer-Technik.

### Cited Findings
- Cognism: "We phone verify B2B cell phone numbers"; das Datenteam ruft Mobilnummern an, um zu bestätigen, dass sie zur richtigen Person gehören; Durchwahlen werden "cross-referenced" (Methode nicht beschrieben). Behauptet: verifizierte Mobildaten erreichen "87 % of your list" (undefiniert). Abgleich mit 15 bzw. 16 Do-Not-Call-Listen (widersprüchlich auf derselben Seite), u. a. für Deutschland, UK (TPS/CTPS), Frankreich. — [Cognism: B2B Direct Dials](https://www.cognism.com/blog/b2b-direct-dials)
- Cognism "State of Cold Calling 2026": telefonverifizierte Nummern erreichen mehr Personen einer Liste als Standard-Mobilnummern (nur Zusammenfassung, keine Zahl). — [Cognism Cold Calling Report 2026](https://www.cognism.com/reports/cold-calling-report-2026)
- Answrd: Line-Checks allein übersehen private Nummern und Jobwechsel; verlässlich sei nur das Live-Wählen. In einem Batch von 100 UK-Mobilnummern waren 12 nicht in Betrieb; über 1.195 B2B-Mobilnummern in einem Monat ca. 5 % tot. Decay wurde nicht gemessen. — [Answrd/Profitbl](https://www.answrd.co/blog/european-b2b-data-enrichment-2026)
- Vangates: ca. 3 % der angewählten Nummern tot oder gesperrt. — [Vangates](https://vangates.com/blog/kaltakquise/)
- Decay-Raten (alle Anbieterquellen):
  - ca. 2,1 % pro Monat ≈ 22,5 % pro Jahr (auf "Only-B2B" zurückgeführt). — [Landbase: Data Decay Statistics](https://www.landbase.com/blog/data-decay-rate-statistics); [Apollo Insights](https://apollo.io/insights/whats-the-average-rate-of-data-decay-in-a-b2b-contact-database-and-how-do-i-address-it)
  - 25–30 % Verlust pro Jahr in CRM ohne aktive Pflege ("Branchen-Benchmark"). — [ZoomInfo (DE)](https://pipeline.zoominfo.com/de/operations/poor-data-quality-impact)
  - Ausreißer 70,3 % pro Jahr (SMARTe-Angabe). — [Landbase: Data Freshness](https://landbase.com/blog/data-freshness-update-frequency-statistics)
  - Telefonnummern ca. 18 % Veränderung pro Jahr vs. E-Mail 23–30 %. — [Landbase: Contact Data Accuracy](https://www.landbase.com/blog/b2b-contact-data-accuracy-statistic)
- Praxisstimmen zu Daten vs. Dialer: Ein Newsletter über EMEA-SDR-Leader berichtet, Parallel Dialing sei "NOT the answer" solange Daten und Verhalten nicht stimmen; ein Team habe seine Connect Rate durch Neuaufbau der Datenschicht versechsfacht (Anekdote). — [SaleswiseSDR: Your dialer probably isn't the problem](https://saleswise.beehiiv.com/p/your-dialer-probably-isn-t-the-problem)
- Salesfinity: Parallel Dialer erhöhen den Durchsatz, nicht die Connect Rate; gehören in ein System mit Verifikation, Enrichment und Caller-ID-Management. — [Salesfinity: Why Connect Rates Are Low](https://salesfinity.ai/blog/why-connect-rates-are-low-(and-how-to-actually-fix-them)-a-manual-for-sdr-teams)
- Phocus Direct: veraltete Adressdaten senken die Terminquote "deutlich" (ohne Zahl). — [Phocus Direct](https://www.phocus-direct.de/blog/realistische-outbound-quote)

### Inferences
- Für ein DACH-Setup ist "Verifikation durch Calling + sofortiges Zurückspielen des Ergebnisses (falsche Person, tot, Festnetz) ins CRM" die praktisch gelebte Datenhygiene; Telefon-Verifikationsteams sind ein Anbieter-Feature, kein üblicher Agenturprozess (soweit veröffentlicht).
- Bei ~20–25 % Decay/Jahr sollte eine Kontaktliste spätestens nach 6–12 Monaten neu angereichert werden; Jobwechsel sind der Hauptgrund, warum "gültige" Mobilnummern die falsche Person erreichen.

### Gaps
- Keine DACH-spezifische Decay-Studie gefunden; keine Originalstudie hinter den 22,5 %/18 %-Werten.
- Keine Zahlen zur Größe oder Arbeitsweise von Cognism-Verifikationsteams für DACH.

## 4. Account-basierte Ansätze für Großunternehmen (Multi-Threading, untere Ebenen zuerst, Assistenzen)

### Takeaway
Für Konzerne rechnen DACH-Praktiker mit sehr niedriger Gesprächsfrequenz auf C-Level (ca. 0,4 Entscheidergespräche pro Arbeitsstunde bei >2.000 MA) und Monaten bis zum richtigen Ansprechpartner. Gelebte Praxis: über Bereichs-/Abteilungsleiter und das Vorzimmer einsteigen, freundlich nach der zuständigen Person fragen, einen konkreten Anlass statt eines Produkts nennen und mehrere Kontakte parallel aufbauen.

### Cited Findings
- Phocus Direct, mögliche telefonische Entscheidergespräche pro Arbeitsstunde nach Firmengröße (Spalten <50 / 50–500 / 501–2.000 / >2.000 MA): C-Level 1,75 / 1,25 / 0,75 / 0,4; Bereichsleiter 3,0 / 2,5 / 2,0 / 1,75; Abteilungs-/Teamleiter 4,0 / 3,5 / 2,5 / 2,0. Ein C-Level-Gespräch im Großkonzern kostet im Schnitt ca. 2,5 Stunden. Beispiel: Bereichsleiter bei 501–2.000 MA, pessimistisch: 100 Stunden → 200 Gespräche × 6 % = 12 Termine. — [Phocus Direct](https://www.phocus-direct.de/blog/realistische-outbound-quote)
- OB2B (COO): Bei Konzernen könne es "maybe several months" dauern, überhaupt durchzukommen; Same-/Next-Day-Termine unrealistisch. Mehrere Kontakte aufbauen, bis klar ist, wer das Thema verantwortet; keine Termine mit Personen ohne Zuständigkeit. Rezeptionen in DACH stellen oft durch, "as long as you're nice"; Interesse einer Rezeption wird nicht als KPI gezählt. Zweiter Anruf funktioniert oft, weil der erste freundlich war. — [OB2B Podcast](https://ob2b.io/en/podcast/b2b-lead-generation-in-the-dach-region)
- Vorzimmer-Taktiken (Verkaufstrainer-Blogs, nicht unabhängig geprüft): Vorzimmer als Verbündeten behandeln und fragen, wer sich um das Thema kümmert; Anlass statt Produkt nennen; wer nach "der Geschäftsführung" fragt, wird eher abgewimmelt; in festen Blöcken zu wechselnden Tageszeiten anrufen; Entscheider sind öfter selbst am Apparat, wenn das Vorzimmer nicht besetzt ist; bei Absage nach Rückrufzeitpunkt und Namen der Assistenz fragen. — [Vertriebszeitung: Übers Vorzimmer zum Entscheider](https://vertriebszeitung.de/so-gehts-uebers-vorzimmer-ran-an-den-entscheider/); [Krauss GmbH: So erreichen Sie den Entscheider](https://www.krauss-gmbh.com/blog/so-erreichen-sie-den-entscheider-effektive-strategien-f%C3%BCr-b2b-kaltakquise); [Krauss GmbH: An der Sekretärin vorbei](https://www.krauss-gmbh.com/blog/telefonakquise-wie-komme-ich-an-der-sekret%C3%A4rin-vorbei-effektive-strategien-f%C3%BCr-den-direktkontakt)
- Ein Blog berichtet, das Vorzimmer stellte beim Einstieg mit Namen 31-mal und bei einer Rollenfrage 52-mal durch (Herkunft/Stichprobe unklar, nicht belastbar). — [Krauss GmbH](https://www.krauss-gmbh.com/blog/so-erreichen-sie-den-entscheider-effektive-strategien-f%C3%BCr-b2b-kaltakquise)
- Phocus Direct: Partnerakquise erzielt deutlich höhere Quoten als Kundenakquise; vorqualifizierte Kontakte (Inbound, Intent, Trigger) performen besser; unbekannte Marken senken die Quote. — [Phocus Direct](https://www.phocus-direct.de/blog/realistische-outbound-quote)
- Vangates: komplexe Software/IT erreicht ca. 1 Termin pro 100 Gespräche > 30 s, also bis zu > 200 Gespräche pro Termin. — [Vangates](https://vangates.com/blog/kaltakquise/)

### Inferences
- Für Großunternehmen lohnt sich in DACH der Einstieg über Bereichs-/Abteilungsleiter (4–5x mehr Gespräche pro Stunde als C-Level im Konzern laut Phocus-Tabelle) und die Nutzung des Vorzimmers als Informationsquelle ("wer ist zuständig?") eher als der Versuch, den Vorstand per Mobilnummer direkt zu erreichen.
- Multi-Threading ist in DACH-Quellen eher als "mehrere Kontakte aufbauen, um Zuständigkeit zu finden" beschrieben als als formalisierte ABM-Methodik.

### Gaps
- Keine DACH-spezifischen Zahlen zu Multi-Threading (z. B. Anzahl Kontakte pro Account, Erfolgsquote "bottom-up referral").
- Keine Quelle zu dedizierten Taktiken gegenüber Vorstandsassistenzen in DAX-Konzernen mit Zahlen.

## 5. Typische Fehler und Reputations-/Rechtsrisiken (Abmahnungen, Spam-Kennzeichnung, Rufnummernsperrung)

### Takeaway
Hauptrisiken in DACH: (a) Recht – Deutschland erlaubt B2B-Anrufe nur bei mutmaßlicher Einwilligung mit konkretem Sachbezug, Österreich verlangt auch im B2B vorherige Einwilligung, die Schweiz knüpft an den Sterneintrag; zugekaufte Mobilnummern stehen datenschutzrechtlich unter Druck (CNIL-Bußgeld 240.000 EUR). (b) Netz/Reputation – viele Anrufe in kurzer Zeit, viele sehr kurze Anrufe und abgebrochene "Geisteranrufe" führen zu Spam-Labels; die BNetzA kann Rufnummern abschalten lassen. (c) Prozess – gekaufte Listen ohne Nachfassen, Überpersonalisierung, zu wenige Anrufe.

### Cited Findings
**Recht (Praxisblogs, keine Rechtsberatung; Primärtexte nicht geprüft):**
- Deutschland: B2B-Telefonwerbung nach § 7 Abs. 2 Nr. 1 UWG nur bei zumindest mutmaßlicher Einwilligung; BGH (I ZR 87/02, 2004) verlangt, dass "aufgrund konkreter tatsächlicher Umstände ein sachliches Interesse des Anzurufenden daran vermutet werden kann"; Branchenbucheintrag allein reicht nicht. Sanktion: Abmahnung mit strafbewehrter Unterlassungserklärung; Bußgeld bis 300.000 EUR (§ 20 UWG) betrifft Verbraucheranrufe. — [36leads: Kaltakquise B2B erlaubt? DE/AT/CH](https://www.36leads.io/de/blog/kaltakquise-b2b-erlaubt)
- BVerwG, 29.01.2025, 6 C 3.23 (laut Blogs): öffentlich verfügbare Nummern (Zahnarztpraxen) begründen keine Einwilligung; berechtigtes Interesse nach Art. 6 Abs. 1 lit. f DSGVO hilft nicht bei Wettbewerbsverstoß. Az. und Inhalt in dieser Recherche nicht am Original verifiziert. — [36leads](https://www.36leads.io/de/blog/kaltakquise-b2b-erlaubt); [Akquiseaffen: Kaltakquise B2B erlaubt?](https://akquiseaffen.de/blog/kaltakquise-b2b-erlaubt)
- Österreich: § 174 TKG 2021 – Werbeanrufe ohne vorherige Einwilligung unzulässig, keine mutmaßliche Einwilligung für Unternehmen; Verwaltungsstrafe bis 100.000 EUR (Fernmeldebüro, WKO 2024). — [36leads](https://www.36leads.io/de/blog/kaltakquise-b2b-erlaubt)
- Schweiz: UWG Art. 3 lit. u – Werbeanruf unlauter bei Sterneintrag im Verzeichnis oder nicht eingetragener Nummer (außer Geschäftsbeziehung); Firmennummer ohne Stern darf angerufen werden; Art. 23 UWG bis zu drei Jahre Freiheitsstrafe oder Geldstrafe bei Vorsatz (Regel stammt aus Kanzleipublikation 2020). — [36leads](https://www.36leads.io/de/blog/kaltakquise-b2b-erlaubt)
- CNIL-Bußgeld 240.000 EUR (SAN-2024-020) gegen einen Anbieter zugekaufter Handynummern. — [Akquiseaffen](https://akquiseaffen.de/blog/kaltakquise-b2b-erlaubt)
- Anonyme Werbeanrufe (unterdrückte Rufnummer) sind verboten; laut Sekundärquelle § 102 TKG (Paragraf nicht am aktuellen TKG geprüft). Seit 01.12.2022 müssen deutsche Netzbetreiber Anrufe aus dem Ausland mit deutscher Ortsnetznummer blockieren; angezeigte Nummer muss dem Anrufer zugeteilt sein. — [Welches-Netz](https://welches-netz.com/tipps-und-tricks/eigene-rufnummer-wird-als-spam-angezeigt-so-behebt-man-dieses-problem/); [Skipcall DE](https://skipcall.io/de/blog/local-presence-dialing-deutschland)
- Keine offizielle B2B-Sperrliste in DE; nur freiwillige DDV-Robinsonliste. — [Skipcall DE](https://skipcall.io/de/blog/local-presence-dialing-deutschland)

**Bundesnetzagentur (Primärquelle):**
- Belästigung liegt "in der Regel" vor bei Anrufen werktags vor 8 oder nach 20 Uhr, an Sonn-/Feiertagen oder "mehr als drei Mal am Tag". Maßnahmen nach § 123 TKG: Abmahnung, Abschaltung von Rufnummern, Portierungsverbot, Zwangsgelder; Bußgelder für belästigende Anrufversuche ohne Gespräch sind gesetzlich nicht vorgesehen. Ermittlung erfordert angezeigte Rufnummer. § 114 Abs. 2 TKG erlaubt der BNetzA Regeln für Dialer (laut Seite bisher nicht erlassen). Die Seite richtet sich an Verbraucher, B2B wird nicht thematisiert. — [Bundesnetzagentur: Predictive Dialer](https://www.bundesnetzagentur.de/DE/Vportal/TK/Aerger/Faelle/PredictiveDialer/start.html)
- Beispiel (älter): BNetzA ließ nach über 300 Beschwerden neun Rufnummern eines Callcenters abschalten, das offenbar einen Predictive Dialer nutzte. — [heise](https://www.heise.de/newsticker/meldung/Regulierer-schaltet-Callcenter-Rufnummern-nach-Belaestigungen-ab-2167590.html)

**Spam-Kennzeichnung:**
- Auslöser laut DE-Ratgeber: sehr viele Anrufe in kurzer Zeit und viele sehr kurze Gespräche unter 15 Sekunden. — [Welches-Netz](https://welches-netz.com/tipps-und-tricks/eigene-rufnummer-wird-als-spam-angezeigt-so-behebt-man-dieses-problem/)
- Hiya: geringe Historie einer Nummer ist ein Warnsignal (deutet auf häufig wechselnde Nummern hin). — [Hiya: Caller reputation](https://connect-support.hiya.com/hc/en-us/articles/54311390207891-Caller-reputation-and-spam-label-help)
- Lemlist: Carrier labeln nach Anrufverhalten, nicht nach Absicht. [US-Kontext STIR/SHAKEN] — [Lemlist: Spam likely calls](https://www.lemlist.com/blog/spam-likely-calls)
- Skipcall (Anbieter, Werte unbelegt): Geisteranrufe (abgebrochene Calls) sind häufigste Ursache für Beschwerden und Spam-Flags; geflaggte Nummer eher ersetzen als "reparieren" (4–8 Wochen bis Abklingen); Pool von 1 Nummer pro 100–150 Outbound-Calls/Tag, Warm-up über vier Wochen (20 → 50 → 100 → 150 Calls/Tag); gleiche Nummer für Wiederholungsanrufe beim selben Prospect; Local Presence bringt in DE B2B nur 15–40 % relativen Uplift (statt 2–4x laut US-Anbietern); deutsche Mobilvorwahlen tragen keine Geoinformation; 8–15 % der Prospects rufen unbekannte Nummern zurück; Bewertungssysteme wie Truecaller und Clever Dialer. — [Skipcall DE](https://skipcall.io/de/blog/local-presence-dialing-deutschland)

**Prozessfehler:**
- OB2B: gekaufte Listen ohne Nachfassen; Erwartung "Liste + eine E-Mail = Deal"; Überpersonalisierung, die "an Stalking grenzt"; generische automatisierte Nachrichten; Erwartung schneller Volumenergebnisse. — [OB2B Podcast](https://ob2b.io/en/podcast/b2b-lead-generation-in-the-dach-region)
- Vangates: zu wenige Anrufe durch "nebenbei" telefonierende Mitarbeitende (3–5/Tag statt 300–400); hohe Absagequote bei Cold-Call-Terminen (18,2 %). — [Vangates](https://vangates.com/blog/kaltakquise/)

### Inferences
- Für ein DACH-weites Playbook ist Österreich der restriktivste Markt (Einwilligung auch B2B) – ein in Deutschland übliches Cold-Calling-Playbook lässt sich nicht 1:1 übertragen.
- Das Anrufen privater bzw. von Datenanbietern gelieferter Mobilnummern trägt zusätzliches DSGVO-Risiko (Herkunft der Daten, Informationspflichten), selbst wenn der UWG-Sachbezug gegeben ist. Ob das CNIL-Verfahren SAN-2024-020 den Anbieter Kaspr betrifft (dessen Daten im Answrd-Benchmark als DACH-Hauptquelle dienen), wurde in dieser Recherche nicht verifiziert – das sollte vom Report-Writer nicht ohne Prüfung behauptet werden.
- Verhaltensmuster, die Spam-Labels auslösen (Volumen, Kurzanrufe, Geisteranrufe), sind genau die Nebenwirkungen von Parallel-/Predictive-Dialern.

### Gaps
- Keine Primärquelle zu Spam-Kennzeichnung durch Telekom/Vodafone/O2 auf Netzebene gefunden (nur Apps/Drittanbieter).
- Keine dokumentierten Abmahnfälle speziell wegen B2B-Anrufen auf Mobilnummern von Mitarbeitenden gefunden; Abmahnkosten nur als unbelegte Schätzung ("drei- bis vierstellig").
- BVerwG 6 C 3.23 und CNIL SAN-2024-020 nicht am Original geprüft.

## 6. Trends 2025–2026: AI-Dialer, KI-Research-Agenten, Power/Parallel Dialer (Aircall, Nooks, Orum) und deren Zulässigkeit in Deutschland

### Takeaway
Parallel Dialer (Nooks, Orum, Apollo) erhöhen laut mehreren Quellen den Durchsatz, nicht die Connect Rate pro Nummer, und erzeugen "Lost Calls", die die BNetzA bei Verbrauchern als Belästigungsmuster beschreibt; eine deutsche Rechtsquelle speziell zu Parallel Dialern im B2B fehlt. KI-Telefonagenten unterliegen ab 02.08.2026 der Transparenzpflicht (AI Act Art. 50); ob sie als "automatische Anrufmaschine" (§ 7 Abs. 2 Nr. 2 UWG, ausdrückliche Einwilligung nötig) gelten, ist ungeklärt. KI wird in der Praxis v. a. zur Vorbereitung/Recherche genutzt.

### Cited Findings
**Parallel/Power Dialer:**
- TitanX: Teams mit Parallel Dialern berichten 3–7 % Connect Rate, also dieselbe Spanne wie manuelles Wählen. [US-Kontext, Anbieter] — [TitanX: Parallel Dialers](https://titanx.io/blog/top-8-parallel-dialers-sdrs-why-you-should-never-use-them)
- Skipcall behauptet +47 % Connect-Rate-Lift beim Wechsel von manuell zu parallel (Anbieterbenchmark, widerspricht TitanX). — [Skipcall: SDR Playbook](https://skipcall.io/en/blog/sdr-playbook)
- Minari modelliert Pickup unabhängig vom Dialer-Typ bei 12 %; der Dialer ändere das Volumen, nicht die Pickup Rate. — [Minari: One meeting per day](https://minari.ai/blog/sdr-one-meeting-per-day-myth-or-reality)
- Skipcall: Predictive Dialer lägen auf B2B-Listen bei 5–15 % abgebrochenen Anrufen (angeblich "Orum 2026 data", nicht prüfbar); US-Grenze (FCC/TSR) 3 % abandoned calls über 30 Tage, als europäische Branchenpraxis beschrieben; Predictive-Ratio 1,6–1,8 Leitungen pro Agent, um unter 3 % zu bleiben; Power Dialer (eine Leitung pro Agent) erzeugt keine Geisteranrufe. — [Skipcall: Parallel vs Predictive](https://skipcall.io/en/blog/parallel-dialer-vs-predictive-dialer); [Skipcall DE](https://skipcall.io/de/blog/local-presence-dialing-deutschland)
- BNetzA beschreibt das Wirkprinzip identisch: mehr gleichzeitige Anrufe als Agenten; nach erster Annahme werden die übrigen abgebrochen → "dropped calls" (weniger als dreimal geklingelt) und "lost calls" (angenommen, niemand meldet sich). Dialer und Anrufverhalten von Callcentern sind "nicht gesetzlich geregelt"; Eingreifen nur bei "sehr massive[r] und unzumutbare[r] Belästigung". — [Bundesnetzagentur: Predictive Dialer](https://www.bundesnetzagentur.de/DE/Vportal/TK/Aerger/Faelle/PredictiveDialer/start.html)

**KI-Telefonie und KI-Agenten:**
- AI Act Art. 50 (Transparenz) gilt ab 02.08.2026: Angerufene müssen erkennen können, dass sie mit einer KI sprechen; eine als Mensch getarnte KI ist unzulässig; laut einer Quelle nennen die Leitlinien der EU-Kommission Telefonie und einen gesprochenen Hinweis zu Gesprächsbeginn ausdrücklich. — [Knowlee: KI-Kaltakquise Deutschland](https://www.knowlee.ai/de/blog/ki-kaltakquise-deutschland); [Anicall: KI-Kaltakquise legal 2026](https://anicall.io/de/blog/ki-kaltakquise-legal)
- Ob ein frei sprechender KI-Agent als "automatische Anrufmaschine" nach § 7 Abs. 2 Nr. 2 UWG gilt (dann ausdrückliche Einwilligung nötig), ist offen; laut einer Quelle war bis November 2026 kein Gerichtsurteil zu KI-Voice-Agents bekannt. Phocus Direct zitiert einen Anwalt mit der Auffassung, KI-Outbound-Akquise sei deshalb unzulässig; die meisten (KI-Anbieter-)Quellen sehen B2B als möglich. — [Phocus Direct: KI-Anrufe in der Kaltakquise](https://www.phocus-direct.de/blog/ki-anrufe-kaltakquise); [Knowlee](https://www.knowlee.ai/de/blog/ki-kaltakquise-deutschland); [RSG-AI: KI-Telefonie und DSGVO 2026](https://www.rsg-ai.de/blog/ki-telefonie-dsgvo-2026)
- Cognism-Report 2026 nennt KI nur qualitativ (AI-Targeting, AI-Coaching, Auto-Dialer; Play "AI für Skript-Vorbereitung in 15 Sekunden") ohne Messwerte. — [Cognism Cold Calling Report 2026](https://www.cognism.com/reports/cold-calling-report-2026)
- Vangates erwähnt KI-Telefonagenten nur allgemein, nennt keine Dialer-Software. — [Vangates](https://vangates.com/blog/kaltakquise/)

### Inferences
- Für DACH-Teams ist ein Power Dialer (eine Leitung pro Agent, keine Geisteranrufe) die rechtlich und reputationsseitig risikoärmere Wahl; Parallel Dialer verschieben das Risiko auf "Lost Calls" bei Entscheidern (Spam-Labels, Beschwerden, im Extremfall Abschaltung von Rufnummern nach § 123 TKG), ohne die Connect Rate pro Nummer nachweislich zu verbessern.
- Der realistischste KI-Einsatz 2026 im DACH-Outbound ist vorgelagert (Account-/Personenrecherche, Skriptvorbereitung, Enrichment-Orchestrierung) statt KI-Agenten, die selbst kalt anrufen – letzteres ist rechtlich ungeklärt und in Österreich ohnehin einwilligungspflichtig.

### Gaps
- Keine deutsche Rechtsquelle, Behördenstellungnahme oder Urteil speziell zu Parallel Dialern im B2B gefunden.
- Keine DACH-Erfahrungsberichte mit Nooks, Orum oder Aircall (Connect Rates, Spam-Probleme) gefunden.
- Keine Messdaten zum Einsatz KI-basierter Research-Agenten in DACH-Sales-Teams.
