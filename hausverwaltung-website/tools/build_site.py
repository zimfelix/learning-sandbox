"""Build the static Cloudflare Pages site from the published artifact HTML files.

Usage (from the repository root):
  python3 hausverwaltung-website/tools/build_site.py hausverwaltung-website/reports hausverwaltung-website/site
Self-hosts the Google fonts (latin subset), turns both pages into full documents,
marks everything noindex and writes _headers, 404.html and favicon.svg.
Deploy afterwards:
  npx wrangler pages deploy hausverwaltung-website/site --project-name hausverwaltung-ideen --branch main
"""
import re
import sys
import urllib.request
from pathlib import Path

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0 Safari/537.36")
FONTS_CSS = ("https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400"
             "&family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap")
MONO = '--font-mono: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;'
DESCRIPTION = ("Ideen, Startumfang, Pflichtangaben und offene Fragen für die Website "
               "einer neu gegründeten Hausverwaltung.")
HEAD = """<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/fonts/fonts.css">
"""
BASE_CSS = "*, *::before, *::after { box-sizing: border-box; }\nbody { margin: 0; }\n"
HEADERS = """/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; script-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'

/fonts/*
  Cache-Control: public, max-age=31536000, immutable
"""
FAVICON = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
           '<rect width="32" height="32" rx="6" fill="#1d6a60"/>'
           '<path d="M8 16 16 9l8 7v8h-5v-5h-6v5H8z" fill="#fff"/></svg>\n')
NOT_FOUND = HEAD.format(title="Seite nicht gefunden", description=DESCRIPTION) + """<style>
body { margin: 0; background: #f4f6f5; color: #17201e; font-family: "Source Sans 3", system-ui, sans-serif; }
@media (prefers-color-scheme: dark) { body { background: #121816; color: #e4ebe8; } a { color: #6cc2b4; } }
main { max-width: 640px; margin: 0 auto; padding: 4rem max(16px, env(safe-area-inset-left, 0px)); }
a { color: #1d6a60; font-weight: 600; }
</style>
</head>
<body>
<main><h1>Seite nicht gefunden</h1><p><a href="/">Zur Kurzfassung</a></p></main>
</body>
</html>
"""


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()


def build_fonts(font_dir):
    css = fetch(FONTS_CSS).decode()
    blocks = re.findall(r"/\* latin \*/\s*(@font-face \{.*?\})", css, flags=re.S)
    assert blocks, "no latin @font-face blocks in Google Fonts response"
    names, out = {}, []
    for block in blocks:
        url = re.search(r"url\((https://fonts\.gstatic\.com/[^)]+\.woff2)\)", block).group(1)
        if url not in names:
            family = re.search(r"font-family: '([^']+)'", block).group(1).lower().replace(" ", "-")
            style = re.search(r"font-style: (\w+)", block).group(1)
            names[url] = f"{family}-{style}-{len(names) + 1}.woff2"
            (font_dir / names[url]).write_bytes(fetch(url))
        out.append(block.replace(url, names[url]))
    (font_dir / "fonts.css").write_text("\n".join(out) + "\n", encoding="utf-8")
    return len(names), len(blocks)


def strip_artifact_head(html):
    html = re.sub(r'<link rel="preconnect"[^>]*>\n?', "", html)
    html = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>\n?', "", html)
    return re.sub(r'<meta name="claude:viewport-fit-sides"[^>]*>\n?', "", html)


def build_index(source):
    html = strip_artifact_head(source)
    style = re.search(r"<style>.*?</style>", html, flags=re.S).group(0)
    body = html.split("</style>", 1)[1].strip()
    assert 'href="bericht.html"' in body, "link to the report is missing"
    body = body.replace('href="bericht.html"', 'href="/bericht"')
    style = style.replace("<style>", "<style>\n" + BASE_CSS, 1)
    head = HEAD.format(title="Ideen für eine Hausverwaltungswebsite", description=DESCRIPTION)
    return head + style + "\n</head>\n<body>\n" + body + "\n</body>\n</html>\n"


def build_report(source):
    html = strip_artifact_head(source)
    title_end = html.index("</title>") + len("</title>\n")
    head = HEAD.format(title="Bericht · Ideen für eine Hausverwaltungswebsite", description=DESCRIPTION)
    html = re.sub(r"--font-mono: [^;]+;", MONO, head + html[title_end:], count=1)
    assert 'href="index.html"' in html, "back link is missing"
    return html.replace('href="index.html"', 'href="/"')


def write(path, text):
    path.write_text(text, encoding="utf-8")


def main():
    reports, site = Path(sys.argv[1]), Path(sys.argv[2])
    fonts = site / "fonts"
    fonts.mkdir(parents=True, exist_ok=True)
    files, blocks = build_fonts(fonts)
    write(site / "index.html", build_index((reports / "kurzfassung.html").read_text(encoding="utf-8")))
    report = (reports / "hausverwaltungswebsite-bericht.html").read_text(encoding="utf-8")
    write(site / "bericht.html", build_report(report))
    write(site / "404.html", NOT_FOUND)
    write(site / "_headers", HEADERS)
    write(site / "favicon.svg", FAVICON)
    print(f"site built in {site}: {files} font files for {blocks} @font-face rules")


if __name__ == "__main__":
    main()
