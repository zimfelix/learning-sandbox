"""Build the detailed report page (bericht.html) from the Markdown research report.

Usage (from the repository root):
  uv run --no-project --with 'markdown==3.7' python hausverwaltung-website/tools/build_report_html.py \
    "hausverwaltung-website/reports/Hausverwaltungswebsite Aufbau und Umfang.md" \
    hausverwaltung-website/reports/nachpruefung.md \
    hausverwaltung-website/reports/hausverwaltungswebsite-bericht.html
Then rebuild the site with build_site.py.
"""
import html
import re
import sys

import markdown

TAGS = {"Ableitung": "ableitung", "Anbieter": "anbieter", "Snippet": "snippet",
        "Widerspruch": "widerspruch", "Berater": "berater"}

TEMPLATE = r"""<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Hausverwaltungswebsite Bericht</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap">
<style>
/* Layout: research document. Full-width hero, then sticky contents sidebar + reading column; tables scroll inside their own frame. */
:root { color-scheme: light; padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }
img { max-width: 100%; }
[hidden] { display: none !important; }
.back { margin: 0 0 1.5rem; font-size: .95rem; font-weight: 600; }
:root {
  --bg: #f4f6f5; --surface: #ffffff; --fg: #17201e; --muted: #59645f; --line: #d8dfdb;
  --accent: #1d6a60; --accent-soft: #e0eeea; --on-accent: #ffffff; --code-bg: #eef2f0;
  --amber-bg: #fbeed3; --amber-fg: #744800; --violet-bg: #ebe5f5; --violet-fg: #4d3878;
  --grey-bg: #e8ebea; --grey-fg: #45504c; --red-bg: #f9e1de; --red-fg: #8b2b20;
  --blue-bg: #e0eaf6; --blue-fg: #1e4c7c;
  --font-display: "Source Serif 4", Georgia, "Times New Roman", serif;
  --font-body: "Source Sans 3", "Segoe UI", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #121816; --surface: #1a2220; --fg: #e4ebe8; --muted: #9aa8a2; --line: #2e3a37;
    --accent: #6cc2b4; --accent-soft: #1d3531; --on-accent: #0f1715; --code-bg: #18201e;
    --amber-bg: #3a2d12; --amber-fg: #f2c977; --violet-bg: #2d2540; --violet-fg: #c9b6f0;
    --grey-bg: #262e2c; --grey-fg: #c2ccc8; --red-bg: #3d1f1b; --red-fg: #f0a59a;
    --blue-bg: #1b2d42; --blue-fg: #a6c8ef;
    color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --bg: #121816; --surface: #1a2220; --fg: #e4ebe8; --muted: #9aa8a2; --line: #2e3a37;
  --accent: #6cc2b4; --accent-soft: #1d3531; --on-accent: #0f1715; --code-bg: #18201e;
  --amber-bg: #3a2d12; --amber-fg: #f2c977; --violet-bg: #2d2540; --violet-fg: #c9b6f0;
  --grey-bg: #262e2c; --grey-fg: #c2ccc8; --red-bg: #3d1f1b; --red-fg: #f0a59a;
  --blue-bg: #1b2d42; --blue-fg: #a6c8ef;
  color-scheme: dark;
}
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
body { background: var(--bg); color: var(--fg); font-family: var(--font-body); font-size: 17px; line-height: 1.6; }
.page {
  max-width: 1240px; margin: 0 auto;
  padding-left: max(16px, env(safe-area-inset-left, 0px));
  padding-right: max(16px, env(safe-area-inset-right, 0px));
  padding-block: 2.5rem 4rem;
}
.hero { display: grid; gap: .9rem; padding-bottom: 2rem; border-bottom: 1px solid var(--line); }
.eyebrow { margin: 0; font-size: .78rem; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: var(--accent); }
h1 { margin: 0; font-family: var(--font-display); font-weight: 700; font-size: clamp(2rem, 4.6vw, 3.1rem); line-height: 1.1; letter-spacing: -.01em; text-wrap: balance; max-width: 22ch; }
.lede { margin: 0; font-size: 1.15rem; max-width: 62ch; }
.meta { margin: 0; color: var(--muted); font-size: .92rem; }
.facts { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; margin-top: 1rem; }
@media (min-width: 640px) { .facts { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.fact { border-top: 3px solid var(--accent); padding-top: .7rem; font-size: .92rem; color: var(--muted); }
.fact b { display: block; font-family: var(--font-display); font-size: 2rem; line-height: 1.15; color: var(--fg); font-variant-numeric: tabular-nums; }
.layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 3rem; margin-top: 2rem; }
@media (min-width: 1080px) { .layout { grid-template-columns: 240px minmax(0, 1fr); } }
.toc-side { display: none; }
@media (min-width: 1080px) { .toc-side { display: block; } .toc-mobile { display: none; } }
.toc-side nav { position: sticky; top: calc(env(safe-area-inset-top, 0px) + 1.5rem); max-height: calc(100vh - 3rem); overflow: auto; }
.toc-title { margin: 0 0 .6rem; font-size: .75rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.toc-list { list-style: none; margin: 0; padding: 0; display: grid; gap: .15rem; font-size: .9rem; line-height: 1.35; }
.toc-list a { display: block; padding: .35rem .6rem; border-radius: 6px; color: var(--fg); text-decoration: none; border-left: 2px solid transparent; }
.toc-list a:hover { background: var(--accent-soft); }
.toc-list a.own { color: var(--accent); font-weight: 600; }
.toc-mobile { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: .75rem 1rem; }
.toc-mobile summary { cursor: pointer; font-weight: 700; }
.toc-mobile .toc-list { margin-top: .6rem; }
main { min-width: 0; }
main > p, main li, .prose p { max-width: 72ch; }
h2 { font-family: var(--font-display); font-weight: 700; font-size: 1.75rem; line-height: 1.2; text-wrap: balance; margin: 3.5rem 0 1rem; padding-top: 1.4rem; border-top: 1px solid var(--line); scroll-margin-top: 1rem; }
main > h2:first-child, main > section:first-child > h2 { margin-top: 0; border-top: 0; padding-top: 0; }
h3 { font-size: 1.1rem; font-weight: 700; margin: 2.2rem 0 .7rem; text-wrap: balance; }
a { color: var(--accent); text-decoration-thickness: 1px; text-underline-offset: 2px; }
a:focus-visible, summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 4px; }
strong { font-weight: 700; }
code { font-family: var(--font-mono); font-size: .86em; background: var(--code-bg); padding: .05em .3em; border-radius: 4px; }
pre { margin: 1.25rem 0; background: var(--code-bg); border: 1px solid var(--line); border-radius: 8px; padding: 1rem 1.1rem; overflow-x: auto; font-family: var(--font-mono); font-size: .8rem; line-height: 1.5; }
pre code { background: none; padding: 0; font-size: inherit; }
.table-wrap { overflow-x: auto; margin: 1.25rem 0; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }
table { border-collapse: collapse; width: 100%; min-width: 640px; font-size: .92rem; line-height: 1.45; }
th, td { text-align: left; vertical-align: top; padding: .6rem .8rem; border-bottom: 1px solid var(--line); }
th { background: var(--accent-soft); font-size: .8rem; font-weight: 700; letter-spacing: .02em; }
tr:last-child td { border-bottom: 0; }
td:first-child { font-variant-numeric: tabular-nums; }
.tag { display: inline-block; padding: .02rem .5rem; border-radius: 999px; font-size: .72rem; font-weight: 700; letter-spacing: .02em; white-space: nowrap; vertical-align: .1em; }
.tag-ableitung { background: var(--amber-bg); color: var(--amber-fg); }
.tag-anbieter { background: var(--violet-bg); color: var(--violet-fg); }
.tag-snippet { background: var(--grey-bg); color: var(--grey-fg); }
.tag-widerspruch { background: var(--red-bg); color: var(--red-fg); }
.tag-berater { background: var(--blue-bg); color: var(--blue-fg); }
.status { display: inline-grid; place-items: center; min-width: 1.7rem; height: 1.7rem; padding: 0 .35rem; border-radius: 5px; font-weight: 700; font-size: .8rem; }
.status-p { background: var(--accent); color: var(--on-accent); }
.status-b { background: var(--amber-bg); color: var(--amber-fg); }
.status-e { background: var(--grey-bg); color: var(--grey-fg); }
.status-note { display: block; margin-top: .2rem; font-size: .8rem; color: var(--muted); }
.note { background: var(--accent-soft); border-radius: 8px; padding: .8rem 1rem; max-width: 72ch; }
.directions { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; margin: 1rem 0; }
@media (min-width: 680px) { .directions { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.direction { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 1.1rem 1.2rem; display: grid; gap: .6rem; align-content: start; }
.direction-head { display: flex; gap: .7rem; align-items: baseline; }
.direction-head span { font-family: var(--font-display); font-size: 1.6rem; font-weight: 700; color: var(--accent); line-height: 1; }
.direction-head h4 { margin: 0; font-size: 1.05rem; line-height: 1.3; }
.direction dl { margin: 0; display: grid; gap: .45rem; font-size: .93rem; }
.direction dt { font-size: .72rem; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; color: var(--muted); }
.direction dd { margin: 0; }
footer { margin-top: 4rem; padding-top: 1.25rem; border-top: 1px solid var(--line); color: var(--muted); font-size: .88rem; }
</style>
</head>
<body>
<div class="page">
<p class="back"><a href="index.html">← Zur Kurzfassung</a></p>
<header class="hero">
  <p class="eyebrow">Hausverwaltungswebsite · Recherchebericht</p>
  <h1>{{THESIS}}</h1>
  <p class="lede">Wie eine neu gegründete Hausverwaltung ihre Website aufbauen kann: vom Solo-Start bis zum Team mit 2–4 Akquise-Mitarbeitern, im Vergleich mit großen Verwaltungen, mit Rechtscheckliste und Technikkosten.</p>
  <p class="meta">Stand 01.12.2026 · Deutschland · WEG-, Miet- und Sondereigentumsverwaltung · keine Rechtsberatung</p>
  <div class="facts">
    <div class="fact"><b>45,9 %</b>der Verwaltungen lehnen mehr als die Hälfte der WEG-Anfragen ab oder machen ein Gegenangebot (VDIV-Branchenbarometer 2026)</div>
    <div class="fact"><b>9 Seiten</b>reichen zum Start: lange Startseite plus acht Unterseiten</div>
    <div class="fact"><b>31,77 €</b>geplante WEG-Vergütung 2026, netto pro Einheit und Monat (VDIV)</div>
  </div>
</header>

<div class="layout">
<aside class="toc-side"><nav aria-label="Inhalt"><p class="toc-title">Inhalt</p>{{TOC}}</nav></aside>
<main>
<details class="toc-mobile"><summary>Inhalt</summary>{{TOC}}</details>

<section id="ideen">
<h2>Ideen auf einen Blick</h2>
<p class="note">Die Ideen in diesem Abschnitt sind Schlussfolgerungen aus der Recherche <span class="tag tag-ableitung">Ableitung</span>, keine belegten Fakten. Welche passt, hängt von den Antworten auf die Rückfragen im nächsten Abschnitt ab.</p>

<h3>Kernidee: Die Website filtert, statt Masse zu erzeugen</h3>
<p>Viele Verwaltungen sind überlastet und lehnen Anfragen ab. Eigentümer suchen also aktiv nach einem Verwalter. Die Website muss deshalb klar sagen, welche Objekte in welcher Region übernommen werden, und Vertrauen mit prüfbaren Nachweisen belegen. Reichweite ist zweitrangig.</p>

<h3>Vier mögliche Richtungen</h3>
<div class="directions">
  <article class="direction">
    <div class="direction-head"><span>A</span><h4>Kleine WEGs in der Region</h4></div>
    <dl>
      <dt>Zielgruppe</dt><dd>Verwaltungsbeirat und Eigentümerversammlung</dd>
      <dt>Schwerpunkt der Website</dt><dd>Seite zum Verwalterwechsel, Zertifizierung nach § 26a WEG, Unterlagen für die Versammlung</dd>
      <dt>Hintergrund</dt><dd>21 % der Verwaltungen nehmen nur noch Objekte ab etwa 16 Einheiten an; viele wollen kleinere Objekte abgeben.</dd>
    </dl>
  </article>
  <article class="direction">
    <div class="direction-head"><span>B</span><h4>Kapitalanleger und kleine Mietshäuser</h4></div>
    <dl>
      <dt>Zielgruppe</dt><dd>Einzelentscheider: Eigentümer vermieteter Wohnungen (SEV) und Vermieter von Mehrfamilienhäusern</dd>
      <dt>Schwerpunkt der Website</dt><dd>Leistungen der Miet- und Sondereigentumsverwaltung, Preisrahmen, Kontakte über Makler und lokale Suche</dd>
      <dt>Achtung</dt><dd>Die Zertifizierung nach § 26a WEG ist hier kein Verkaufsargument.</dd>
    </dl>
  </article>
  <article class="direction">
    <div class="direction-head"><span>C</span><h4>Kombination aus A und B</h4></div>
    <dl>
      <dt>Idee</dt><dd>Kleine WEGs, die die Großen abgeben, plus Sondereigentumsverwaltung für deren Kapitalanleger, in einem festen Radius um das Büro. Im Bericht als Ausgangsbasis vorgeschlagen.</dd>
      <dt>Achtung</dt><dd>Wirtschaftlichkeit vorher durchrechnen: Eine WEG mit 20 Einheiten bringt bei 31,77 € rund 7.600 € Vergütung im Jahr.</dd>
    </dl>
  </article>
  <article class="direction">
    <div class="direction-head"><span>D</span><h4>Neubau-WEGs über Bauträger</h4></div>
    <dl>
      <dt>Zielgruppe</dt><dd>Bauträger, die für eine neue WEG den ersten Verwalter bestellen (höchstens 3 Jahre)</dd>
      <dt>Schwerpunkt der Website</dt><dd>Partnerseite für Bauträger und Makler mit Ablauf der Übergabe</dd>
      <dt>Passt zu</dt><dd>späteren Akquise-Mitarbeitern, die Kontakte zu Bauträgern pflegen</dd>
    </dl>
  </article>
</div>

<h3>Grundgerüst für jede Richtung</h3>
<ul>
  <li>Startseite mit klarer Ansage, für wen und wo verwaltet wird, mit Leistungen, Nachweisen und einem echten Foto des Inhabers</li>
  <li>Unterseiten: WEG-Verwaltung, Miet- und Sondereigentumsverwaltung, Verwalterwechsel, Über mich, FAQ, Kontakt, Impressum, Datenschutz</li>
  <li>Anfrageformular in drei Schritten: Anliegen, Objekt mit Anzahl der Einheiten und PLZ, Kontaktdaten</li>
  <li>Google-Unternehmensprofil am echten Bürostandort</li>
</ul>

<h3>Ideen, um sich abzuheben</h3>
<div class="table-wrap"><table>
<thead><tr><th>Idee</th><th>Warum</th><th>Ab wann</th></tr></thead>
<tbody>
<tr><td>Preise offen zeigen, z. B. ab-Preis pro Einheit (gegenüber Verbrauchern brutto)</td><td>Kein klassischer Großverwalter zeigt Preise.</td><td>Phase 1, optional</td></tr>
<tr><td>Seite zum Verwalterwechsel mit Ablauf in 4 Schritten und Dauer</td><td>Häufigster Anlass für eine Anfrage; strukturierte Wechselformulare sind bei den Großen selten.</td><td>Phase 1</td></tr>
<tr><td>Feste Antwortzusage, z. B. innerhalb von 24 Stunden</td><td>Matera verspricht 48 Stunden; gute kleine Verwaltungen 24 Stunden.</td><td>Phase 1, wenn allein haltbar</td></tr>
<tr><td>Nachweis-Block: Erlaubnis nach § 34c GewO, zertifizierter Verwalter, Haftpflicht mit Deckungssumme, getrennte Konten</td><td>Ersetzt fehlende Referenzen; die Deckungssumme nennt kaum ein kleiner Anbieter.</td><td>Phase 1</td></tr>
<tr><td>Seite „Schaden melden“ mit Notfallnummern</td><td>Bei keinem der untersuchten großen Verwalter wurde eine Notdienstnummer gefunden.</td><td>ab dem ersten Mandat</td></tr>
<tr><td>Infopaket für den Beirat: Kostenvergleich, Wechselplan, Muster-Beschlussvorlage</td><td>Passt zum Entscheidungsweg einer WEG.</td><td>Phase 1–2</td></tr>
<tr><td>Teamseite, Weiterleitung der Anfragen an die zuständige Person, Partnerseite für Makler und Bauträger</td><td>Für 2–4 Akquise-Mitarbeiter.</td><td>Phase 3</td></tr>
</tbody></table></div>
</section>

<section id="rueckfragen">
<h2>Rückfragen an den Gründer</h2>
<p>Diese Antworten entscheiden, welche Richtung und welcher Umfang passen.</p>
<div class="table-wrap"><table>
<thead><tr><th>#</th><th>Frage</th><th>Entscheidet über</th></tr></thead>
<tbody>
<tr><td>1</td><td>Welche Objekte sollen verwaltet werden: Eigentümergemeinschaften, ganze Mietshäuser, einzelne Wohnungen für Kapitalanleger? Ab welcher und bis zu welcher Größe?</td><td>Richtung A–D, Leistungsseiten, Filter im Formular</td></tr>
<tr><td>2</td><td>In welcher Region bzw. in welchem Umkreis?</td><td>Einzugsgebiet, Ortsseiten, Google-Unternehmensprofil</td></tr>
<tr><td>3</td><td>Wie viele Einheiten lassen sich im ersten Jahr realistisch übernehmen?</td><td>Kapazitätsangabe, wie stark die Website filtern muss</td></tr>
<tr><td>4</td><td>Wie ist der Stand bei der Erlaubnis nach § 34c GewO, der Berufshaftpflicht und der Zertifizierung nach § 26a WEG (oder einer gleichgestellten Ausbildung)?</td><td>Impressum, Nachweis-Block, Startzeitpunkt</td></tr>
<tr><td>5</td><td>Sollen Preise auf der Website stehen?</td><td>Preisrahmen, Bruttopreise nach PAngV</td></tr>
<tr><td>6</td><td>Woher sollen die ersten Mandate kommen: Empfehlungen von Maklern, Bauträgern oder Bekannten, Google oder Akquise-Mitarbeiter? Was genau sollen die Mitarbeiter tun?</td><td>Kanäle, Partnerseite, Teamseite, CRM</td></tr>
<tr><td>7</td><td>Welche Verwaltungssoftware mit Kundenportal ist geplant?</td><td>Portal-Link, Schadensmeldung</td></tr>
<tr><td>8</td><td>Budget, Zeitplan, und wer pflegt die Seite später? Gibt es schon Name, Logo, Domain und Fotos?</td><td>Bauweg: Baukasten, WordPress oder Agentur</td></tr>
</tbody></table></div>
</section>

<div class="prose">
{{BODY}}
</div>

<footer>Recherche aus fünf Teilrecherchen: große und kleine Verwaltungen, Recht, Akquise, Technik. Stand 01.12.2026. Dieser Bericht ist keine Rechtsberatung; die als offen markierten Punkte sollten IHK, Anwalt oder Steuerberatung bestätigen.</footer>
</main>
</div>
</div>
</body>
</html>
"""

OWN_SECTIONS = []
FIRST_REPORT_SECTION = "## Begriffe und Abgrenzungen"


def convert(md_text, check_md):
    lines = md_text.split("\n")
    assert lines[0].startswith("# "), "report must start with an H1"
    thesis = lines[0][2:].strip()
    rest = "\n".join(lines[1:])
    assert FIRST_REPORT_SECTION in rest, "insertion point for the check section is missing"
    rest = rest.replace(FIRST_REPORT_SECTION, check_md.strip() + "\n\n" + FIRST_REPORT_SECTION, 1)
    body_md = "## Zusammenfassung\n" + rest
    body = markdown.markdown(body_md, extensions=["tables", "fenced_code", "toc"])
    return thesis, body


def decorate(body):
    tag_re = r"<strong>\[(" + "|".join(TAGS) + r")([^\]<]*)\]</strong>"
    body = re.sub(tag_re, lambda m: f'<span class="tag tag-{TAGS[m.group(1)]}">{m.group(1)}{m.group(2)}</span>', body)
    status_re = r"<td>(P|B|E)( \([^)]*\)| bei Datenzugriff)?</td>"
    body = re.sub(status_re, lambda m: (f'<td><span class="status status-{m.group(1).lower()}">{m.group(1)}</span>'
                                        + (f'<span class="status-note">{m.group(2).strip()}</span>' if m.group(2) else "")
                                        + "</td>"), body)
    body = body.replace("<table>", '<div class="table-wrap"><table>').replace("</table>", "</table></div>")
    body = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" target="_blank" rel="noopener"', body)
    return body


def build_toc(body):
    items = [f'<li><a class="own" href="#{i}">{t}</a></li>' for i, t in OWN_SECTIONS]
    for slug, text in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body):
        items.append(f'<li><a href="#{slug}">{re.sub(r"<[^>]+>", "", text)}</a></li>')
    return '<ol class="toc-list">' + "".join(items) + "</ol>"


def main():
    src, check, out = sys.argv[1], sys.argv[2], sys.argv[3]
    with open(src, encoding="utf-8") as f, open(check, encoding="utf-8") as g:
        thesis, body = convert(f.read(), g.read())
    body = decorate(body)
    template = re.sub(r'<section id="ideen">.*?</section>\s*<section id="rueckfragen">.*?</section>\s*', "",
                      TEMPLATE, flags=re.S)
    assert 'id="ideen"' not in template
    page = (template.replace("{{THESIS}}", html.escape(thesis))
            .replace("{{TOC}}", build_toc(body)).replace("{{BODY}}", body))
    with open(out, "w", encoding="utf-8") as f:
        f.write(page)
    print(f"wrote {out}: {len(page)} chars, {body.count('<table')} tables, {body.count('<pre')} diagrams")


if __name__ == "__main__":
    main()
