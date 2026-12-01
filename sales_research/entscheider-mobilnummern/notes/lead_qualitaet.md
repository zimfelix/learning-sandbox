# Datenqualität und Leadqualität bei Entscheider-Leads und Mobilnummern (B2B, Fokus DACH, Stand 12/2026)

Hinweis zur Quellenlage: Fast alle verfügbaren Zahlen stammen von Datenanbietern, Dialer-Anbietern oder deren Wettbewerbern (Interessenkonflikt). Unabhängige, DACH-spezifische Tests sind sehr selten. Viele Benchmarks sind US-zentriert; das ist bei jedem Punkt markiert. Es wurden keine Kontaktdaten konkreter Personen gesucht, geprüft oder erfasst.

## Frage 1: Verifikationsmethoden für Telefon-/Mobilnummern (Ebene A: Datenqualität)

### Takeaway
Technische Prüfungen (Line-Type-Lookup, HLR-Lookup) beantworten nur „Existiert die Nummer, welcher Typ, ist sie aktiv?“, aber nicht „Gehört sie wirklich der Zielperson?“. Die Zuordnung zur Person lässt sich nur über menschliche Testanrufe/Callbacks (z. B. Cognism Diamond Data), Abgleich mehrerer Quellen (Waterfall/Consensus) und Rückmeldungen aus echten Anrufen (Dispositions im CRM) belastbar prüfen.

### Cited Findings

**Line-Type-Detection (Leitungstyp: Mobil / Festnetz / VoIP)**
- Twilio Lookup v2 „Line Type Intelligence“ liefert als `type` die Werte `landline`, `mobile`, `fixedVoip`, `nonFixedVoip`, `personal`, `tollFree`, `premium`, `sharedCost`, `uan`, `voicemail`, `pager`, `unknown`, außerdem `carrier_name` sowie Mobile Country Code und Mobile Network Code (nur bei Mobilnummern). Laut Doku ist das Feature „available for phone numbers worldwide“. Die Doku sagt nicht, dass der Dienst prüft, ob eine Nummer aktiv oder erreichbar ist. Das Feld `line_status` ist im Beispiel `null` und wird nicht erklärt. — [Twilio Docs: Line Type Intelligence](https://www.twilio.com/docs/lookup/v2-api/line-type-intelligence)
- Listenpreis Twilio Line Type Intelligence: 0,008 USD pro Request (US-Preisseite). Laut Twilio variieren die Preise je Land; einen eigenen DE-Preis habe ich nicht verifiziert. — [Twilio Lookup Pricing](https://www.twilio.com/en-us/user-authentication-identity/pricing/lookup)
- Sinch und Byteplant nennen Mobil, Festnetz und VoIP als Kernkategorien. Die Line-Type-Erkennung dient laut ihnen Routing, Kostenkontrolle und Betrugsprävention. — [Sinch Number Lookup API](https://sinch.com/numbers/apis/phone-number-lookup-api/); [Byteplant Phone Validator](https://www.byteplant.com/phone-validator)
- Telnyx weist darauf hin, dass VoIP- und virtuelle Nummern häufig für Fake-Signups und SMS-Pumping-Betrug genutzt werden. Die Quelle stammt aus dem Kontext Betrugsprävention, nicht aus dem B2B-Vertrieb. — [Telnyx Number Lookup](https://telnyx.com/products/number-lookup.md)

**HLR-Lookup (Home Location Register: Ist eine Mobilnummer aktiv, in welchem Netz?)**
- Infobip beschreibt HLR-Lookup als API-Dienst, mit dem Unternehmen Status und Netzinformationen bereits gespeicherter Nummern in großem Umfang prüfen. Rückgabe: Status, Carrier, Nummerntyp, Portierung und Roaming. — [Infobip: Phone number carrier lookup](https://www.infobip.com/blog/phone-number-carrier-lookup-what-it-is-and-why-it-matters)
- Der deutsche Anbieter seven.io (ehemals sms77) gibt in seiner Beispielantwort u. a. folgende Felder zurück: `"reachable":"reachable"`, `"ported":"assumed_not_ported"`, `"roaming":"not_roaming"`, `current_carrier` und `original_carrier` (jeweils mit `network_code`, Name, Land und `network_type`) sowie `"valid_number":"valid"`. Roaming-Details hängen laut Seite vom Netz ab. Ein Preis steht nicht auf der Produktseite. — [seven.io HLR Lookup](https://www.seven.io/en/products/number-validation/hlr-lookup/)
- IPQualityScore schreibt, dass ein klassischer HLR-Lookup nur Mobilnummern abdeckt. Ihr eigener „active line check“ decke zusätzlich Festnetz und VoIP ab (Anbieterangabe). — [IPQualityScore Free HLR Lookup](https://www.ipqualityscore.com/free-hlr-lookup)
- Laut hlr-lookups.com legt die BNetzA die deutschen Nummernbereiche fest: 015x/016x für Mobilfunk, 030/040/069 usw. für geografisches Festnetz. Das ist eine Anbieteraussage; den Nummernplan der BNetzA selbst habe ich nicht geprüft. — [hlr-lookups.com NT Lookup](https://www.hlr-lookups.com/en/nt-lookup)
- Sinch erwähnt die Abfrage einer „Reassigned Numbers Database“ für TCPA-Compliance. **US-spezifisch**: Diese Datenbank und die TCPA gelten in DACH nicht. — [Sinch Number Lookup](https://sinch.com/phone-numbers/number-lookup-api/)

**Menschlich telefon-verifizierte Daten („phone-verified“, Cognism Diamond Data)**
- Cognism vermarktet „Diamond Data“ als telefon-verifizierte Mobilnummern mit 98 % Genauigkeit. Laut Cognism ruft ein Team die Nummern an und bestätigt, dass die richtige Person abnimmt. Die Prüfung erfolge mit menschlichen und KI-gestützten Methoden. Das ist eine Herstellerangabe ohne unabhängiges Audit. — [Cognism Diamond Data](https://www.cognism.com/diamond-data); [Cognism Diamond Data (DE)](https://www.cognism.com/de/diamond-data)
- Cognism bietet eine Verifikation auf Anfrage („Diamonds on demand“): Falsche oder veraltete Mobilnummern sollen in unter 48 Stunden neu gefunden und verifiziert werden. — [Cognism Diamond Data](https://www.cognism.com/diamond-data)
- Cognism-Landingpages nennen widersprüchliche Connect-Rate-Effekte: einmal „von 5 % (Branchenschnitt) auf 25 %“, einmal „20 % Connect Rate = 7x Industriestandard“. Die beiden Angaben sind nicht konsistent. — [Cognism Cellphone Accuracy LP](https://info.cognism.com/cellphone-accuracy-coverage); [Cognism B2B Phone Numbers LP](https://www.cognism.com/b2b-phone-numbers-lp)
- Auf den deutschen Seiten schreibt Cognism: „Jede Nummer wird manuell validiert“. Durchwahlen bzw. Zentralnummern werden dort nicht thematisiert. — [Cognism DE: Kontaktdaten](https://www.cognism.com/de/kontaktdaten)

**Waterfall-Enrichment und Abgleich mehrerer Anbieter**
- FullEnrich vermarktet Waterfall-Enrichment über „25+ providers orchestrated in one call“ mit einer „+80% find rate“. Mobilnummern werden laut Anbieter mit 4-stufiger Validierung geprüft. Das ist eine Selbstauskunft. — [FullEnrich](https://fullenrich.com/?via=26FmICmPl2dh); [FullEnrich: B2B contact data providers](https://fullenrich.com/content/b2b-contact-data-providers)
- Anekdoten (nicht auditiert): Ein G2-Reviewer berichtet bessere Ergebnisse mit FullEnrich als mit Apollo/Kaspr/Lusha. Auf der Testimonial-Seite von FullEnrich steht ein Vergleich „Kaspr 22 vs. FullEnrich 73 angereicherte Leads“. — [G2 FullEnrich Reviews](https://www.g2.com/products/fullenrich/reviews); [FullEnrich Wall of Love](https://fullenrich.com/wall-of-love)

**Job-Change-Checks (Erkennen von Stellenwechseln, LinkedIn-Abgleich)**
- UserGems prüft laut Hilfe-Doku die getrackten CRM-Kontakte wöchentlich auf Jobwechsel und liefert neue Firma und neue Kontaktdaten. Der Wettbewerber Unify behauptet dagegen einen Refresh alle 2–4 Wochen und einen Abgleich mit LinkedIn-Updates und professionellen Datenbanken. — [UserGems Help: Past Champions](https://help.usergems.com/signals/past-champions); [Unify: Champion Tracking Tools](https://unifygtm.com/explore/best-champion-tracking-tools)
- UserGems gibt an, 96 % der korrekten Jobwechsel zu erfassen, bei 14 % Fehlalarmen. Champify behauptet, 10–30-mal häufiger als große Datenbanken zu prüfen. Beides sind Selbstauskünfte. Ein DEV-Post nennt für Champify eine Refresh-Kadenz von 14 Tagen. — [UserGems vs Champify](https://www.usergems.com/ugftw); [DEV: 48-hour job change playbook](https://dev.to/zackrag/the-48-hour-job-change-playbook-how-to-turn-buyer-alerts-into-booked-meetings-3hgj)
- Clay bietet ein „Claybook“ zum Tracken von Jobwechseln der Champions bei Bestandskunden; Openprise bietet „Champion Movers“ für Salesforce. — [Clay University](https://university.clay.com/claybooks/track-job-changes-for-champions-at-existing-customers); [Openprise Champion Movers](https://www.openprisetech.com/solutions/champion-movers)

**Testanrufe und Callback-Validierung**
- Im einzigen gefundenen DACH-Test (siehe Frage 3) galt eine Nummer als „valid“, wenn sie bei mindestens einem Versuch mit der richtigen Person verband. Geprüft wurde per Callback oder über ein „SIM-based verification script“. — [DEV: Lusha vs Kaspr European phone coverage](https://dev.to/zackrag/lusha-vs-kaspr-european-phone-number-coverage-fill-rates-tested-across-dach-benelux-and-nordics-2205)

### Inferences
- Die Prüfstufen bilden eine Kette mit steigender Aussagekraft und steigenden Kosten:
  `Format/Nummernplan (fast gratis) → Line Type (ca. 0,01 USD) → HLR aktiv/erreichbar (Cent-Bereich) → Abgleich mehrerer Anbieter → Testanruf / menschliche Verifikation (teuer) → echte Dispositions aus Sales-Calls (laufend, kostenlos)`.
  Nur die letzten beiden Stufen prüfen den **Personenbezug** („Ist das wirklich der Entscheider und nicht der Vorgänger oder die Zentrale?“).
- Ein HLR-Ergebnis „reachable“ bestätigt nur eine aktive SIM. Gibt ein Mitarbeiter beim Wechsel sein **Firmenhandy** (vom Arbeitgeber gestellte Mobilnummer) ab und wird die Nummer an den Nachfolger weitergegeben, liefert HLR weiterhin „aktiv“, obwohl die Nummer nicht mehr der Person gehört. Diesen DACH-typischen Fall (dienstliche statt private Mobilnummer) habe ich aus der Funktionsweise abgeleitet und nicht mit einer Quelle belegt.
- In Deutschland gibt es kein Gegenstück zur US-„Reassigned Numbers Database“, das ich gefunden hätte. Die Weitergabe von Nummern lässt sich deshalb vermutlich nur über Anrufergebnisse erkennen (unbestätigt).
- Die Nummernpräfixe der BNetzA zeigen nur den Mobil-Bereich, nicht den aktuellen Carrier, weil Nummern portiert werden können. Deshalb liefert HLR `current_carrier` und `original_carrier` getrennt. Hinweis: In der hlr-lookups-Liste fehlt der Bereich 017x, der nach meinem Hintergrundwissen ebenfalls ein deutscher Mobilbereich ist (nicht verifiziert).
- Waterfall bedeutet: Anbieter nacheinander abfragen, bis einer einen Treffer liefert. Das erhöht die Abdeckung (Coverage), aber nicht automatisch die Genauigkeit. Consensus bedeutet: Treffer nur übernehmen, wenn mindestens zwei Anbieter dieselbe Nummer liefern. Das erhöht die Genauigkeit, senkt aber die Abdeckung. Belege für die Wirkung von Consensus habe ich nicht gefunden.

### Gaps
- Kein unabhängiger Test, wie genau HLR- oder Line-Type-Ergebnisse für deutsche, österreichische oder Schweizer Nummern sind (Portierung, VoIP-Erkennung bei Durchwahlen aus Cloud-Telefonanlagen).
- Keine Primärquelle zu HLR-Preisen in EUR (seven.io nennt den Preis nicht auf der Produktseite).
- Keine unabhängige Prüfung der 98-%-Angabe von Cognism; keine DACH-spezifischen Diamond-Data-Zahlen.
- Keine Quelle zu Consensus-Verfahren (Mehrheitsabgleich) mit gemessener Genauigkeit.
- Wie UserGems und Champify ihre Daten beziehen (LinkedIn-Scraping oder Datenpartner), ist nicht öffentlich dokumentiert.

## Frage 2: Daten-Verfall (Data Decay) und Rückmeldeschleifen (Feedback Loops) ins CRM

### Takeaway
Als Faustregel gelten etwa 22,5 % Verfall pro Jahr für B2B-Kontaktdatensätze. Für Telefonnummern nennen Anbieter 10–25 % pro Jahr, wobei Mobilnummern langsamer veralten als Durchwahlen. Die einzige gemessene Deutschland-Zahl: 17,2 % Jobwechsel pro Jahr bei Vertriebsmitarbeitern (Lusha, 2026). Das ist eine Untergrenze, weil nur erkannte Wechsel gezählt werden.

### Cited Findings
- Häufigster Benchmark: ca. 2,1 % pro Monat bzw. ca. 22,5 % pro Jahr, hergeleitet aus MarketingSherpa- und HubSpot-Modellen. Ausreißer nach oben: 70,3 % pro Jahr (laut Landbase einer ZeroBounce-Zahl zugeschrieben, eher auf E-Mail-Listen bezogen). — [Apollo: B2B data decay](https://apollo.io/insights/whats-the-average-rate-of-data-decay-in-a-b2b-contact-database-and-how-do-i-address-it); [Landbase: Data decay statistics](https://www.landbase.com/blog/data-decay-rate-statistics)
- Telefon-spezifisch: Landbase (April 2026) nennt 15–25 % pro Jahr für Durchwahlen (Direct Dials) und 10–15 % pro Jahr für Mobilnummern. Salesmotion nennt ca. 18 % pro Jahr unter Berufung auf Landbase. Bright Data meldet als Ausreißer 42,9 % geänderte oder inaktive Nummern innerhalb von 12 Monaten; eine Primärstudie dazu habe ich nicht gefunden. — [Landbase: Data decay in B2B CRM](https://www.landbase.com/blog/data-decay-b2b-crm-loses-accuracy); [Salesmotion: B2B data quality guide](https://salesmotion.io/blog/b2b-data-quality-guide); [Bright Data: B2B data](https://brightdata.com/blog/web-data/b2b-data.md)
- **Gemessene Jobwechselraten** (Lusha-Datenbank per API, Läufe am 15.08.2026 und 12.09.2026, vollständige Kohorten statt Stichproben):
  - US Sales VP/C-Level: 12,25 % in 12 Monaten, 25,67 % in 24 Monaten, 1,5 % in 3 Monaten.
  - **Deutschland Sales: 17,2 % in 12 Monaten (n = 4.204, nur Lauf vom August)**.
  - UK Sales: 21,4 %. US Marketing: 13,73 %. US Engineering: 9,9 %. US VP: 12,6 %. US C-Suite: 12,4 %.
  - Einschränkungen laut Lusha selbst: gemessen werden nur Jobwechsel, keine Titel-, Telefon- oder E-Mail-Änderungen, und nur erkannte Wechsel. Jede Zahl ist also eine Untergrenze. Der Nenner ist die heutige Population, die Messung ist also nicht echt längsschnittlich. Die Werte für Deutschland wurden nicht erneut gemessen. Österreich und die Schweiz fehlen.
  — [Lusha: B2B data decay rate measured](https://lusha.com/blog/b2b-data-decay-rate-measured/)
- Landbase schätzt, dass ca. 30 % der Beschäftigten pro Jahr den Job wechseln. Eine andere Quelle merkt an, dass die BLS keine direkte Jahres-Wechselrate veröffentlicht; solche Zahlen sind also modelliert und nicht gemessen (**US-Kontext**). — [Landbase: Why B2B data goes stale](https://landbase.com/blog/why-b2b-data-goes-stale); [Instantly: Contact data staleness](https://instantly.ai/blog/b2b-contact-data-staleness-refresh-rates/)
- In der Auswertung von Belkins (175.000+ Dials, 2025) waren 13,5 % der Ergebnisse ohne Termin „wrong person or wrong number“; Belkins nennt das ausdrücklich „a data quality problem“. 13,4 % der Ergebnisse ohne Termin endeten bei Gatekeepern. Beide Werte beziehen sich auf Ergebnisse ohne Termin, nicht auf alle Dials. — [Belkins: Cold calling benchmarks](https://belkins.io/blog/cold-calling-benchmarks)
- Cognism behandelt Re-Verifikation als Service: Meldet ein Kunde eine falsche Mobilnummer, wird sie in unter 48 h neu verifiziert. Das ist ein Beispiel für eine Rückmeldeschleife zwischen Vertrieb und Anbieter. — [Cognism Diamond Data](https://www.cognism.com/diamond-data)

### Inferences
- Rechenbeispiel auf Basis der zitierten Raten: Ein Datensatz deutscher Entscheider, der heute zu 100 % stimmt, verliert über Jobwechsel allein mindestens ca. 17 % pro Jahr, also ca. 1,4 % pro Monat. Hinzu kommen Rollenwechsel im selben Unternehmen und Nummernwechsel. Eine Liste, die älter als 6–12 Monate ist, sollte deshalb vor dem Wählen neu angereichert werden.
- Dass Mobilnummern laut Landbase langsamer veralten als Durchwahlen, ist plausibel: Eine private oder persönliche Mobilnummer wandert mit der Person, eine Durchwahl bleibt beim Unternehmen. In DACH sind Entscheider-Mobilnummern aber oft Firmenhandys. Dann gilt der Vorteil nicht, und der Vorgänger-Fall tritt auf (Inferenz, nicht belegt).
- Mindestaufbau einer Rückmeldeschleife im CRM (aus der Praxis abgeleitet, keine Quelle für genau dieses Schema):
  `Dialer-Disposition (verbunden-richtige Person / falsche Person / Zentrale-Gatekeeper / kein Anschluss / Mailbox) → Feld „phone_status“ + Datum der letzten Verifikation → Regeln: kein Anschluss oder falsche Person → Nummer sperren und neu anreichern bzw. beim Anbieter reklamieren → Auswertung pro Anbieter (Quelle der Nummer speichern!)`.
  Ohne gespeicherte Datenquelle pro Nummer lässt sich die Genauigkeit einzelner Anbieter nicht nachträglich messen.

### Gaps
- Keine gemessenen Verfallsraten speziell für Telefonnummern in DACH; die 10–25 % sind Anbieterschätzungen ohne veröffentlichte Methodik.
- Keine Daten zu Jobwechselraten speziell für Entscheider (C-Level, Geschäftsführung) in Deutschland, Österreich oder der Schweiz; Lusha misst für DE nur „Sales“.
- Keine Quelle zum Anteil von Firmenhandys gegenüber privaten Mobilnummern bei DACH-Entscheidern.

## Frage 3: Qualitätskennzahlen, Benchmarks und fairer Anbietertest (Vendor Trial)

### Takeaway
Die zentralen Kennzahlen sind Fill Rate/Coverage (Nummer gefunden?), Accuracy/Valid Rate (richtige Person erreicht?), Connect Rate (pro Dial und pro Prospect), Wrong-Number-/Wrong-Person-Rate sowie Kosten pro valider Nummer. Der einzige gefundene DACH-Test zeigt: Selbst gefundene Nummern sind zu ca. 25–30 % nicht valide, und bei höherer Hierarchie sinken Abdeckung und Validität.

### Cited Findings

**Einziger gefundener DACH-Test (Lusha vs. Kaspr, Januar–Februar 2025)**
- Design: 1.200 LinkedIn-Profile, davon 400 je Region (DACH, Benelux, Nordics), gleichmäßig verteilt auf Director, VP und C-Suite. Die Profile stammen aus Sales Navigator und waren innerhalb von 90 Tagen als aktuelle Mitarbeiter bestätigt. „Fill“ = Tool liefert irgendeine Mobilnummer. „Valid“ = mindestens ein Versuch erreicht die richtige Person (per Callback oder SIM-basiertem Skript). Getestet wurden die Standard-Bezahlpläne Lusha Professional und Kaspr Business.
- DACH-Ergebnisse:

  | Ebene | Lusha Fill | Kaspr Fill | Lusha Valid | Kaspr Valid |
  |---|---|---|---|---|
  | Director | 41 % | 58 % | 29 % | 44 % |
  | VP | 38 % | 52 % | 26 % | 39 % |
  | C-Suite | 31 % | 43 % | 22 % | 31 % |

- Kaspr belastet Credits schon bei Rückgabe einer Nummer, nicht erst bei Validität. Ca. 22 % des Credit-Budgets gingen über alle Regionen auf getrennte oder falsche Nummern.
- Grenzen: Einzelautor, keine formale Limitations-Sektion, keine Zahl pro Zelle, keine Konfidenzintervalle. Wrong-Number- oder Zentralen-Anteile werden für DACH nicht ausgewiesen.
— [DEV: Lusha vs Kaspr European phone coverage](https://dev.to/zackrag/lusha-vs-kaspr-european-phone-number-coverage-fill-rates-tested-across-dach-benelux-and-nordics-2205)
- Kontext: Kaspr gehört zu Cognism. — [Zeliq: Cognism pricing](https://www.zeliq.com/blog/cognism-pricing); [Landbase: Kaspr pricing](https://www.landbase.com/blog/kaspr-pricing)

**Connect-Rate-Benchmarks (überwiegend US-Daten)**
- Belkins (175.000+ Dials, 2025, Nooks-Dialer und HubSpot-Exporte): Connect Rate = „share of dials where a live human picked up“. Der Wert liegt bei **9,9 % pro Dial** und **24,5 % pro Prospect** (bei ca. 3 Versuchen pro Prospect). Nicht-US-Märkte erreichen 12–16 % Live-Rate, UK 14,7 % gegenüber 9,0 % in den USA. Deutschland ist enthalten, aber die Stichprobe ist klein, es gibt **keine eigenen DE-Zahlen** („directional“). Nach Hierarchie: Manager 11,1 % Live-Rate, VPs 7,3 % (am schwersten erreichbar), C-Level mit der höchsten Positiv-Rate (0,95 %), aber nur Follow-up-Anfragen. — [Belkins: Cold calling benchmarks](https://belkins.io/blog/cold-calling-benchmarks)
- Die Spannbreite der Durchschnittswerte ist groß und hängt von der Definition ab: Prospeo ca. 5–6 %, Focus Digital 5,4 %, Skipcall 8–12 % bei generischen Daten gegenüber **18–22 % bei verifizierten mobilen Direktnummern**, Cleverly 16,6 % (55.000+ B2B-Dials). Saleshandy meldet 44,63 % für Nutzer seines eigenen Dialers mit verifizierten Nummern gegenüber 3–10 % bei unverifizierten Listen (Ausreißer, Eigenwerbung). — [Prospeo: Cold call connect rate](https://prospeo.io/s/cold-call-connect-rate); [Focus Digital](https://focus-digital.co/average-cold-call-connect-rate-by-industry-and-time-of-day/); [Skipcall](https://skipcall.io/en/blog/cold-call-connect-rate-benchmarks); [Cleverly](https://www.cleverly.co/blog/cold-calling-statistics); [Saleshandy](https://www.saleshandy.com/blog/cold-calling-statistics)
- JustCall kritisiert, dass die meisten Benchmark-Posts nicht angeben, aus welcher Studie sie stammen, wie viele Anrufe gezählt wurden und ob Anrufe oder Personen gemessen wurden. — [JustCall: Good connect rate](https://justcall.io/blog/good-connect-rate-for-sales-teams.html)
- Cognism (2026, 200.000+ Calls): 2,7 % Success Rate. Apollo: 2–3 % Dial-to-Meeting bei reinem Cold Outreach, Top-Performer 5–8 %. — [Saleshandy (zitiert Cognism)](https://www.saleshandy.com/blog/cold-calling-statistics); [Apollo: Conversion rate cold prospecting](https://www.apollo.io/insights/whats-the-average-conversion-rate-for-cold-prospecting)

**Empfehlungen zum Anbietertest**
- FullEnrich empfiehlt, 200–500 echte Kontakte aus dem eigenen Zielmarkt hochzuladen und zu messen, wie viel Prozent mit verifizierter E-Mail und Telefonnummer zurückkommen. Das ist eine Herstellerempfehlung. — [FullEnrich: Contact data providers](https://fullenrich.com/content/contact-data-providers)
- Cognism-Kriterien (DE) für die Anbieterwahl: Abdeckung der Zielregionen, Branchen und Personas; Daten auf Firmen- und Kontaktebene; Vollständigkeit („fehlen E-Mail-Adressen, Telefonnummern leer oder Berufsbezeichnungen allgemein?“); Verifikationsstatus. Zusätzlich: „In Europa gehört Compliance zur Datenqualität. Ein Kontakt, der rechtlich nicht nutzbar ist, ist kein Lead.“ — [Cognism DE: Den richtigen Datenanbieter auswählen](https://www.cognism.com/de/blog/den-richtigen-datenanbieter-auswahlen); [Cognism DE: Datenanbieter Deutschland](https://www.cognism.com/de/blog/datenabieter-deutschland?hs_amp=true)

### Inferences
- Aus der DACH-Tabelle berechnet (Valid geteilt durch Fill): Nur ca. 68–76 % der **gelieferten** Nummern waren valide. Ca. 24–32 % der gelieferten DACH-Mobilnummern führten also nicht zur richtigen Person. Das ist eine plausible Größenordnung für „Wrong-Number plus nicht erreichbar“ bei ungeprüften Self-Service-Tools.
- Kennzahl für den Anbietervergleich: **Kosten pro valider Nummer = Preis pro Reveal ÷ Valid Rate**, oder bei Abrechnung pro Treffer: Preis ÷ (Valid ÷ Fill). Die Fill Rate allein belohnt Anbieter, die viele, aber schlechte Nummern liefern.
- Design eines fairen Tests (abgeleitet aus dem DEV-Test und der FullEnrich-Empfehlung; kein Standard gefunden):
  1. **Ground Truth (Referenzwahrheit)**: 200–500 Kontakte aus dem eigenen ICP, deren aktuelle Mobilnummer intern bereits bestätigt ist, z. B. aus Kundenbeziehungen. Zusätzlich ein Teil ohne bekannte Nummer zur Messung der Abdeckung.
  2. Schichtung nach Land (DE/AT/CH), Hierarchie (C-Level/Geschäftsführung, Bereichsleitung, Abteilungsleitung) und Unternehmensgröße, weil Fill und Valid mit steigender Hierarchie sinken.
  3. Allen Anbietern dieselbe Liste geben, zur selben Zeit, ohne dass der Anbieter die Stichprobe auswählt (sonst kommen „Showcase“-Kontakte).
  4. Getrennt messen: Fill Rate, Line Type (Mobil vs. Festnetz/Zentrale), Treffer auf die bekannte Nummer (Accuracy gegen Ground Truth), Callback oder Testanruf bei unbekannten Nummern (Valid), Anteil Zentrale/Gatekeeper, Kosten pro valider Nummer.
  5. Risiko „Daten-Leakage“: Anbieter mit Contributor-Netzwerk oder Enrichment könnten hochgeladene bekannte Nummern übernehmen. Deshalb Nutzungsbedingungen prüfen und Ground-Truth-Nummern nicht vorab hochladen.
- Die Connect Rate ist ein **Mischwert** aus Datenqualität, Uhrzeit, Branche, Hierarchie und Spam-Kennzeichnung. Für einen Anbietervergleich taugt sie nur bei gleichem Dialer, gleichem Zeitraum und gleicher Zielgruppe.

### Gaps
- Kein unabhängiger, aktueller (2026) DACH-Benchmark mehrerer Anbieter (Cognism, Dealfront, Lusha, Kaspr, Apollo, FullEnrich) mit Testanrufen.
- Keine DACH-spezifische Wrong-Number-Rate pro Dial; Belkins weist sie nur als Anteil der Ergebnisse ohne Termin und ohne DE-Aufschlüsselung aus.
- Keine Zahlen zum Anteil von Zentralnummern („Zentrale“) bzw. Durchwahlen gegenüber persönlichen Mobilnummern in Anbieterdaten für DACH.
- Ob der Einzelautor des DEV-Tests eine Verbindung zu einem Anbieter hat, ist unklar; ein Fazit zugunsten von Kaspr, das zu Cognism gehört, sollte vorsichtig gelesen werden.

## Frage 4: Leadqualität: ICP, Buying Group/Decision-Making Unit, Qualifizierungs-Frameworks, Intent und Trigger (Ebene B)

### Takeaway
Bei Lead-Qualität geht es um richtige Firma (ICP-Fit), richtige Person (Rolle innerhalb einer Buying Group von typischerweise 6–10+ Beteiligten), richtigen Zeitpunkt (Trigger/Intent) und belastbare Qualifizierung (BANT als schneller Filter, MEDDPICC für komplexe Enterprise-Deals). Ein Gesprächspartner allein mit einer korrekten Mobilnummer ist bei größeren Unternehmen selten die alleinige Entscheidungsinstanz.

### Cited Findings

**Buying Group / Decision-Making Unit (Buying Center, Entscheidungsgremium)**
- Gartner-Umfrage (Pressemitteilung vom 07.05.2025): 74 % der B2B-Einkaufsteams zeigen „unhealthy conflict“ im Entscheidungsprozess. Gruppen, die Konsens erreichen, berichten 2,5-mal häufiger von einem „high-quality deal“. — [Gartner Press Release 2025-05-07](https://www.gartner.com/en/newsroom/press-releases/2025-05-07-gartner-sales-survey-finds-74-percent-of-b2b-buyer-teams-demonstrate-unhealthy-conflict-during-the-decision-process)
- Die oft zitierte Gartner-Zahl „6–10 Entscheider pro komplexem B2B-Kauf, jeder mit 4–5 eigenständig recherchierten Informationen“ habe ich nur aus Sekundärquellen. — [Intentsify: How B2B buying groups are evolving](https://intentsify.io/blog/how-b2b-buying-groups-are-evolving/); [TractionComplete: Mapping the buying committee](https://tractioncomplete.com/articles/mapping-the-b2b-buying-committee/)
- Forrester „The State of Business Buying, 2026“ (21.01.2026): 13 interne Stakeholder und 9 externe Influencer in einer typischen Kaufentscheidung. Bei Käufen mit GenAI-Funktionen ist die Buying Group doppelt so groß. Als Entscheider sehen sich vor allem C-Suite (ca. 68 %) und Einkauf (53 %). — [Digital Commerce 360 zu Forrester 2026](https://www.digitalcommerce360.com/2026/01/22/forrester-b2b-buying-ai-2026/amp/)
- 6sense (Oktober 2024): durchschnittlich 11 Personen in der Buying Group (Sekundärquelle). Demand Gen Report warnt, das Datum von Buying-Group-Statistiken zu prüfen, weil alte Zahlen weiterzirkulieren. — [ppc.land: Buying group](https://ppc.land/buying-group/); [Demand Gen Report: Check the date](https://www.demandgenreport.com/?p=54785)

**Qualifizierungs-Frameworks**
- BANT (Budget, Authority, Need, Timeline): ein schneller Filter am Anfang des Funnels und bei transaktionalen Deals. CHAMP (Challenges, Authority, Money, Prioritization): für beratende, schmerzpunktgetriebene Vertriebe, aber weniger streng beim Entscheidungsprozess. MEDDPICC (Metrics, Economic Buyer, Decision Criteria, Decision Process, Paper Process, Identify Pain, Champion, Competition): für komplexe Enterprise-Deals, Multi-Threading und Forecasting. Als Faustregel gilt MEDDPICC ab 5+ Stakeholdern in der Buying Group. Gängige Praxis ist eine Kombination: BANT oder CHAMP als Screen bei der Übergabe vom SDR (Erstqualifizierung) an den AE (Abschluss), MEDDPICC für die Deal-Führung. Keine Quelle belegt unabhängig, dass ein Framework besser abschneidet. — [Spotio: MEDDIC vs CHAMP vs BANT](https://spotio.com/blog/b2b-sales-qualification-frameworks/); [Rework DE: BANT vs. MEDDIC vs. CHAMP](https://resources.rework.com/de/libraries/marketing-sales-alignment/bant-vs-meddic-vs-champ); [MEDDICC.com (vom Framework-Anbieter, voreingenommen)](https://meddicc.com/resources/meddicc-versus-other-qualification-frameworks-like-bant); [Salesforce: BANT vs MEDDIC](https://www.salesforce.com/blog/bant-vs-meddic/)

**Intent-Daten und Trigger-Events**
- Dealfront (früher Echobot und Leadfeeder, DACH-Anbieter) wirbt mit 33 Trigger-Event-Typen, darunter Managementwechsel, Messeteilnahme, Expansion, Finanzierung, Neubauten und Stellenanzeigen. Für Intent-Daten ordnet Dealfront anonyme Website-Besuche Firmen zu (Website-Visitor-Identification). Cognism nutzt dagegen Bombora-Topics (Third-Party-Intent). — [Leadfeeder/Dealfront: Was sind Trigger Events](https://www.leadfeeder.com/de/blog/intent-daten/was-sind-trigger-events/); [Leadfeeder: Trigger Events im B2B-Vertrieb](https://www.leadfeeder.com/de/blog/intent-daten/trigger-events-b2b-vertrieb/); [Cognism vs Dealfront](https://www.cognism.com/de/cognism-vs-dealfront)
- Dealfront beschreibt seine Daten als „only publicly available data from a variety of online sources“. Ob das für die DSGVO-Zulässigkeit von Intent-Daten genügt, ist in den Quellen nicht belegt. — [Dealfront: Our data](https://www.dealfront.com/our-data/)
- Job-Change-Signale gelten als Qualitätssignal. Die These: Frühere Kunden und Champions in neuer Rolle kaufen häufiger erneut. UserGems wirbt mit „Previous customers are 3X more likely to buy again“ (Selbstauskunft). — [UserGems: Contact tracking 3x](https://www.usergems.com/contact-tracking-3x); [ZoomInfo: Job change alerts](https://pipeline.zoominfo.com/sales/job-change-alerts)

**Rechtliche Dimension (Teil der Leadqualität in DACH)**
- Deutschland, UWG § 7 Abs. 2 Nr. 1: Telefonwerbung bei Verbrauchern (B2C) ist ohne vorherige ausdrückliche Einwilligung verboten. Im B2B genügt eine „mutmaßliche Einwilligung“, also konkrete Anhaltspunkte für ein Interesse des Unternehmens. Leadfeeder nennt als Beispiele wiederholte Website-Besuche bzw. Unterseiten-Aufrufe und Klicks auf B2B-Banner. Im Streitfall muss der Anrufer die mutmaßliche Einwilligung nachweisen. Das ist ein Herstellerartikel und ausdrücklich keine Rechtsberatung; Österreich und die Schweiz werden nicht behandelt. — [Leadfeeder: Rechtskonforme Kaltakquise Deutschland](https://www.leadfeeder.com/de/blog/sales-prospecting/rechtskonforme-kaltakquise-deutschland/)
- Kaspr (gehört zu Cognism) wurde von der französischen CNIL mit 240.000 € wegen DSGVO-Verstößen beim Sammeln von LinkedIn-Kontaktdaten belegt; laut einer Quelle wurde das Verfahren 2026 abgeschlossen. Diese Angabe stammt aus Preisvergleichs-Seiten von 2026; den CNIL-Bescheid habe ich nicht selbst abgerufen. — [Landbase: Kaspr pricing](https://www.landbase.com/blog/kaspr-pricing); [Rework: Best Cognism alternatives](https://resources.rework.com/tools/sales-intelligence/best-cognism-alternatives)

### Inferences
- Leadqualität als Filterkette (zusammengeführt aus den Quellen, eigenes Schema):
  `ICP-Fit (Firmographics: Branche, Größe, Region DE/AT/CH; Technographics: eingesetzte Software) → Timing-Signal (Trigger: neue Führungskraft, Finanzierung, Stellenanzeigen, Tech-Wechsel; Intent: Website-Besuche/Bombora-Themen) → richtige Rolle in der Buying Group (Economic Buyer vs. Champion vs. Influencer vs. Einkauf) → Qualifizierung im Gespräch (BANT/CHAMP-Screen → MEDDPICC) → Lead-Score`.
- In DACH ist ein Trigger- oder Intent-Signal doppelt nützlich: Es verbessert das Timing und kann zugleich die „mutmaßliche Einwilligung“ nach UWG stützen. Ob ein bestimmtes Signal rechtlich ausreicht, ist aber eine Einzelfallfrage (Inferenz, keine Rechtsquelle).
- „Richtige Person“ heißt bei großen Unternehmen selten eine einzelne Person. Laut Gartner ist Konsens in der Gruppe der stärkere Qualitätsprädiktor. Eine einzelne, perfekt verifizierte Mobilnummer des CEO ist deshalb weniger wert als ein Zugang (Multi-Threading) zu Champion, Economic Buyer und Fachbereich.
- Eine verifizierte Nummer eines Nicht-ICP-Kontakts ist hohe Datenqualität bei niedriger Leadqualität. Die beiden Ebenen müssen getrennt gemessen werden.

### Gaps
- Keine DACH-spezifischen Daten zur Größe oder Zusammensetzung von Buying Groups, etwa zur Rolle von Betriebsrat, Einkauf oder IT-Sicherheit in deutschen Konzernen. Gartner- und Forrester-Zahlen sind global bzw. US-lastig.
- Keine unabhängige Evidenz, dass Intent-Daten die Abschlussquote in DACH erhöhen.
- Keine belastbare Rechtsquelle (Gericht, Behörde) zur Frage, ob Intent-Signale eine mutmaßliche Einwilligung begründen. Österreich (TKG 2021 § 174) und die Schweiz (UWG Art. 3 Abs. 1 lit. u, Sterneintrag) habe ich nicht recherchiert; das sollte in einem anderen Rechercheteil abgedeckt sein.
- Lead-Scoring-Modelle (Gewichtung von Fit- und Intent-Scores) mit DACH-Bezug habe ich nicht gefunden.

## Frage 5: Ursachen schlechter Leads und Gegenmaßnahmen aus der Praxis

### Takeaway
Hauptursachen sind veraltete Daten (17–25 % Verfall pro Jahr), Self-Service-Tools mit hohen Anteilen ungültiger Nummern (im DACH-Test 24–32 % der gelieferten Nummern), Zentralen und Gatekeeper statt persönlicher Nummern, falsche Hierarchiestufe sowie gekaufte Massenlisten ohne Verifikations- und Rechtsgrundlage. Die Praxis reagiert mit Verifikation vor dem Wählen, Reklamationsschleifen, Multi-Source-Abgleich und strengem ICP- und Trigger-Filter.

### Cited Findings
- Belkins (175.000+ Dials): 13,5 % der Ergebnisse ohne Termin waren falsche Person oder falsche Nummer, 13,4 % Gatekeeper. Zusammen ist das gut ein Viertel der Fehlversuche aus Daten- bzw. Zielproblemen (US-lastig; DE-Stichprobe klein). — [Belkins: Cold calling benchmarks](https://belkins.io/blog/cold-calling-benchmarks)
- Höhere Hierarchie bedeutet geringere Abdeckung und Validität. DACH-Test: C-Suite-Fill 31–43 % gegenüber Director 41–58 %; Valid 22–31 % gegenüber 29–44 %. Belkins: VPs mit 7,3 % Live-Rate am schwersten erreichbar, Manager mit 11,1 % am leichtesten. — [DEV: Lusha vs Kaspr](https://dev.to/zackrag/lusha-vs-kaspr-european-phone-number-coverage-fill-rates-tested-across-dach-benelux-and-nordics-2205); [Belkins](https://belkins.io/blog/cold-calling-benchmarks)
- Der Autor des DACH-Tests führte Lushas schlechtere Werte teilweise auf veraltete, abgeschaltete Nummern zurück. Er glich dazu eine Teilstichprobe mit Firmenumstrukturierungen ab (Interpretation des Autors). — [DEV: Lusha vs Kaspr](https://dev.to/zackrag/lusha-vs-kaspr-european-phone-number-coverage-fill-rates-tested-across-dach-benelux-and-nordics-2205)
- Reddit-Auswertung von Nubela (ca. 100 Threads, 40+ Subreddits inkl. r/sales, Stand September 2026): Cognism erhält 3,69/5, gilt als stark bei EU- und UK-Daten mit hohen Connect Rates, aber mit dünner US-Abdeckung und „can be wrong a lot“. Nubela warnt vor Astroturfing: Anbieter starten Threads wie „who's the best data provider“ und loben sich dann über scheinbar unabhängige Accounts. Nubela ist selbst Datenanbieter. — [Nubela: Best B2B data providers according to Reddit](https://nubela.co/blog/best-b2b-data-providers-reddit/)
- Trustpilot-Nutzer berichten bei Cognism über falsche Nummern und über Anrufe auf private Mobilnummern, die angeblich aus Cognism-Daten stammten. Sie bezweifeln deshalb die DSGVO-Konformität. Gleichzeitig: G2 4,6/5, Capterra 4,7/5. — [Trustpilot Cognism Reviews](https://ca.trustpilot.com/review/www.cognism.com?page=8)
- Leadfeeder: „Datenqualität und Verifizierungsfrequenz bestimmen den ROI“; einige Nutzer berichten über schwankende Datenqualität bei bestimmten Anbietern. G2-Nutzer bemängeln laut Cognism die Datenqualität von Lusha (Wettbewerberaussage). — [Leadfeeder: B2B Kontaktdatenbank](https://www.leadfeeder.com/de/blog/lead-enrichment/b2b-kontakt-datenbank/); [Cognism DE: B2B Kontaktdatenanbieter](https://www.cognism.com/de/blog/b2b-kontaktdatenanbieter)
- Cognism behauptet, globale Anbieter wie ZoomInfo, Apollo und Lusha hätten in DE, AT und CH eine schwächere Abdeckung (Eigenwerbung eines Wettbewerbers). Unify schreibt, Lushas Contributor-Modell liefere dort frische Daten, wo Contributors aktiv sind, sei aber in Süd- und Osteuropa dünner. — [Cognism: Data providers Germany](https://www.cognism.com/blog/data-providers-germany); [Unify: B2B data providers European coverage](https://www.unifygtm.com/explore/b2b-data-providers-european-coverage)
- Prospeo: Anrufe mit der Kennzeichnung „Spam Likely“ haben eine Answer Rate unter 5 %. Das ist ein Hinweis darauf, dass neben den Daten auch die Rufnummernreputation zählt (**US-Kontext**: Carrier-Labeling ist dort verbreiteter). — [Prospeo: Cold call connect rate](https://prospeo.io/s/cold-call-connect-rate)

### Inferences
- Typische Ursachen und Gegenmaßnahmen (aus den Quellen verdichtet):

  | Ursache | Gegenmaßnahme |
  |---|---|
  | Gekaufte Massenlisten (Adresshändler) | nur eigene ICP-Liste anreichern; Herkunft und Rechtsgrundlage dokumentieren |
  | Veraltete Daten | Re-Enrichment vor Kampagne; Feld „zuletzt verifiziert“; Job-Change-Tracking |
  | Zentrale bzw. generische Nummer statt Person | Line-Type und Nummernmuster prüfen (Endziffer 0 / Durchwahl -0 = Zentrale, Inferenz); Mobil priorisieren |
  | Vorgänger-Nummer (Firmenhandy weitergegeben) | erste Frage im Call: Identität bestätigen; Disposition „wrong person“ zurück ins CRM |
  | Falsche Hierarchie | ICP/Persona-Filter nach Funktion und Verantwortung statt nur Titel; Buying-Group-Mapping |
  | Kein Timing | Trigger und Intent als Priorisierung, nicht als alleiniger Filter |

- Credits für ungültige Nummern sind ein versteckter Kostentreiber. Wenn ca. 22 % eines Budgets auf ungültige Nummern entfallen, steigt der effektive Preis pro valider Nummer um gut 25 % (1/0,78).

### Gaps
- Keine direkten Reddit-Threads von r/sales oder r/salesops abgerufen, nur eine Sekundärauswertung durch einen Datenanbieter.
- Keine DACH-Praxisberichte (z. B. OMR Reviews) mit konkreten Wrong-Number-Quoten gefunden; OMR Reviews wurde nicht erfolgreich durchsucht.
- Keine Quelle, die die Faustregel „Zentralnummer endet auf 0“ für DACH belegt.

## Frage 6: Werkzeuge für Datenhygiene und Verifikation (Funktion, grobe Kosten)

### Takeaway
Der Markt teilt sich in (a) Kontaktdatenanbieter mit Mobilnummern (Cognism inkl. Diamond Data, Lusha, Kaspr, Dealfront, Apollo), (b) Waterfall-Aggregatoren (FullEnrich, Clay), (c) technische Nummernprüfung (Twilio Lookup, seven.io HLR, Sinch, Infobip, IPQS) und (d) Job-Change-/Champion-Tracking (UserGems, Champify, Clay, Openprise). Die Preise sind meist credit- oder angebotsbasiert; öffentliche Listenpreise gibt es nur für die günstigeren Self-Service-Tools.

### Cited Findings
- **Cognism**: angebotsbasiert, keine feste Preisliste 2026. Zwei Prospecting-Pakete (Standard und Pro), je 5 Seats inklusive; 1 Credit = 1 Kontakt-Reveal. CRM-Enrichment ist ein kostenpflichtiges Add-on. Diamond Data bietet telefon-verifizierte Mobilnummern und Re-Verifikation in unter 48 h. — [Zeliq: Cognism pricing 2026](https://www.zeliq.com/blog/cognism-pricing); [Cognism Pricing](https://cognism.com/pricing)
- **Lusha**: Pro 29,90 USD pro Nutzer und Monat, Premium 69,90 USD, Scale auf Anfrage. Ein Telefon-Reveal kostet laut einer Quelle 10 Credits, laut einer anderen 5 Credits; der Widerspruch bleibt ungeklärt. Freikontingent laut Quellen 40 oder 70 Credits pro Monat. Lusha nutzt ein Contributor-Modell. — [Zeliq: Lusha pricing 2026](https://www.zeliq.com/blog/lusha-pricing); [Cognism: Lusha pricing (Wettbewerber)](https://www.cognism.com/blog/lusha-pricing)
- **Kaspr** (gehört zu Cognism, Chrome-Extension für LinkedIn): Starter 45 € pro Nutzer und Monat bei jährlicher Zahlung (59 € monatlich); höhere Tarife mit mehr Telefon-Credits. Credits werden bei Rückgabe abgebucht, nicht bei Validität. — [Landbase: Kaspr pricing](https://www.landbase.com/blog/kaspr-pricing); [DEV: Lusha vs Kaspr](https://dev.to/zackrag/lusha-vs-kaspr-european-phone-number-coverage-fill-rates-tested-across-dach-benelux-and-nordics-2205)
- **Dealfront** (DACH/Europa, Firmendaten, Website-Visitor-Identification, 33 Trigger-Typen): Ab 99 USD/Monat laut Prospeo, einem Wettbewerber (unverifiziert). Prospeo behauptet, Cognism sei bei EMEA-Mobilabdeckung und Telefon-Verifikation stärker. — [Prospeo: Dealfront alternatives](https://prospeo.io/s/dealfront-alternatives); [Dealfront: Our data](https://www.dealfront.com/our-data/)
- **FullEnrich**: Waterfall über 25+ Anbieter, nur Mobilnummern, 4-stufige Validierung, Credit-Modell (Selbstauskunft). — [FullEnrich](https://fullenrich.com/?via=26FmICmPl2dh)
- **Clay**: Orchestrierung bzw. Waterfall über viele Datenquellen plus Job-Change-Workflows („Claybooks“). — [Clay University](https://university.clay.com/claybooks/track-job-changes-for-champions-at-existing-customers)
- **Twilio Lookup Line Type Intelligence**: 0,008 USD pro Request (US-Listenpreis), weltweit verfügbar; liefert Typ und Carrier, aber keine dokumentierte Aktiv-Prüfung. — [Twilio Lookup Pricing](https://www.twilio.com/en-us/user-authentication-identity/pricing/lookup); [Twilio Docs](https://www.twilio.com/docs/lookup/v2-api/line-type-intelligence)
- **seven.io HLR Lookup** (deutscher Anbieter): erreichbar/nicht erreichbar, portiert, Roaming, aktueller und ursprünglicher Carrier; Preis nur auf separater Preisseite. Weitere HLR- und Lookup-Anbieter: Sinch, Infobip, Telnyx, IPQualityScore, hlr-lookups.com. — [seven.io HLR](https://www.seven.io/en/products/number-validation/hlr-lookup/); [Infobip](https://www.infobip.com/blog/phone-number-carrier-lookup-what-it-is-and-why-it-matters); [IPQualityScore](https://www.ipqualityscore.com/free-hlr-lookup)
- **UserGems / Champify**: Job-Change- und Champion-Tracking mit CRM-Integration (Salesforce; laut einem Wettbewerber hat Champify keine native HubSpot-Integration). Preise waren nicht öffentlich auffindbar. — [Salesmotion: Champify vs UserGems](https://salesmotion.io/blog/champify-vs-usergems); [Unify: Champion tracking tools](https://unifygtm.com/explore/best-champion-tracking-tools)

### Inferences
- Für ein kleines DACH-Team ist eine sinnvolle Grundausstattung (Inferenz): ein EU-starker Kontaktdatenanbieter oder ein Waterfall-Tool, ein Line-Type/HLR-Check vor dem Import (Cent-Beträge pro Nummer), Dispositions-Felder im CRM und ein periodisches Re-Enrichment. Teurere Werkzeuge wie Champion-Tracking und Intent lohnen sich eher bei bestehender Kundenbasis bzw. höherem Deal-Volumen.
- Die Preisangaben stammen fast alle von Wettbewerbern (Zeliq, Landbase, Prospeo, Cognism über Lusha) und sind vor einer Entscheidung auf den Anbieterseiten zu prüfen.

### Gaps
- Keine verifizierten Listenpreise für Cognism (Angebot), Dealfront (nur Wettbewerberangabe), UserGems/Champify, FullEnrich (Credit-Preis nicht abgerufen), Apollo, Echobot-Altverträge.
- Keine HLR-Preise in EUR aus Primärquelle.
- OMR Reviews (DACH-Bewertungsplattform) konnte nicht ausgewertet werden; G2-Bewertungen sind nur punktuell enthalten.
