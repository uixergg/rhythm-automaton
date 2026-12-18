# Rhythm Automaton

Ein Rhythmusspiel im Stil von osu! für den Informatikunterricht (Oberstufe, endliche Automaten und formale Sprachen).

**So funktioniert ein Level:**
- Das Alphabet ist {0, 1}. Jede getroffene Note ist ein Bit.
- Ein Level besteht aus vielen kleinen Automaten (DEA) hintereinander. Jeder Automat liest **genau 8 Bits**, also ein ASCII-Zeichen.
- Nach dem 8. Bit wird geprüft, ob der Automat in einem Endzustand steht. Dann wird das Byte dekodiert (z. B. `01001000 = 72 → H`), und per ε-Übergang kommt der nächste Automat.
- Bei zwei Kreisen gleichzeitig (0 und 1) entscheidet man, welches Bit gelesen wird. Der Generator legt diese Stellen so, dass **genau eine** Wahl vom Automaten akzeptiert wird – und die ergibt den richtigen Buchstaben.
- Am Ende steht ein deutsches Lösungswort, z. B. `HALLO` oder `ENDLICHE AUTOMATEN`.

## Starten

`index.html` im Browser öffnen (Chrome, Edge, Firefox oder Safari). Es gibt keine Installation und keinen Server, und alles steckt in dieser einen Datei.
Die Musik erzeugt das Spiel selbst.

| Eingabe | Wirkung |
|---|---|
| Maus zielen + Klick oder Taste **Y** / **X** | Note treffen (Tasten in den Einstellungen änderbar) |
| Taste **0** / **1** | das Bit direkt wählen (trifft die passende Note, hält auch Slider) |
| Tablet: Note antippen oder Knopf **0** / **1** | wie oben; die Knöpfe erscheinen bei Touch automatisch |
| Gedrückt halten und der Kugel folgen | Slider |
| Escape | Pause (Fortsetzen, Neustart, Übergangstabelle, Menü) |
| Leertaste | Vorbereitung überspringen |

## Level

| Level | Lösungswort | Automaten |
|---|---|---|
| 0-1 Nur Rhythmus | HALLO | keiner – nur Bits sammeln |
| 0-2 Gerade oder ungerade | GUTEN TAG | gerade / ungerade Anzahl Einsen |
| 0-3 Das letzte Bit | ENDE GUT | endet auf 0 / 1, Anzahl Nullen gerade / ungerade |
| 1-1 Rest beim Teilen durch 3 | ZUSTAENDE | Binärzahl mod 3 |
| 1-2 Endungen | EINGABEBAND | endet auf 00 / 01 / 10 / 11, Parität |
| 1-3 Teilwörter | ENDLICHE AUTOMATEN | enthält 00 / 11 oder nicht, Endungen |
| 1-4 Zählen | FORMALE SPRACHEN | Anzahl Einsen mod 3, Binärzahl mod 3, Parität |
| 1-5 Boss | INFORMATIK IST TOLL | alles aus Welt 1 |
| 1-H1 (Hard) | ALPHABET UND WORT | Binärzahl mod 5, Endungen mit 3 Bits |
| 1-H2 (Hard) | REGULAERE SPRACHEN | Teilwörter und Endungen mit 3 Bits |

Easy-Level haben eine Entscheidung pro Buchstabe (das letzte Bit), Normal bis zu zwei, Hard bis zu drei.

## Rang

| Rang | Bedingung |
|---|---|
| SS | alle Buchstaben richtig, 100 % Genauigkeit, kein Logikfehler |
| S | alle Buchstaben richtig, ≥ 95 %, kein Logikfehler |
| A | ≥ 90 % der Buchstaben richtig und ≥ 90 % Genauigkeit |
| B | ≥ 75 % der Buchstaben richtig und ≥ 80 % Genauigkeit |
| C | sonst |
| D | Lebensleiste leer |

Ein Buchstabe ist richtig, wenn alle 8 Bits gelesen wurden (kein Miss, kein Logikfehler) und der Automat in einem Endzustand steht.

## Tests

```bash
node tests/kern.test.js
```

Die Tests prüfen Folgendes:
- „Durch 3 teilbar“ akzeptiert `110` und lehnt `111` ab; ASCII-Kodierung hin und zurück.
- Jeder Automat im Katalog erkennt genau seine Sprache (alle Wörter bis Länge 8) und ist minimal.
- Für jedes Level: Perfektes Spiel ergibt das Lösungswort, jede Entscheidung ist eindeutig, 8 Bits pro Buchstabe, alles liegt im Taktraster, jeder Automatenwechsel liegt auf einem Taktanfang, Länge 35–95 s, höchstens 25 % Abstand zwischen benachbarten Noten.

Dieselben Tests laufen beim Start im Browser und stehen in der Konsole.

## Eigene Level

1. Eine JSON-Datei schreiben. Als Vorlage dient [`beispiele/beispiel-eigenes-level.json`](beispiele/beispiel-eigenes-level.json).
2. Im Spiel unter **Spielen → Eigene Beatmap laden …** die Datei wählen. Optional wählt man im selben Dialog zusätzlich eine Audiodatei.
3. Das Level erscheint unter „Eigene Beatmaps“ und bleibt im Browser gespeichert. Mit ✕ entfernt man es wieder.

Noten und Musik erzeugt das Spiel selbst; man gibt nur das Wort und die Automaten an:

```json
{ "titel": "Mein Level", "thema": "Rest durch 3", "wort": "INFO", "bpm": 120, "sterne": 3, "seed": 42,
  "automaten": ["rest3", "endet2"] }
```

| Feld | Bedeutung |
|---|---|
| `titel`, `thema` | Anzeige in der Levelauswahl |
| `wort` | Lösungswort, nur ASCII (höchstens 40 Zeichen). Umlaute umschreiben: Ä → AE, ß → SS. |
| `bpm`, `offsetMs` | Tempo und Zeitpunkt des ersten Schlags |
| `sterne` | 1–2 Easy, 3 Normal, 4 Hard, 5 Insane: Trefferfenster, Vorlauf, Rhythmus und Anzahl der Entscheidungen |
| `seed` | legt Noten und Musik fest; gleicher seed bedeutet gleiche Karte |
| `automaten` | Liste aus Familien, einzelnen Automaten oder eigenen DEA-Objekten (siehe unten). Fehlt sie, nimmt das Spiel eine passende Auswahl für die Stufe. |
| `nurRhythmus` | `true`: kein Automat, nur Bits sammeln |
| `vorlaufMs` | optional: wie lange der Annäherungsring vor der Note zu sehen ist |
| `audio` | optional: Name oder Adresse einer Audiodatei. Ohne Datei läuft die eingebaute Musik. |

**Familien:** `paritaet1`, `paritaet0`, `eins3`, `rest3`, `rest5`, `endet1`, `endet2`, `endet3`, `teilwort2`, `teilwort3`.
Einzelne Automaten heißen z. B. `rest3_0`, `endet_10`, `enthaelt_11`, `ohne_101`, `gerade1`.

**Eigener DEA:** `{ "typ": "DEA", "alphabet": ["0","1"], "sprache": "…", "formal": "…", "zustaende": [{ "id": "q0", "x": 0.2, "y": 0.5, "beschriftung": "…" }, …], "start": "q0", "endzustaende": […], "uebergaenge": [{ "von": "q0", "zeichen": "0", "nach": "q1" }, …] }`.
Die Zustandspositionen `x`, `y` sind relativ (0 bis 1) im Automatenpanel. Fehlende Übergänge führen in den Fehlerzustand.

Für jeden Buchstaben wählt der Generator einen Automaten aus der Liste, der das Byte akzeptiert und eine eindeutige Entscheidung erlaubt. Gibt es keinen, meldet das Spiel beim Laden, welcher Buchstabe nicht passt.

## Entscheidungen bei Unklarheiten

Wo die Beschreibung unklar oder widersprüchlich war, steht die Entscheidung als Kommentar am Anfang von `index.html`. Die wichtigsten sind:
- Ein Automat pro Buchstabe statt einer pro Song – sonst bleibt man z. B. bei „enthält 11“ nach dem Treffer im Endzustand hängen.
- Die Trefferfenster richten sich nach der Schwierigkeit.
- „Okay“ gibt +1 % Leben, ein akzeptierter Buchstabe +5 %.
- Logikfehler senken die Genauigkeit nicht.
- Die Insane-Karte „Kettenreaktion“ (mit Spinnern) folgt mit einer späteren Stufe.
