# Wörtle

Ein Wordle-Klon für 5-Buchstaben-Wörter auf Deutsch.

## Spielen

Öffne einfach `index.html` in deinem Browser – es wird kein Build-Schritt oder Server benötigt.

## Spielregeln

Errate das gesuchte 5-Buchstaben-Wort in 6 Versuchen. Nach jedem Versuch zeigen die Farben der Kacheln:

- 🟩 **Richtiger Buchstabe an der richtigen Stelle**
- 🟨 **Buchstabe im Wort enthalten, aber an der falschen Stelle**
- ⬛ **Buchstabe nicht im Wort enthalten**

Buchstaben werden über die eingeblendete Tastatur oder die echte Tastatur eingegeben und mit **OK**/Enter bestätigt.

## Projektstruktur

- `index.html` – Seitenstruktur und Markup
- `style.css` – Layout und Farben
- `script.js` – Spiellogik
- `words.js` – Wortliste (Lösungs- und Rate-Wörter)
