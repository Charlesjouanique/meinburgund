#!/usr/bin/env python3
"""Baut vorschau.html: die ganze Seite in einer Datei, zum Öffnen per Doppelklick.

Aufruf im Hauptordner: python3 werkzeug/vorschau.py
"""
import base64
import json
import re
from pathlib import Path

ORDNER = Path(__file__).resolve().parent.parent
SEITE = ORDNER / "seite"


def lies(name):
    return (SEITE / name).read_text(encoding="utf-8")


def ersetze(text, alt, neu):
    if text.count(alt) != 1:
        raise SystemExit(f"Nicht genau einmal in index.html gefunden: {alt}")
    return text.replace(alt, neu)


def schrift(treffer):
    daten = base64.b64encode((SEITE / treffer[1]).read_bytes()).decode()
    return f"url(data:font/woff2;base64,{daten})"


css = re.sub(r"""url\(['"]?(schriften/[^'")]+)['"]?\)""", schrift, lies("style.css"))
daten = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((SEITE / "daten").glob("*.json"))}
# "</" maskieren, damit kein Text das Skript vorzeitig beendet
inhalt = json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

html = lies("index.html")
html = ersetze(html, '<link rel="stylesheet" href="style.css" />', f"<style>{css}</style>")
html = ersetze(
    html,
    '<script type="module" src="app.js"></script>',
    f'<script>globalThis.BURGUND_DATEN={inhalt}</script>\n<script type="module">{lies("app.js")}</script>',
)
(ORDNER / "vorschau.html").write_text(html, encoding="utf-8")
print("vorschau.html ist fertig.")
