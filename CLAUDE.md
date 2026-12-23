# Burgund entdecken

Deutschsprachige Webseite, die Weine, Spezialitäten und die Region Burgund in Deutschland bekannt macht. Startpunkt sind die Weine mit einem Sommelier-Werkzeug.

## Zusammenarbeit

- Charles, der Betreiber, ist kein Entwickler. Antworte auf Deutsch, erkläre Fachbegriffe kurz und nenne bei Handgriffen jeden Klick.
- Kläre Umfang und Technik, bevor du groß umbaust. Schlage eine Lösung vor und begründe sie in einfachen Worten.
- Arbeite in kleinen Schritten. Zeige nach jedem Schritt eine lokale Vorschau.
- `main` ist die Live-Seite. Entwickle in einem eigenen Branch und veröffentliche erst nach seinem ausdrücklichen Ja.

## Stand (23. Dezember 2026)

- Die Seite besteht aus getrennten Dateien ohne Framework und ohne Build. Sie braucht einen Webserver, weil sie die Inhalte aus `seite/daten/` nachlädt. Per Doppelklick geht nur `vorschau.html`. Repository: `Charlesjouanique/meinburgund`. GitHub Pages veröffentlicht jeden Push auf `main` unter https://charlesjouanique.github.io/meinburgund/ (Ablauf in `.github/workflows/pages.yml`). Die Cloudflare-Adresse meinburgund.charlesjouanique.workers.dev verlangt noch eine Anmeldung und wird nicht genutzt. Charles hat am 23. Dezember 2026 entschieden, dass sie ohne Passwort für alle mit der Adresse offen ist, um Rückmeldungen zu sammeln. Auch das Repository ist öffentlich.
- Schriften (EB Garamond 500, Source Sans 3 400/500/700) liegen in `seite/schriften/`. Keine Google-Server einbinden.
- Navigation per URL-Hash, Auswahl wird unter `burgund1` in localStorage gespeichert.

| Pfad | Inhalt |
|---|---|
| `seite/` | Alles, was Besucher laden können. Nichts Internes hier ablegen |
| `seite/index.html` | Grundgerüst mit Fußzeile |
| `seite/app.js` | Programm |
| `seite/style.css`, `seite/schriften/` | Gestaltung und Schriften |
| `seite/daten/*.json` | Alle Inhalte |
| `wrangler.jsonc` | Einstellungen für Cloudflare, derzeit ungenutzt |
| `werkzeug/vorschau.py` | Baut `vorschau.html`, die ganze Seite in einer Datei (nicht im Repository) |
| `vorlagen/` | Zwei frühere Prototypen, nur lokal bei Charles, nicht im Repository (siehe Regeln) |

Inhalte nur in den JSON-Dateien pflegen. Lokal ansehen: `python3 -m http.server -d seite` im Hauptordner starten und `http://localhost:8000` öffnen. Für Charles: `python3 werkzeug/vorschau.py` ausführen und ihm `vorschau.html` geben.

## Bereiche

| Adresse | Inhalt |
|---|---|
| `#start` | Gerichtsuche, „Was trinkst du sonst gern?“, fünf Gebiete mit Karte, Einstiegsfragen |
| `#sommelier` | Gericht plus bis zu fünf Wünsche (Farbe, Budget, Stil, Anlass, Mut) und Freitext, ergibt drei Flaschen mit Begründung |
| `#winzer`, `#winzer-<id>` | 590 Winzer, filterbar |
| `#weine`, `#wein-<id>` | 681 Weine, filterbar |
| `#gebiet`, `#app-<id>` | Karte mit 121 Gemeinden, 99 Appellationen |
| `#jahrgaenge` | 2015 bis 2025 |
| `#wissen` | Terroir, Klima, Reben, Etikett, Keller, Vergleich mit deutschen Weinen, Genuss, Küche, Geschichte, Glossar, Quellen |

## Datenformat

Listen ohne Schlüssel haben eine feste Reihenfolge.

- `wein`: id, Name, Jahrgang (Text, kann leer sein), Winzer, Farbe, Richtpreis in Euro, Inhalt in cl, Appellation, Gebiet, Rang, Rebe
- `app`: id, `n` Name, `v` Gebiet, `k` Rang, `g` Reben, `p` Profil je Farbe, `o` Gemeinden, `s` Aussprache, `j` Trinkfenster in Jahren nach der Lese [von, bis], `t` Text, `e` Essen, `pc` hat Premiers Crus
- `winzer`: id, `n` Name, `o` Ort, `m` Michelin (`1` bis `3` Trauben, `A` Auswahl, leer), `t` Text, `s` Sortierbuchstabe. Einträge aus unabhängigen Quellen haben zusätzlich `v` Gebiet, `q` Quellen als [Titel, Link] und teils `a` belegte Appellationen. Sie dürfen ohne Weine erscheinen
- `jahre`: Jahr, Note Rot, Note Weiß (je 1 bis 5), Kurzurteil, Text Rot, Text Weiß, Trinkhinweis
- `gerichte`: id, Name, Suchwörter, passende Farben (beste zuerst), Zielprofil Weiß, Zielprofil Rot, Begründung Weiß, Begründung Rot, Warnhinweis
- `vergleich`: deutscher Wein, Appellation, Begründung
- `reben`: Name, Anteil in Prozent, Text
- `kueche`, `geschichte`, `glossar`, `quellen`: Begriff, Text oder Link
- `karte`: `dep` Umrisse der Départements, `com` Gemeinde mit SVG-Pfad und Mittelpunkt, `city` Orientierungsorte

Farben: `w` weiß, `r` rot, `o` rosé, `s` Schaumwein. Profil: [Frische, Körper, dritter Wert] von 1 bis 5. Der dritte Wert ist bei Rot Gerbstoff, bei Weiß Holz, sonst Fülle.

## Sommelier

- `rang()` bewertet Weine nach festen Regeln, `regel()` schreibt daraus den Text. Das läuft ohne KI und muss als Rückfallebene erhalten bleiben.
- Die KI-Variante in `frage()` nutzt `window.claude`. Das gibt es nur innerhalb von Claude, auf der veröffentlichten Seite läuft deshalb immer die Regel-Variante.
- Echte KI braucht eine kleine Serverfunktion, die den API-Schlüssel geheim hält, dazu Anfragelimit und Kostenobergrenze. GitHub Pages kann das nicht, Cloudflare Workers schon. Schlüssel nie in Browsercode oder Repository.
- Bewährt: Die Regeln treffen eine Vorauswahl von bis zu 45 Weinen, die KI wählt nur daraus. Antworten werden gegen die IDs geprüft. Der Prompt steht in `frage()`.

## Gestaltung

- Weinrot `#7a1730`, Gold `#f0b83a`, Ziegelgrün `#2f6b4a`, Ziegelrot `#c4442f`, Dunkel `#2a1015`. Hell- und Dunkelmodus über `light-dark()`.
- Erkennungszeichen: Band aus bunt glasierten Dachziegeln (`dach()`) und gezeichneter Weinberghang mit den Lagenstufen (`hang()`). Beides behalten, sofern Charles nichts anderes will.
- Überschriften EB Garamond, Text Source Sans 3. Ecken 6 px, Bedienelemente mindestens 44 px hoch.
- Ton: per Du, freundlich, konkret, für Einsteiger ohne Burgund-Wissen. Zahlen und Preise in deutscher Schreibweise.
- Muss ab 360 px Breite, per Tastatur und mit reduzierter Bewegung funktionieren.

## Regeln und offene Punkte

- Weinnamen, Winzer, Jahrgänge und Preisbasis stammen aus einem Händlersortiment (Stand 22. Dezember 2026, unvollständig). Der Händler wird auf Wunsch von Charles nirgends im Repository genannt. Nichts Falsches zur Herkunft schreiben. Vor dem Ausbau dieser Daten nachfragen, keine weiteren abrufen.
- Preise immer als unverbindliche Richtpreise kennzeichnen, nie als Angebot.
- `vorlagen/` nie veröffentlichen. Die Weinkarten-Vorlage enthält genaue Händlerpreise und ist als privat gekennzeichnet. Der Ordner steht in `.gitignore`.
- Texte nennen einen „KI-Sommelier“, obwohl öffentlich keine KI läuft.
- Impressum und Datenschutzerklärung fehlen. Angaben von Charles erfragen, nichts erfinden.
- Winzertexte, Geschmacksprofile, Aussprache und Trinkfenster sind fachlich ungeprüft. Nicht als geprüft darstellen.
- Von 590 Winzern haben 98 einen Text und 190 erfasste Weine, bei 29 fehlt der Ort. Die übrigen kamen am 23. Dezember 2026 aus unabhängigen Quellen dazu, die je Eintrag genannt sind.
- Keine Auszeichnungen, Preise oder Fakten über Winzer erfinden. Neue Fakten mit Quelle in `seite/daten/quellen.json`.
- Verkauf ist nicht vorgesehen.

## Ideen für den Ausbau

Vorschläge, noch nicht entschieden. Reihenfolge mit Charles klären.

1. Rechtliches und Fußzeile in Ordnung bringen
2. Daten, Logik und Styles trennen, damit die Seite wachsen kann (erledigt)
3. Eigene Adressen je Wein, Winzer und Appellation statt Hash, damit Google sie findet
4. Neue Bereiche für Spezialitäten, Rezepte und Reiseziele
5. Echter KI-Sommelier über eine Serverfunktion
6. Geschmacksregler aus `vorlagen/burgund-uebersetzer.html` übernehmen
7. Bereich für Gastronomie nach `vorlagen/burgund-weinkarte.html` (Speise- und Weinkarte prüfen, Lücken finden)
