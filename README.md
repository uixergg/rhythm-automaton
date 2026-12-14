# Rhythm Automaton

Ein Rhythmusspiel im Stil von osu! für den Informatikunterricht (Oberstufe, endliche Automaten und formale Sprachen).
Man trifft Noten im Takt; jede getroffene Note ist ein Zeichen, das ein deterministischer endlicher Automat (DEA) live mitliest.
Am Ende des Songs heißt es „WORT AKZEPTIERT“ oder „WORT ABGELEHNT“.

**Stufe 1:** Welt 0 (Tutorial), Welt 1 (DEA) und die Hard-Karten 1-H1 und 1-H2.

## Starten

`index.html` im Browser öffnen (Chrome, Edge, Firefox oder Safari). Es gibt keine Installation und keinen Server, und alles steckt in dieser einen Datei.
Die Musik erzeugt das Spiel selbst. Auf dem Tablet tippt man die Noten an, Zeichen-Buttons erscheinen automatisch.

| Eingabe | Wirkung |
|---|---|
| Maus zielen + Klick oder Taste **Y** / **X** | Note treffen (Tasten in den Einstellungen änderbar) |
| Gedrückt halten und der Kugel folgen | Slider |
| Escape | Pause (Fortsetzen, Neustart, Übergangstabelle, Menü) |
| Leertaste | Vorbereitung überspringen |

## Tests

```bash
node tests/kern.test.js
```

Die Tests prüfen Folgendes:
- 1-1 akzeptiert „abba“ und lehnt „ab“ ab.
- 1-5 akzeptiert „110“ und lehnt „111“ ab.
- Jeder Automat erkennt genau seine Sprache (alle Wörter bis Länge 8).
- Jede erzeugte Karte ist lösbar, liegt im Taktraster, ist 60 bis 90 Sekunden lang und hat höchstens 25 % Abstand zwischen benachbarten Noten.

Dieselben Tests laufen beim Start im Browser und stehen in der Konsole.

## Eigene Beatmaps hinzufügen

1. Eine JSON-Datei schreiben. Als Vorlage dient [`beispiele/beispiel-1-1-handgemacht.json`](beispiele/beispiel-1-1-handgemacht.json).
2. Im Spiel unter **Spielen → Eigene Beatmap laden …** die Datei wählen. Optional wählt man im selben Dialog zusätzlich eine Audiodatei.
3. Die Beatmap erscheint unter „Eigene Beatmaps“ und bleibt im Browser gespeichert. Mit ✕ entfernt man sie wieder.

### Aufbau

```json
{
  "titel": "1-1 Gerade Anzahl b",
  "sprache": "Wörter mit gerader Anzahl b",
  "formal": "L = { w ∈ {a,b}* | Anzahl b in w ist gerade }",
  "bpm": 120,
  "offsetMs": 0,
  "sterne": 1,
  "vorlaufMs": 1000,
  "audio": null,
  "automat": {
    "typ": "DEA",
    "alphabet": ["a", "b"],
    "zustaende": [{ "id": "q0", "x": 0.3, "y": 0.5 }, { "id": "q1", "x": 0.7, "y": 0.5 }],
    "start": "q0",
    "endzustaende": ["q0"],
    "uebergaenge": [
      { "von": "q0", "zeichen": "a", "nach": "q0" },
      { "von": "q0", "zeichen": "b", "nach": "q1" },
      { "von": "q1", "zeichen": "a", "nach": "q1" },
      { "von": "q1", "zeichen": "b", "nach": "q0" }
    ]
  },
  "noten": [
    { "zeit": 2000, "typ": "kreis", "zeichen": "a", "x": 0.25, "y": 0.5 },
    { "zeit": 3000, "typ": "slider", "zeichen": "a", "x": 0.5, "y": 0.6,
      "bahn": [[0.5, 0.6], [0.7, 0.6]], "wiederholungen": 2, "dauerMs": 500 },
    { "zeit": 4000, "typ": "entscheidung", "optionen": [
      { "zeichen": "a", "x": 0.3, "y": 0.3 }, { "zeichen": "b", "x": 0.7, "y": 0.3 } ] }
  ]
}
```

| Feld | Bedeutung |
|---|---|
| `titel`, `sprache`, `formal` | Anzeige in der Levelauswahl und in der Aufgabenleiste |
| `bpm`, `offsetMs` | Tempo und Zeitpunkt des ersten Schlags. Alle Notenzeiten werden auf das Raster `offsetMs + n · 60000/bpm · unterteilung` gerundet, und Abweichungen stehen in der Konsole. |
| `sterne` | 1–2 Easy, 3 Normal, 4 Hard, 5 Insane. Die Stufe bestimmt Trefferfenster, Vorlauf und die Rasterfeinheit (ganze, halbe oder Viertelschläge). |
| `vorlaufMs` | optional: wie lange der Annäherungsring vor der Note zu sehen ist |
| `automat` | Zustandspositionen `x`, `y` sind relativ (0 bis 1) im Automatenpanel. Fehlende Übergänge führen in den Fehlerzustand. Ohne `automat` wird ein Zustand angelegt, der alles akzeptiert (reiner Rhythmus). |
| `noten` | `zeit` in ms ab Songbeginn, `x`, `y` relativ (0 bis 1) im Spielfeld |
| `kreis` | Pflichtnote mit einem `zeichen` |
| `entscheidung` | 2 oder 3 `optionen` zur selben Zeit; man trifft genau eine |
| `slider` | `bahn` = Liste von Punkten, `dauerMs` = Dauer **einer** Fahrt, `wiederholungen` = Anzahl der Fahrten. Gelesen wird beim Start und bei jeder Ankunft, also `1 + wiederholungen` Zeichen. |
| `generator` | `true` statt `noten`: Das Spiel erzeugt eine lösbare Notenfolge. Dazu gehören `laengeS` (Songlänge in Sekunden) und optional `seed`, `entscheidungen` (`"normal"`, `"ende"` oder `"keine"`) und `slider` (Anzahl). |
| `seed` | legt Musik und erzeugte Noten fest; gleicher seed bedeutet gleiche Karte |
| `audio` | optional: Name oder Adresse einer Audiodatei. Ohne Datei läuft die eingebaute Musik. Eine beim Laden gewählte Audiodatei gilt bis zum Neuladen der Seite. |

Eine kurze Generator-Karte sieht so aus:

```json
{ "titel": "Endet auf b", "sprache": "Wörter, die auf b enden", "formal": "L = { w | w endet auf b }",
  "bpm": 110, "sterne": 2, "generator": true, "laengeS": 60,
  "automat": { "typ": "DEA", "alphabet": ["a","b"],
    "zustaende": [{"id":"q0","x":0.3,"y":0.5},{"id":"q1","x":0.7,"y":0.5}], "start": "q0", "endzustaende": ["q1"],
    "uebergaenge": [{"von":"q0","zeichen":"a","nach":"q0"},{"von":"q0","zeichen":"b","nach":"q1"},
                    {"von":"q1","zeichen":"a","nach":"q0"},{"von":"q1","zeichen":"b","nach":"q1"}] } }
```

## Entscheidungen bei Unklarheiten

Wo die Beschreibung unklar oder widersprüchlich war, steht die Entscheidung als Kommentar am Anfang von `index.html`. Die wichtigsten sind:
- Die Trefferfenster richten sich nach der Schwierigkeit.
- „Okay“ gibt +1 % Leben.
- Logikfehler senken die Genauigkeit nicht.
- Die Insane-Karte „Kettenreaktion“ fehlt noch, weil sie Spinner (Stufe 2) und mehrere Automaten pro Karte (Stufe 1b) braucht.
