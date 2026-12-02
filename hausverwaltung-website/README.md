# Hausverwaltungswebsite

Recherche, wie die Website einer neu gegründeten Hausverwaltung aussehen kann (Solo-Start, später 2–4 Akquise-Mitarbeiter), mit Kurzfassung für den Gründer und einer statischen Website. Stand 01.12.2026. Liefervorhaben und Ausnahme von der Sandbox-Regel (siehe Root-`README.md`).

## Inhalt

```text
hausverwaltung-website/
├── research_notes/
│   ├── …/             5 Recherche-Notizen mit Quellen (Website-Aufbau)
│   └── nischen-webdesigner-referenzen.md  Nischen-Webdesigner und ihre Referenzen (02.12.2026)
├── reports/           Bericht, Kurzfassung, Nachprüfung (.md) und HTML-Quellen der Claude-Seite
├── tools/             build_report_html.py, build_site.py
└── site/              fertige Website für Cloudflare Pages
```

Live: <https://hausverwaltung-ideen.pages.dev> (Kurzfassung) und `/bericht` (ausführlicher Bericht). Die Website ist `noindex` und hat kein Impressum, weil sie nur per Link geteilt wird.

## Ausführung

Aus dem Repository-Root:

```text
Bericht.md + nachpruefung.md ──► build_report_html.py ──► reports/hausverwaltungswebsite-bericht.html
reports/kurzfassung.html + Bericht-HTML ──► build_site.py ──► site/ ──► wrangler pages deploy
```

1. Berichtsseite: `uv run --no-project --with 'markdown==3.7' python hausverwaltung-website/tools/build_report_html.py "hausverwaltung-website/reports/Hausverwaltungswebsite Aufbau und Umfang.md" hausverwaltung-website/reports/nachpruefung.md hausverwaltung-website/reports/hausverwaltungswebsite-bericht.html`
2. Website: `python3 hausverwaltung-website/tools/build_site.py hausverwaltung-website/reports hausverwaltung-website/site`
3. Deploy: `npx wrangler pages deploy hausverwaltung-website/site --project-name hausverwaltung-ideen --branch main` (Cloudflare-Login nötig)

Die Startseite entsteht aus `reports/kurzfassung.html`; Änderungen an der Kurzfassung dort und in `reports/kurzfassung.md` vornehmen.

## Dependencies (Abhängigkeiten)

- Python 3; `build_site.py` nutzt nur die Standardbibliothek und lädt die Schriften Source Sans 3 und Source Serif 4 von Google Fonts herunter (SIL Open Font License).
- `markdown` 3.7 nur für `build_report_html.py`, temporär über `uv`, nicht in der Root-`.venv/`.
- Wrangler über `npx` für den Deploy.
