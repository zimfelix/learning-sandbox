# Öffentliche Ausschreibungen und Vergabebekanntmachungen als Quelle für Ansprechpartner und Entscheider (B2B-Vertrieb DACH)

Stand der Recherche: 01.12.2026. Es geht nur um Methoden. Kontaktdaten bestimmter Personen wurden weder abgerufen noch notiert.

## 1. Plattformen in DACH und Open Data / APIs

### Takeaway
Für DACH gibt es drei maschinenlesbare Hauptquellen. TED (EU, eForms) hat eine offene Such-API und Bulk-Downloads, kommerzielle Weiterverwendung ist erlaubt. In Deutschland bündelt der Bekanntmachungsservice des „Datenservice Öffentlicher Einkauf“ (oeffentlichevergabe.de) Bekanntmachungen von Bund, Ländern und Kommunen als Open Data unter CC0, mit Swagger-dokumentierter Export-Schnittstelle. In Österreich müssen Auftraggeber Kerndaten auf data.gv.at unter freier Lizenz bereitstellen; das USP zeigt sie an. Für simap.ch (CH) habe ich nur inoffizielle Hinweise auf eine offene API gefunden, keine offizielle Doku.

### Cited Findings
**TED (EU)**
- TED stellt tägliche und monatliche XML-Pakete zum Download bereit, ohne Anmeldung („There is no need to sign in to download the daily or monthly packages“). Die Search API bietet „multiple read-only operations on the TED website data“ als POST-Requests. — [TED Data reuse](https://ted.europa.eu/en/help/data-reuse)
- Mit der TED API lassen sich veröffentlichte Bekanntmachungen „for analysis or reuse“ abrufen. Nur Endpunkte für noch unveröffentlichte Bekanntmachungen (eSender) brauchen einen API-Key. Die Suche über veröffentlichte Daten geht ohne Key. — [TED API docs](https://docs.ted.europa.eu/api/latest/index.html)
- Laut Q&A der TED-Reuser-Workshops gab es für den Open Data Service kein Rate-Limit. Die Angabe ist datiert und kann sich geändert haben. — [OP TED reusers Q&A 2026](https://op.europa.eu/en/web/ted-reusers-workshops/questions-and-answers-2026)
- Lizenz: Bekanntmachungen „can be freely reused, for commercial or non-commercial purposes“ nach dem Kommissionsbeschluss 2011/833/EU. Redaktionelle Inhalte stehen unter CC BY 4.0 (Quellenangabe, Änderungen kennzeichnen), Systemmetadaten unter CC0 1.0. Rechtsverbindlich sind nur die elektronisch signierten Bekanntmachungen im Supplement zum Amtsblatt. — [TED Legal notice](https://ted.europa.eu/en/legal-notice)

**Deutschland: Datenservice Öffentlicher Einkauf / Bekanntmachungsservice (oeffentlichevergabe.de)**
- Seit 25.10.2023 sind oberschwellige Bekanntmachungen im Format eForms-DE Pflicht. Sie laufen über den Datenservice, werden von TED geprüft und gehen dann im eForms-DE-Format an den Bekanntmachungsservice. — [vergabeblog: BeschA Start Datenservice (31.10.2023)](https://vergabeblog.de/2023-10-31/bescha-erfolgreicher-start-des-datenservice-oeffentlicher-einkauf/); [Pressemitteilung Bremen eForms/DÖE](https://www.finanzen.bremen.de/sixcms/media.php/13/231027_Pressemitteilung_eForms_D%C3%96E-v04.pdf)
- Bremen beschreibt den Datenservice als zentrale, kostenlose Stelle zum Finden von Bekanntmachungen öffentlicher Auftraggeber aus Bund, Ländern und Kommunen. Laut Bremer Produktdatenblatt erfolgt die Anbindung per REST- oder Peppol-Schnittstelle. — [service.bremen.de: Ergebnisse des Vergabeverfahrens einsehen](https://www.service.bremen.de/dienstleistungen/ergebnisse-des-vergabeverfahrens-einsehen-179531); [Produktdatenblatt Datenservice](https://www.mitnutzungsportal.bremen.de/sixcms/media.php/13/Produktdatenblatt-Datenservice-oeffentlicher-Einkauf%20barrierefrei.pdf)
- Laut Open Contracting Data Registry (abgerufen 01.12.2026):
  - Publisher ist das Beschaffungsamt des BMI, Quelle oeffentlichevergabe.de.
  - Lizenz CC0 1.0, Aktualisierung täglich, Zeitraum Okt. 2020 bis Nov. 2026.
  - Umfang: ca. 948.510 Tenders, 246.217 Contracts, 286.967 Awards, 125.552 Suppliers, 258.197 Tenderers.
  - Export-Endpunkt (Swagger): `oeffentlichevergabe.de/documentation/swagger-ui/opendata/…#/opendata/getExportAsEforms`.
  - Hinweise zur Datenqualität (Stand Jan. 2024): oft fehlende Tender-IDs, doppelte Kennungen, und unterschwellige Bekanntmachungen haben teils schlechtere Qualität.
  - Eine ältere Fassung des Registry-Eintrags nannte „monthly“ statt täglich.
  - [OCDS Registry: BeschA](https://data.open-contracting.org/en/publication/136)
- Die Daten werden laut OGP-Seite derzeit über einen Adapter in ein vereinfachtes eForms-DE-Format überführt, mit Verbesserungsbedarf bei der Datenqualität. Das stammt nur aus einem Suchsnippet, die Seite lieferte beim Abruf HTTP 403. — [OGP Commitment DE0052](https://www.opengovpartnership.org/members/germany/commitments/DE0052/)
- Einzelne Vergabemarktplätze haben eigene Open-Data-Schnittstellen. Beispiel cosinex-Satellit NRW: ZIP-Archiv mit allen aktuell veröffentlichten Bekanntmachungen inkl. eForms, standardmäßig einmal täglich erzeugt, Zugriff nur mit ID. — [vergabe.nrw.de: OpenData-Doku](https://www.vergabe.nrw.de/system/files/media/document/file/OpenDatavNRW.pdf)
- Es gibt kommerzielle Drittanbieter-Scraper für oeffentlichevergabe.de, z. B. auf Apify. — [Apify: German Tenders Scraper](https://apify.com/fetchwerk/de-tenders-scraper)
- Daneben gibt es Ausschreibungsblätter und Plattform-Übersichten der IHKs und Länder. Die Inhalte habe ich nicht abgerufen. — [IHK Elbe-Weser: Ausschreibungsblätter](https://www.ihk.de/elbeweser/gruendung-und-foerderung/unternehmensfuehrung/oeffentliches-auftragswesen/die-wichtigsten-ausschreibungsblaetter-1701722); [Niedersachsen: Übersicht Vergabeplattformen (PDF)](https://www.mw.niedersachsen.de/download/223791/Uebersicht_Vergabeplattformen.pdf)

**Österreich**
- § 64 BVergG 2018 verpflichtet Auftraggeber im Unterschwellenbereich, die Metadaten der Kerndaten auf data.gv.at bereitzustellen. Die Kerndaten müssen offen, maschinenlesbar, standardisiert und unter freier Lizenz verfügbar sein. — [jusline § 64 BVergG 2018](https://www.jusline.at/gesetz/bvergg_2018/paragraf/64.pdf)
- Die Metadaten-Pflicht gilt laut WKO seit 01.03.2019 für Unter- und Oberschwellenbereich. — [WKO: Bekanntmachungen in Österreich](https://www.wko.at/sbg/wirtschaftsrecht-gewerberecht/bekanntmachungen-in-oesterreich)
- Das USP übernimmt die Metadaten von data.gv.at und zeigt sie in der eProcurement-Ausschreibungssuche an. Seit dem Vergaberechtsgesetz 2026 orientieren sich die Formatvorgaben stärker am eForms-Schema. — [USP Ausschreibungssuche](https://www.usp.gv.at/foerderungen-ausschreibungen/ausschreibungssuche.html); [USP Vergabeverfahren](https://www.usp.gv.at/foerderungen-ausschreibungen/vergabeverfahren.html)
- Zur eForms-Einführung gibt es ein BMJ-Rundschreiben. — [BMJ RS Einführung eForms](https://www.bmj.gv.at/dam/jcr:387a6909-525b-4a3f-97ca-aab073ec1cb9/RS%20Einf%C3%BChrung%20eForms)

**Schweiz**
- simap.ch ist die gemeinsame Plattform von Bund, Kantonen und Gemeinden. Die Leistungen sind laut KMU-Portal kostenlos. — [KMU-Portal: simap.ch](https://www.kmu.admin.ch/kmu/en/home/savoir-pratique/gestion-pme/marches-publics/simap-ch.html)
- Ein Drittanbieter-Scraper nutzt nach eigener Aussage die „official simap.ch publication API“. Die Endpunkte seien offen und ohne Authentifizierung, die Felder umfassen u. a. Name und E-Mail der Beschaffungsstelle sowie bei Zuschlägen Gewinner, Preis und Anzahl der Angebote. Das ist eine Behauptung des Anbieters, keine offizielle Doku. — [Apify: simap-scraper](https://apify.com/studio-amba/simap-scraper)

### Inferences
- Für einen DACH-weiten Datenbezug reicht wohl die Kombination TED (oberschwellig, alle drei Länder plus EU), oeffentlichevergabe.de (DE inkl. unterschwellig) und data.gv.at/USP (AT) als Rohdatenbasis. Einzelne Landes- und Marktplatzportale braucht man nur ergänzend, soweit dort Bekanntmachungen nicht weitergeleitet werden.
- Weil der deutsche Datensatz unter CC0 steht, ist er urheberrechtlich die freieste Quelle. Datenschutzrechtlich ändert CC0 nichts (siehe Abschnitt 4).

### Gaps
- Die offizielle Publikationsrichtlinie (`oeffentlichevergabe.de/ui/de/publicationPolicy`) und die Swagger-Doku habe ich nicht direkt gelesen. CC0 und tägliche Frequenz stammen aus dem OCDS-Registry.
- service.bund.de, DTVP, Vergabe24, evergabe-online und die Landesportale wurden nicht einzeln geprüft (Funktionen, Weiterleitung an den Bekanntmachungsservice, eigene APIs).
- Zur simap.ch-API gibt es keine offizielle Dokumentation und keine Nutzungsbedingungen. Rate-Limits und Weiterverwendungsregeln sind unbekannt.
- Den genauen Namen und Inhalt des österreichischen Nachfolgegesetzes zum BVergG 2018 (RIS zeigt Außerkrafttreten 30.09.2026; das USP nennt ein „Vergaberechtsgesetz 2026“) habe ich nicht verifiziert.

## 2. Welche Kontaktinformationen enthalten Bekanntmachungen? (eForms, Vergabebekanntmachungen)

### Takeaway
eForms sieht pro Organisation eine „Contact Point“-Angabe (BT-502, Freitext) mit Telefon und E-Mail vor. Eine natürliche Person ist nicht vorgeschrieben. Der Publications Office bestätigt aber, dass Bekanntmachungen Namen oder Funktionsbezeichnungen von Kontaktpersonen enthalten können. Fachpraxis und Datenschutzempfehlungen raten zu Funktionspostfächern. Vergabebekanntmachungen (Zuschläge) nennen das bezuschlagte Unternehmen, oft mit Wert, und enthalten Felder zur Unterauftragsvergabe. Damit sind sie eher eine Quelle für Unternehmens- als für Personendaten.

### Cited Findings
- BT-502 „Organisation Contact Point“ ist ein TEXT-Feld. — [eForms BT-502](https://docs.ted.europa.eu/eforms/1.8/reference/business-terms/BT-502.html) (Seite beim direkten Abruf 404; Angabe aus Suchtreffer)
- Im eForms-Schema hat der Kontaktblock einer Organisation die Felder „Contact Name | eMail Address | Phone Number | Fax Number“. Die Schema-Beispiele verwenden generische Abteilungen wie „Press Department“. — [eForms schema: parties (1.9)](https://docs.ted.europa.eu/eforms/1.9/schema/parties.html)
- eForms unterscheidet juristische und natürliche Personen. BT-633 „Organisation Natural Person“ ist ein Indikator dafür, ob die Organisation eine natürliche Person ist, z. B. ein Einzelunternehmer als Bieter. — [eForms BT-633](https://docs.ted.europa.eu/eforms/1.12/reference/business-terms/BT-633.html)
- Laut Publications Office können Auftragsbekanntmachungen den Namen oder die Funktionsbezeichnung einer Kontaktperson, Büroadresse, dienstliche E-Mail, Website sowie dienstliche Telefon- und Faxnummer enthalten. Zuschlagsbekanntmachungen können den Bieter nennen, in bestimmten Fällen eine natürliche Person. Diese Angaben „in some cases contain personal data“. Bekanntmachungen bleiben 10 Jahre auf TED und gehen dann in ein nicht öffentliches Archiv. — [TED Legal notice](https://ted.europa.eu/en/legal-notice)
- Praxisempfehlung (cosinex, 08.07.2026): EU-weite Bekanntmachungen sind „dauerhaft und öffentlich abrufbar“. Persönliche E-Mail-Adressen sollen daher vermieden und Funktionspostfächer genutzt werden. — [cosinex Blog: Datenschutz im Vergabeverfahren](https://blog.cosinex.de/2026/07/08/datenschutz-im-vergabeverfahren/)
- Ergebnisse eines Vergabeverfahrens umfassen typischerweise Auftraggeber, Gegenstand, Verfahren, Umfang, Ausführungsort und den Namen des bezuschlagten Unternehmens. — [service.bremen.de](https://www.service.bremen.de/dienstleistungen/ergebnisse-des-vergabeverfahrens-einsehen-179531)
- eForms-Felder zur Unterauftragsvergabe:
  - BT-773 „Subcontracting“ (CODE, auf Angebotsebene: wird untervergeben?)
  - BT-730 „Subcontracting Value Known“ (Indikator)
  - OPT-150 „Subcontracting Allowed“
  - BT-65 „Subcontracting Obligation“ (Losebene)
  - [eForms BT-773](https://docs.ted.europa.eu/eforms/1.7/reference/business-terms/BT-773.html); [BT-730](https://docs.ted.europa.eu/eforms/1.8/reference/business-terms/BT-730.html); [OPT-150](https://docs.ted.europa.eu/eforms/1.12/reference/business-terms/OPT-150.html); [BT-65](https://docs.ted.europa.eu/eforms/1.8/reference/business-terms/BT-65.html)
- Bieter müssen auf Verlangen Unterauftragnehmer und die betroffenen Leistungsteile benennen. Der Hauptauftragnehmer haftet weiter für den gesamten Auftrag. — [ibau Glossar: Unterauftragnehmer](https://www.ibau.de/akademie/glossar/unterauftragnehmer/)
- Im OCDS-Export von oeffentlichevergabe.de sind „Parties“ (ca. 1,58 Mio.), „Suppliers“ (ca. 125.552) und „Tenderers“ (ca. 258.197) als Objekte enthalten. — [OCDS Registry: BeschA](https://data.open-contracting.org/en/publication/136)
- Laut Drittanbieter-Scraper liefert simap.ch die Felder Name und E-Mail der Beschaffungsstelle sowie bei Zuschlägen Gewinner, Preis und Anzahl der Angebote. Das ist eine Anbieterbehauptung. — [Apify: simap-scraper](https://apify.com/studio-amba/simap-scraper)

### Inferences
- Personenbezogene Kontaktangaben in Bekanntmachungen betreffen fast immer Mitarbeitende der Vergabestelle (Einkauf/Vergabe) des Auftraggebers. Fachliche Entscheider oder Budgetverantwortliche stehen dort in der Regel nicht. Wegen der Datenschutzempfehlungen ist mit einem wachsenden Anteil an Funktionspostfächern zu rechnen.
- Auf Lieferantenseite nennen Zuschlagsbekanntmachungen Firmen, nicht Personen (außer bei Einzelunternehmern). Für die Entscheidersuche liefern sie also Signale auf Account-Ebene: wer welches Projekt welchen Volumens gewonnen hat. Personen muss man über andere Quellen identifizieren.
- Die Unterauftragsfelder zeigen, ob bei einem Zuschlag Unteraufträge vorgesehen sind. Das ist ein Hinweis auf Zulieferchancen beim Gewinner, aber in der Regel ohne Namen der Subunternehmer.

### Gaps
- Die genaue Definition von BT-720 (vermutlich „Tender Value“) und die Pflichtigkeit von BT-502/503/506 in eForms-DE habe ich nicht verifiziert.
- Es gibt keine Statistik, wie oft Bekanntmachungen in DACH einen Personennamen statt eines Funktionspostfachs enthalten.
- Ob das deutsche eForms-DE-Profil den Namen einer natürlichen Person als Kontaktstelle ausdrücklich ausschließt oder empfiehlt, wurde nicht gefunden.

## 3. Relevanz für den Verkauf an große private Unternehmen (Sektorenauftraggeber, Zuschlagsdaten, Grenzen)

### Takeaway
Ausschreibungsdaten sind vor allem auf zwei Wegen für den Verkauf an große Unternehmen relevant. Erstens schreiben Sektorenauftraggeber (Deutsche Bahn, Versorger, Stadtwerke) als quasi-private Großunternehmen selbst aus und betreiben Qualifizierungssysteme. Zweitens zeigen Zuschlagsbekanntmachungen, welche großen Lieferanten öffentliche Großprojekte gewinnen und dafür Zulieferer brauchen. Während eines laufenden Verfahrens ist die Kommunikation mit dem Auftraggeber aber auf die Vergabeplattform beschränkt. Die Vergabestelle eignet sich also nicht als Vertriebskontakt.

### Cited Findings
- Die Deutsche Bahn veröffentlicht auf TED Bekanntmachungen zu Qualifizierungssystemen nach § 48 SektVO / RL 2014/25/EU. Teilweise registrieren sich Lieferanten selbst über ein Online-Portal, die Prüfung ist zweistufig. Frühere Qualifikationen behalten in der Regel ihre Gültigkeit. — [TED 420922-2019 (DB, Signaleinrichtungen)](https://ted.europa.eu/de/notice/420922-2019/html); [TED 486538-2023 (DB, Eisenbahnverkehrssteuerung)](https://ted.europa.eu/de/notice/486538-2023/html)
- Nach § 48 Abs. 1 SektVO darf ein Sektorenauftraggeber ein Qualifizierungssystem einrichten. Anträge auf Aufnahme müssen jederzeit möglich sein. — [§ 48 SektVO](https://www.gesetze-im-internet.de/sektvo_2016/__48.html)
- Nach § 37 SektVO nennt die Bekanntmachung Zweck und Gültigkeitsdauer des Systems. — [§ 37 SektVO](https://www.gesetze-im-internet.de/sektvo_2016/__37.html)
- Nach § 9 Abs. 1 VgV werden für den Datenaustausch zwischen öffentlichen Auftraggebern und Unternehmen grundsätzlich elektronische Mittel verwendet. — [§ 9 VgV](https://www.gesetze-im-internet.de/vgv_2016/__9.html); [Rödl: Mündlichkeit im Vergabeverfahren](https://www.roedl.com/insights/muendlichkeit-vergabeverfahren/)
- Typische Teilnahmebedingungen bei eVergabe.de: (fern-)mündliche Kommunikation nur, soweit unumgänglich. Aufklärungsanfragen gehen ausschließlich elektronisch über die Kommunikationsplattform. Anderweitige Korrespondenz gilt als dem Auftraggeber nicht zugegangen. — [evergabe.de: Ergänzende Teilnahmebedingungen (Beispielunterlage)](https://www.evergabe.de/unterlagen/945956/download/2053322?id=3169574)
- In der Praxis laufen Bereitstellung der Unterlagen, Bieterfragen und Antworten sowie die gesamte Kommunikation über die Vergabeplattform. — [Wolters Kluwer: Rechtsfragen Vergabeplattformen](https://www.wolterskluwer.com/de-de/expert-insights/aktuelle-rechtsfragen-bei-der-nutzung-von-vergabeplattfomen)
- Im Fall der VK München (Beschluss 08.07.2025) sah die Bekanntmachung vor, dass Fragen und Auskünfte ausschließlich über die Vergabeplattform laufen. — [VK München 3194.Z3-3_01-25-26](https://www.gesetze-bayern.de/Content/Document/Y-300-Z-BECKRS-B-2025-N-32609?hl=true)
- Zuschlagsbekanntmachungen nennen das bezuschlagte Unternehmen. Ein Beispiel für einen Sektorenauftraggeber mit Ergebnisbekanntmachungen ist DB InfraGO auf TED. — [service.bremen.de](https://www.service.bremen.de/dienstleistungen/ergebnisse-des-vergabeverfahrens-einsehen-179531); [TED 22352-2025](https://ted.europa.eu/de/notice/22352-2025/pdf)
- Der Generalunternehmer haftet gegenüber dem Auftraggeber für den gesamten Auftrag, auch für die Leistungen von Unterauftragnehmern. — [ibau Glossar](https://www.ibau.de/akademie/glossar/unterauftragnehmer/)

### Inferences
- Für den Verkauf an große private Unternehmen sind Zuschlagsdaten ein Trigger-Signal: Firma X hat Großauftrag Y gewonnen, wahrscheinlich entsteht Bedarf an Personal, Zulieferung, Software oder Dienstleistung. Die Entscheider bei X (Projekt- oder Bereichsleitung, Einkauf) muss man dann über andere Kanäle ermitteln.
- Sektorenauftraggeber sind die direkteste Schnittstelle. Der formale Weg in Konzerne wie die DB führt über Qualifizierungssysteme und Lieferantenportale, nicht über Kaltakquise der dort genannten Kontaktstellen.
- Die Kontaktstelle der Vergabestelle ist für Bieterfragen im Verfahren da. Wer sie außerhalb der Plattform für Vertriebsgespräche anspricht, riskiert Probleme mit Gleichbehandlung und Transparenz und wirkt als Bieter unprofessionell. Außerhalb laufender Verfahren, etwa bei Markterkundung, gelten andere Regeln, die hier nicht vertieft wurden.

### Gaps
- Keine Quelle dazu, wie Stadtwerke konkret Qualifizierungssysteme oder Lieferantenportale nutzen und wie stark sie unter SektVO vs. VgV ausschreiben.
- Den Volltext von § 9 VgV zu Ausnahmen für mündliche Kommunikation habe ich nicht ausgewertet.
- Keine Quelle zur Regelung der Markterkundung (§ 28 VgV) als legitimem Gesprächsanlass vor einem Verfahren.

## 4. Rechtliche Einordnung: Weiterverwendung personenbezogener Daten aus Bekanntmachungen und Scraping

### Takeaway
Die Open-Data-Lizenzen (TED: Beschluss 2011/833/EU, CC BY 4.0; DE: CC0) regeln nur Urheber- und Datenbankrechte. Eine DSGVO-Rechtsgrundlage für die Nutzung enthaltener Personendaten zu Werbezwecken geben sie nicht. Die Personendaten werden für das Vergabeverfahren veröffentlicht. Nach der Logik von BVerwG 6 C 3.23 deckt der Veröffentlichungszweck eine Weiterverwendung für Werbung nicht, und ein Verstoß gegen § 7 UWG schließt das berechtigte Interesse aus. Für Ansprachen per Telefon oder E-Mail ist die Nutzung namentlich genannter Vergabestellenmitarbeitender daher rechtlich riskant.

### Cited Findings
- TED-Lizenz:
  - Freie kommerzielle Weiterverwendung nach Beschluss 2011/833/EU, redaktionelle Inhalte unter CC BY 4.0.
  - Gleichzeitig weist das Publications Office darauf hin, dass Weiterverwender „additional rights“ klären müssen, wenn Inhalte identifizierbare Privatpersonen betreffen.
  - Bekanntmachungen enthalten „in some cases“ personenbezogene Daten, Betroffene können Auskunft, Berichtigung und Widerspruch beim Publications Office geltend machen.
  - [TED Legal notice](https://ted.europa.eu/en/legal-notice)
- Den deutschen Bekanntmachungsdatensatz führt das OCDS-Registry unter CC0 1.0. — [OCDS Registry](https://data.open-contracting.org/en/publication/136)
- Für öffentliche Auftraggeber ist meist Art. 6 Abs. 1 lit. e DSGVO die Rechtsgrundlage der Verarbeitung im Vergabeverfahren. Zweckbindung heißt: Daten dürfen nur für den Erhebungszweck genutzt und müssen danach grundsätzlich gelöscht werden. — [cosinex Blog 08.07.2026](https://blog.cosinex.de/2026/07/08/datenschutz-im-vergabeverfahren/)
- Der öffentliche Auftraggeber bleibt datenschutzrechtlich Verantwortlicher. Zweckbindung, Datenminimierung und Transparenz gelten auch bei Ausschreibungsdaten. — [BTL Rechtsanwälte: DSGVO in der Markterkundung](https://www.btl-recht.de/blog/dsgvo-in-der-markterkundung-oeffentlicher-auftraggeber/)
- BVerwG, Urteil vom 29.01.2025 – 6 C 3.23:
  - Ein Unternehmen hatte Telefonnummern von Zahnarztpraxen aus öffentlich zugänglichen Verzeichnissen für Telefonwerbung genutzt.
  - Das Gericht sah kein berechtigtes Interesse nach Art. 6 Abs. 1 lit. f DSGVO, weil der Zweck gegen § 7 UWG verstößt.
  - Die Veröffentlichung in den Verzeichnissen dient danach „ausschließlich dazu, die Erreichbarkeit für Patienten zu gewährleisten“.
  - Zitat über Sekundärquellen, Originalwortlaut nicht geprüft.
  - [DATEV magazin 30.01.2025](https://www.datev-magazin.de/nachrichten-steuern-recht/recht/verarbeitung-der-kontaktdaten-von-zahnarztpraxen-zum-zweck-der-telefonwerbung-ohne-mutmassliche-einwilligung-unzulaessig-136367); [jura.cc](https://www.jura.cc/rechtstipps/verarbeitung-der-kontaktdaten-von-zahnarztpraxen-zum-zweck-der-telefonwerbung-ohne-mutmassliche-einwilligung-unzulaessig/)
- Datenschutzhinweise einzelner Vergabestellen (z. B. Baden-Württemberg) nennen die Vergabestelle als Ansprechpartner für Widersprüche und die Landesdatenschutzbehörde als Beschwerdestelle. — [WM BW: Merkblatt Datenschutz](https://wm.baden-wuerttemberg.de/fileadmin/redaktion/m-wm/intern/Dateien_Downloads/Ausschreibungen/Frauen_in_MINT_Berufen/Merkblatt_Datenschutz.pdf)
- Der BayLfD hat eine Orientierungshilfe zu Datenschutz im Vergabeverfahren (Version 2.0, Februar 2024). — [BayLfD OH Vergabe](https://www.datenschutz-bayern.de/datenschutzreform2018/OH_Vergabe.pdf)

### Inferences
- Analogie zu BVerwG 6 C 3.23: Kontaktangaben in Bekanntmachungen werden für Bieterfragen im konkreten Verfahren veröffentlicht. Werbliche Ansprache dieser Personen ist eine Zweckänderung. Bei Telefon- oder E-Mail-Werbung ohne (mutmaßliche) Einwilligung scheitert die Interessenabwägung zusätzlich an § 7 UWG. Das ist meine Analogie, kein Urteil zu Vergabedaten.
- Weniger problematisch erscheint die Nutzung von Unternehmensdaten (Zuschlagsempfänger, Auftraggeber, Volumen) als Account-Signal, weil juristische Personen nicht unter die DSGVO fallen. Ausnahme sind Einzelunternehmer bzw. natürliche Personen als Zuschlagsempfänger (BT-633).
- Scraping: Für TED und oeffentlichevergabe.de ist es wegen offener APIs und Bulk-Exporte kaum nötig. Urheber- und datenbankrechtlich sind die Daten freigegeben (CC BY 4.0 / CC0). Die DSGVO-Pflichten des Weiterverwenders (Rechtsgrundlage, Informationspflicht nach Art. 14, Widerspruch) bleiben bei personenbezogenen Feldern bestehen. Sicherer ist es, Personennamen und persönliche Kontaktdaten beim Import zu filtern.
- Für AT und CH wurde die datenschutzrechtliche Lage nicht separat geprüft. In CH gilt das revDSG, nicht die DSGVO.

### Gaps
- Kein Urteil und keine Behördenäußerung, die sich direkt mit der werblichen Nutzung von Kontaktdaten aus Vergabebekanntmachungen befasst.
- Den Volltext von BVerwG 6 C 3.23 habe ich nicht gelesen. Die Aussagen stammen aus Fachportalen.
- Die Nutzungsbedingungen einzelner Vergabeplattformen (DTVP, Vergabe24, Landesportale) zu automatisiertem Abruf/Scraping habe ich nicht geprüft. Beispielhaft gibt es Nutzungsbedingungen von auftraege.bayern.de, nicht ausgewertet: [Nutzungsbedingungen registrierte Benutzer](https://www.auftraege.bayern.de/content/documents/Nutzungsbedingungen_registrierte_Benutzer.pdf).

## 5. Tools und Dienste für Ausschreibungsmonitoring: Leistungen und grobe Kosten

### Takeaway
Der Markt reicht von klassischen Ausschreibungsdiensten (DTAD, Vergabe24, subreport, ibau) mit individuellen Jahresabos über KI-gestützte Neueinsteiger (TendiGo, Vergabepilot.AI, BidFix) mit 39–230 €/Monat bis zu Full-Service-Anbietern. Ausgerichtet sind sie auf das Finden passender Ausschreibungen für Bieter, nicht auf Personendaten. ibau vermarktet mit „Xplorer“ ausdrücklich ein Vertriebstool, das auch private Bauprojekte einschließt.

### Cited Findings
- DTAD veröffentlicht keine Preise. Laut AGB gibt es eine Preisliste erst bei Vertragsschluss (Angabe eines Wettbewerbers). Laut KI-Syndikat kalkuliert der Vertrieb individuell nach Branche, Region, Nutzerzahl und Quellenumfang, mit 14–30 Tagen Testzeitraum. — [Jorpex: DTAD-Alternative](https://jorpex.com/de/compare/dtad-alternative/) (Wettbewerberquelle); [KI-Syndikat: DTAD](https://www.ki-syndikat.de/tools/dtad/)
- Vergabe24 ist eine Kooperation von Verlagen. „Vergabe24 direkt“ betreibt die Deutsches Ausschreibungsblatt GmbH, als Jahres- oder Halbjahresabo mit Vorauszahlung und 6 Wochen Kündigungsfrist. subreport und Vergabe24 haben laut Vergleichsseite 12 Monate Mindestlaufzeit. — [Jorpex: Vergabe24-Alternative](https://jorpex.com/de/compare/vergabe24-alternative/); [Jorpex: Vergleich](https://jorpex.com/de/compare/) (Wettbewerberquelle)
- evergabe.de (Bieter): Basic 59 €/Monat, Pro (3+) 86 €/Monat, ohne Vertragsbindung. Die Preisangaben in den verschiedenen Preislisten sind inkonsistent. — [evergabe.de Preisliste (10/2026)](https://a.storyblok.com/f/328997/x/f05a69df5d/261005-preisliste-ag-evergabe-de.pdf); [Preisliste AN (09/2026)](https://a.storyblok.com/f/328997/x/b7506f8103/260922-preisliste-an-evergabe-de.pdf)
- TendiGo: Free 0 €, Basic 39 €, Premium 89 €, KI Professionell 230 €/Monat (unbegrenzte Nutzer), Enterprise auf Anfrage, 17 % Rabatt bei Jahreszahlung. — [KI-Syndikat: TendiGo](https://www.ki-syndikat.de/tools/tendigo/)
- Vergabepilot.AI: Professional 60 € pro Nutzer und Monat. — [Capterra: Vergabepilot.AI](https://www.capterra.com/p/10049359/Vergabepilot-AI/)
- BidFix: KI-Tool für öffentliche Ausschreibungen in DACH/EU, kostenloser Einstieg, Vollversion auf Anfrage. Die Top-Stufe hat Detailanalyse, automatische Bieterfragen-Beantwortung, KI-Agent und Wissensdatenbank. — [KI-Syndikat: BidFix](https://www.ki-syndikat.de/tools/bidfix/); [GetApp: BidFix](https://www.getapp.com/all-software/a/bidfix/)
- ausschreibungen.io (Full Service mit persönlichem Berater) ist bei OMR mit 11.950 €/Monat gelistet. — [OMR Reviews: ausschreibungen.io Pricing](https://omr.com/en/reviews/product/ausschreibungen-io/pricing)
- ibau bietet mit „ibau Xplorer“ ein Vertriebstool für öffentliche Ausschreibungen und private Bauprojekte an (Herstellerangabe). — [ibau Glossar / Akademie](https://www.ibau.de/akademie/glossar/unterauftragnehmer/)
- Drittanbieter-Scraper für oeffentlichevergabe.de und simap.ch gibt es auf Apify. — [Apify DE](https://apify.com/fetchwerk/de-tenders-scraper); [Apify CH](https://apify.com/studio-amba/simap-scraper)

### Inferences
- Wer Ausschreibungsdaten im Vertrieb nur als Signalquelle nutzen will, kann die kostenlosen Open-Data-Quellen (TED API, oeffentlichevergabe.de-Export) selbst filtern, etwa nach CPV-Code, Auftraggeber oder Zuschlagsempfänger. Kommerzielle Dienste lohnen sich vor allem für Bieter: Abdeckung unterschwelliger Portale, Alerts, Unterlagen-Download.
- Keines der gefundenen Tools wird mit Personen- oder Entscheiderdaten beworben. Die Entscheideridentifikation ist dort nicht der Leistungskern.

### Gaps
- Zu Tenderlake, Deltaxml und weiteren genannten Tools habe ich nichts gefunden. „Deltaxml“ ist vermutlich kein Ausschreibungsdienst. Unverifiziert, nicht recherchiert: Tender-Service, Vergabe.de.
- Keine offiziellen Listenpreise von DTAD, Vergabe24, subreport, ibau. Die Angaben stammen teils von Wettbewerbern.

## 6. Praxisbelege für den Nutzen (Vertrieb / Entscheideridentifikation)

### Takeaway
Ich habe keine belastbaren Praxisbelege (Studien, Fallberichte mit Zahlen) gefunden, dass Ausschreibungsdaten im DACH-Vertrieb zur Identifikation von Entscheidern beitragen. Die Evidenz beschränkt sich auf die Datenstruktur (Zuschläge, Unteraufträge) und auf Herstellerangaben.

### Cited Findings
- Zuschlagsbekanntmachungen (z. B. DB InfraGO, Kommunen auf TED) haben eine gleichbleibende Struktur aus Auftraggeber, Verfahren und Ergebnis. Nach Generalunternehmer-Namen kann man darin suchen. — [TED 22352-2025](https://ted.europa.eu/de/notice/22352-2025/pdf); [TED 191308-2025](https://ted.europa.eu/de/notice/191308-2025/pdf)
- ibau positioniert Ausschreibungs- und Projektdaten als Vertriebswerkzeug (Herstellerangabe, kein unabhängiger Nutzennachweis). — [ibau](https://www.ibau.de/akademie/glossar/unterauftragnehmer/)

### Inferences
- Plausibler Nutzen für den Verkauf an große Unternehmen:
  - Account-Priorisierung: wer gewinnt regelmäßig große öffentliche Aufträge.
  - Timing-Trigger: neuer Großauftrag, Unterauftrag erlaubt.
  - Sektorenauftraggeber-Bedarf über Qualifizierungssysteme.
  - Der Schritt zur konkreten Person erfordert andere Quellen.

### Gaps
- Keine Fallstudien, Conversion-Zahlen oder Erfahrungsberichte aus Vertriebs-Communities zum Einsatz von Vergabedaten in DACH gefunden.
- Keine Daten zur Trefferquote von Zuschlagsdaten als Lead-Signal.
