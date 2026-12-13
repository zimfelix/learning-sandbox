# Quellen und Faktencheck

Stand der Recherche: 13.12.2026. Jede Zahl im Skript (`script/script.yaml`) ist hier mit Beleg aufgeführt.
Legende: **P** = Primärquelle oder eigene Auswertung von Rohdaten, **S** = Sekundärquelle (Medienbericht).

## Markt und Geld

| Beat | Aussage | Beleg |
|---|---|---|
| open-01–03 | Nvidia-Hoch 6.10.2026: 239,24 $; 20.11.2026: 125,53 $ (−47,5 %, −2,7 Bio. $) | P: Yahoo-Finance-Kursdaten (`data/nvda_weekly_yahoo.csv`, Tageswerte abgefragt); S: [Quartz, 10.12.2026](https://qz.com/how-the-ai-stock-selloff-unfolded) |
| open-01 | Nvidia wertvollstes Unternehmen der Welt | S: [Motley Fool, 03.02.2026](https://www.fool.com/investing/2026/02/03/nvidias-ceo-says-theres-no-ai-bubble-heres-what-th) (größtes Unternehmen nach Marktkapitalisierung) |
| open-05 | Pichai: KI „tiefgreifender als Elektrizität oder Feuer“ (2018) | S: vielfach dokumentiertes Zitat (Recode/MSNBC-Town-Hall, Jan. 2018) |
| open-07 | Altman: Investoren „overexcited“ (Aug. 2025) | S: Pressegespräch mit The Verge u. a., Aug. 2025 |
| ch1-02 | Capex 2026 der fünf größten US-Cloudkonzerne: 660–700 Mrd. $ | S: [InfoWorld, Okt. 2026](https://www.infoworld.com/article/4235566/the-690-billion-cloud-spending-spree.html); [Yahoo/Reuters](https://finance.yahoo.com/sectors/technology/articles/hyperscalers-hit-700-billion-2026-111243744.html) |
| ch1-03 | Bundeshaushalt 2026: 524,5 Mrd. € | P: [Bundesregierung](https://www.bundesregierung.de/breg-de/aktuelles/bundeshaushalt-2026-2374030); Umrechnung bei ≈ 1,15–1,17 $/€ ≈ 600 Mrd. € |
| ch1-04 | „fast doppelt so viel wie ein Jahr zuvor“ | S: InfoWorld (s. o.) |
| ch1-05 | Unternehmensinvestitionen in KI 2025: 581,7 Mrd. $ (+130 %) | P: [Stanford AI Index 2026, 12 Takeaways](https://hai.stanford.edu/news/inside-the-ai-index-12-takeaways-from-the-2026-report) |
| ch1-07–10 | Nvidia bis zu 100 Mrd. $ in OpenAI; OpenAI kauft Cloud bei Oracle; Oracle kauft Nvidia-Chips | S: [Axios, 25.09.2025](https://www.axios.com/2025/09/25/nvidia-openai-investment-ai); [Fortune, 28.09.2025](https://fortune.com/2025/09/28/nvidia-openai-circular-financing-ai-bubble/) |
| ch1-11 | Vendor Financing Cisco/Nortel/Lucent um 2000 (> 10 % des Umsatzes) | S: Fortune (s. o.); [The Register, 04.11.2025](https://www.theregister.com/2025/11/04/the_circular_economy_of_ai/) |
| ch1-14–16 | Selloff nach den Zwischenwahlen am 3.11.; 20.11.: Nvidia −14 % an einem Tag, Wochenverlust 22,9 % (schlechteste Woche seit Okt. 2008); Nasdaq 100 am 25.11. 20 % unter Rekord | S: [Quartz, 10.12.2026](https://qz.com/how-the-ai-stock-selloff-unfolded) |

## Enttäuschung (Argumente für „überhypt“)

| Beat | Aussage | Beleg |
|---|---|---|
| ch2-02–04 | MIT NANDA 2025: ~95 % der GenAI-Piloten ohne messbaren P&L-Effekt; betrifft v. a. Eigenentwicklungen, „Shadow AI“ verbreitet | S: [Fortune, 18.08.2025](https://fortune.com/2025/08/18/mit-report-95-percent-generative-ai-pilots-at-companies-failing-cfo/); [VentureBeat](https://venturebeat.com/ai/mit-report-misunderstood-shadow-ai-economy-booms-while-headlines-cry-failure) |
| ch2-06–07 | Klarna: KI-Assistent = Arbeit von 700 Vollzeitkräften (2024); Mai 2025 Kurswechsel wegen Qualität | S: [Bloomberg, 08.05.2025](https://www.bloomberg.com/news/articles/2025-05-08/klarna-turns-from-ai-to-real-person-customer-service); [heise](https://heise.de/-10379419) |
| ch2-08–12 | METR-RCT: 16 erfahrene Entwickler, 246 Aufgaben; Erwartung +24 %, Gefühl danach +20 %, gemessen −19 % | P: [METR, 10.07.2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/); [arXiv 2507.09089](https://arxiv.org/abs/2507.09089) |
| ch2-14 | GenAI laut Gartner nach dem Gipfel, auf dem Weg ins „Tal der Enttäuschung“ | S: [Gartner, Video „Evolution of AI“](https://www.gartner.com/en/videos/evolution-of-ai); Gartner Hype Cycle for AI 2025 |
| ch2-15 | Nur 17 % der Organisationen setzen KI-Agenten ein | P: [Gartner, Hype Cycle for Agentic AI 2026](https://www.gartner.com/en/articles/hype-cycle-for-agentic-ai) |
| ch2-16 | Roboter schaffen 12 % echter Haushaltsaufgaben | P: Stanford AI Index 2026 (s. o.) |

## Fortschritt (Argumente für „unterschätzt“)

| Beat | Aussage | Beleg |
|---|---|---|
| ch3-03–05 | METR Time Horizon 1.1: GPT-4 (03/2023) 4 Min. → Claude Mythos Preview (04/2026) ≈ 1045 Min. (≈ 17 Std.); Verdopplung seit 2023 ≈ 129 Tage (≈ 4 Monate); neueres Update: 3,6 Monate | P: [METR Time Horizons](https://metr.org/time-horizons/) (Daten CC BY 4.0, `data/metr_th11_sota.csv`); [METR Q4-Update, 20.11.2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/) |
| ch3-06 | Rechenbeispiel: 36 Monate / 4 = 9 Verdopplungen → 500 km × 512 = 256.000 km ≈ 6,4 × Erdumfang | eigene Rechnung |
| ch3-07–08 | Terminal-Bench: 20 % (2025) → 77,3 %; Cyber-Aufgaben: 15 % (2024) → 93 % | P: Stanford AI Index 2026 |
| ch3-10 | 900 Mio. ChatGPT-Wochennutzer (Feb. 2026) | S: [TechCrunch, 27.02.2026](https://techcrunch.com/2026/02/27/chatgpt-reaches-900m-weekly-active-users) |
| users-Grafik | Zwischenwerte 100–800 Mio. (11/2023–10/2025) | OpenAI-Angaben (DevDay 2023/2025, Altman, Lightcap, Turley); `data/chatgpt_weekly_users.csv` |
| ch3-11 | GenAI: 53 % Verbreitung in drei Jahren, schneller als PC und Internet | P: Stanford AI Index 2026 |
| ch3-13 | Waymo: > 500.000 bezahlte Fahrten pro Woche in 10 US-Städten (März 2026) | S: [TechCrunch, 27.03.2026](https://techcrunch.com/2026/03/27/waymo-skyrocketing-ridership-in-one-chart/) |
| ch3-14 | Chemie-Nobelpreis 2024: Hälfte an Hassabis und Jumper (AlphaFold) | P: nobelprize.org (2024) |
| ch3-16 | US-Softwareentwickler 22–25 J.: Beschäftigung seit 2024 fast −20 %, Ältere wachsen | P: Stanford AI Index 2026; ergänzend [Fortune, 08.12.2026](https://fortune.com/2026/12/08/young-workers-ai-entry-level-software-jobs-bar-going-up-burning-glass-girls-who-code/) |

## Geschichte

| Beat | Aussage | Beleg |
|---|---|---|
| ch4-02–04 | Railway Mania: 1846 genehmigte das Parlament 272 Railway Acts; Crash 1847 | Standardliteratur zur Railway Mania (z. B. Odlyzko, „Collective hallucinations and inefficient markets: The British Railway Mania of the 1840s“) |
| ch4-06–07 | Nasdaq: 9.8.1995 = 1005,1 → 10.3.2000 = 5048,62 (×5,0); Tief 9.10.2002 = 1114,11 (−77,9 %); altes Hoch erst am 23.4.2015 | P: FRED, Serie NASDAQCOM (`data/nasdaq_composite_fred.csv`), eigene Auswertung |
| ch4-08 | Pets.com, Webvan, eToys, Kozmo.com, theGlobe.com scheiterten 2000/01 | allgemein dokumentiert |
| ch4-09 | Amazon-Aktie Dez. 1999 → Sept. 2001: −94 % | historische Kursdaten (Hoch ≈ 106,7 $, Tief ≈ 5,5 $) – vor Veröffentlichung gegen Kursdatenbank prüfen |
| ch4-12 | NYT, 8.7.1958: „New Navy Device Learns By Doing“ (Rosenblatts Perceptron; „walk, talk, see, write, reproduce itself and be conscious of its existence“) | NYT-Archiv, 08.07.1958 |
| ch4-13 | KI-Winter Mitte der 1970er und Ende der 1980er | Standardliteratur (Lighthill-Bericht 1973; Zusammenbruch des LISP-Maschinen-Markts 1987) |
| ch4-15 | Amaras Gesetz (Roy Amara, Institute for the Future) | allgemein zitiert |

## Offene Prüfpunkte vor einer Veröffentlichung
- Amazon −94 % gegen eine Kursdatenbank verifizieren (bisher aus dem Gedächtnis).
- Altman- und Pichai-Zitat gegen die Originalquelle prüfen (Wortlaut der Übersetzung ist sinngemäß gekennzeichnet).
- Headline-Nachbauten (Quartz, Fortune, NYT) sind Zitate im Sinne von § 51 UrhG nur mit Einordnung und Quellenangabe; für eine Veröffentlichung juristisch prüfen.
