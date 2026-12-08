# Trial-Spezifikationen bauen

## Aktueller Stand: leichtere Main-Trials 1–4, neu generierte Main-Trials 5, 26, 27, 28, neues Trainingsbild 5

Main-Trials 5, 27, 28 (08.12.2026): neu generierte Archive der Nutzerin, `Post_PO_Images/visual_search_data(60)`, `(62)`, `(61).zip`, als bytegleiche Kopien `visual_search_data_PostPO_5_v2.zip`, `_27_v2.zip`, `_28_v2.zip`. Anlass: Targetzahlen außerhalb 7–14 (Trial 5: 18, Trial 28: 3) und „Add. Target on Dark Prob.“ .50 statt .80 (Trial 27: nur 54 % der Targets auf dunklem Grund; 26 bewusst belassen). Trial 5: 70 Symbole, 13 Targets (7 L, 6 O), 2 Misses/0 FAs, Reject. Trial 27: unverändert 100/13, 0/0, Reject, nun .80. Trial 28: 100 Symbole, 8 Targets (4 L, 4 O), 2 Misses/1 FA, Pass, .80. Stimuli_log.xlsx direkt im OOXML geändert (PostPO C/D/E Zeilen 6 und 29, Generator Settings I/Q und gecachte L-Werte Zeilen 22 und 45, F44/F45 = .80, gecachte Mittelwerte/SD in PostPO Zeilen 63/64). Die alten Archive bleiben erhalten. Der Predictability-Build ordnet wegen der kumulativen Balancierung auch in Main 29 (High/Low) und 30 (Low) andere, gleichwertige Fehlersymbole zu; Anzahlen, Urteile und Farbregeln bleiben gleich.

Main-Trial 26 (08.12.2026, abends): neu generiertes Archiv `Post_PO_Images/visual_search_data(63).zip`, bytegleich als `visual_search_data_PostPO_26_v2.zip`. Anlass: Das falsche Pass-Urteil lag mit 15 Targets weit von der Schwelle (10,5) entfernt und brauchte 7 KI-Fehler (6 Misses, 1 FA), das gröbste Fehlurteil im Set. Neu: 100 Symbole, 12 Targets (6 L, 6 O; 6 davon orange), 3 Misses/1 FA, 10 markiert, Pass (weiterhin falsch), Add. Target on Dark Prob. .80 (10 von 12 Targets auf dunklem Grund). Stimuli_log: PostPO C27/G27, Generator Settings F43/I43/Q43 und gecachtes L43. Wegen der kumulativen Balancierung ändern sich die konkreten Fehlersymbole in Main 28–30 (alle vier Pläne); Anzahlen, Urteile und Farbregeln bleiben gleich (High: alle Fehler orange; Low: 32 orange / 31 blau).

Stimuli_log, PostPO, Spalten I–K (08.12.2026): rein beschreibende Formelspalten, die der Build gegen B/C/G/H prüft, aber nicht verwendet: I = |C − 10,5| (Abstand der Targetzahl zur Urteilsschwelle), J = G + H (KI-Fehler gesamt), K = J / B (KI-Fehler pro Symbol, als grobes Maß dafür, wie auffällig die Fehler sind). Zeilen 63/64 enthalten M und SD. Die bisherigen Legenden/Notizen aus J/K stehen jetzt in M/N. calcChain.xml wurde entfernt und `fullCalcOnLoad` gesetzt, Excel rechnet beim Öffnen neu.

Main-Trials 1–4 (18.11.2026): bytegleiche Kopien der bisher ungenutzten Kalibrierungsarchive Pre 11, 13, 15, 16 (`PrePO_Images/visual_search_data(20)`, `(22)`, `(24)`, `(25).zip`) als `Post_PO_Images/visual_search_data_PostPO_<n>_easy_Pre<k>.zip`. Stimuli_log.xlsx: PostPO und Generator Settings Zeilen 1–4 entsprechend (Symbole/Ziele aus den Pre-Zeilen, Misses/FAs der ersetzten Trials). Die Datei wurde direkt im OOXML geändert, damit Formatierung und gecachte Formelwerte erhalten bleiben. Die alten Archive `visual_search_data_PostPO_1`–`_4.zip` bleiben erhalten. Neu gebaute `main_task_001`–`004/symbols.csv` mit LF gespeichert (wie die übrigen im Repository).

Trainingsdurchgang 5 (11.11.2026): Das neu generierte `Training_Images/visual_search_data_training_5.zip` ersetzt das alte Bild, in dem sich zwei orange Qs berührten und wie zwei verbundene Os aussahen. Gleiche Vorgaben (40 Symbole, 7 Targets: 4 L, 3 O, 16 T, 17 Q), keine sich berührenden Symbole. Das alte Archiv bleibt als `visual_search_data_training_5_original_ambiguous.zip` erhalten. Hinweis: `--check` meldet unter Linux alle Ausgaben als „stale“, weil die CSVs im Repository LF-Zeilenenden haben und der Build die CRLF-Bytes aus den ZIPs schreibt; das betrifft den Ausgangsstand genauso und ist kein inhaltlicher Unterschied.

Das vom Nutzer gelieferte `Post_PO_Images/visual_search_data_PostPO_28.zip` enthaelt 100 Symbole und drei Targets, darunter zwei orange. Das urspruengliche `visual_search_data(54).zip` bleibt erhalten. Excel verlangt 2 Misses, 1 False Alarm und Verdict Pass. Der vollstaendige Build validiert alle vier Versionen; `validation_status.json` erlaubt den Start.


## Predictability-Preprocessing

```text
python scripts/test_predictability.py
python scripts/build_predictability.py --audit-candidates
python scripts/build_predictability.py
python scripts/build_predictability.py --check
```

Der vollständige Build benutzt den Import im Speicher und schreibt erst nach Validierung aller vier Conditions. Die Trial-24-Zuordnung ist bestaetigt; der korrigierte Main-Trial 28 macht auch den High-Plan gueltig. `--audit-candidates` ist strikt schreibfrei und bestätigt keine Zuordnung. `--check` verifiziert die reproduzierbaren Ausgaben.

Fester Standardseed: **20260909**; explizit änderbar mit `--seed INTEGER`, im Plan und jedem Trial gespeichert. Algorithmus: `predictability-v1`. Symbol-IDs ergeben sich aus Stimulus-ID und CSV-Datenzeile. Farbe, Größe und Buchstabe stammen unverändert aus CSV. Der Import von vorhandenen CSV-Markierungsflags findet hier nicht statt: Die konkrete Markierung wird gemäß Excel-Misses/FAs vorab neu bestimmt.

Ausgewogenheit wird als technisches Optimierungsziel operationalisiert: Summe der quadrierten Differenzen klein/groß sowie L/O und T/Q; bei Low zusätzlich orange/blau. Getrennte Buchstabenpaare respektieren die vorgegebenen unterschiedlichen Miss-/FA-Anzahlen. Zuerst wird die kleinste machbare Unausgewogenheit pro Trial gewählt, bei Gleichstand die der bis dahin kumulierten Fehlerliste. Weitere Gleichstände sowie konkrete Symbole innerhalb einer Kategorie werden durch Seed/SHA-256 aufgelöst. High kann dadurch bei vorhandenen Symbolen nicht unnötig einseitig sein. Die Vorgabe legt keine anderen Gewichte fest; diese explizite, überprüfbare technische Definition ist keine Änderung an Excel.

Die Suche zählt mögliche Anzahlen je Kategorie exakt auf und prüft bei Low mögliche Fehlerreihenfolgen. Backtracking berücksichtigt die Machbarkeit späterer Trials; ein gescheiterter zufälliger Versuch wird nicht als Unmöglichkeit ausgegeben. Keine Dreierserien bei Farbe, Größe oder Buchstabe; die Sequenz erstreckt sich über alle 10 AI-Practice- und danach 30 Main-Trials, ohne Reset bei leeren Trials oder Phasenwechsel. High besitzt keine zusätzliche Low-Serienvorgabe.

Erfolgreiche Builds würden `data/generated/conditions/v1_trials.json` bis `v4_trials.json` erzeugen: v1 customization-low, v2 customization-high, v3 standard-low, v4 standard-high. Je 40 KI-Trials. v1/v3 teilen dieselbe Low-Zuordnung, v2/v4 dieselbe High-Zuordnung. Das manuelle Training hat keine KI-Zuordnung und bleibt in training_trials.json. Die WebApp muss diese vorverarbeiteten Pläne in einem späteren Schritt konsumieren; keine neue Laufzeitverteilung und keine Änderung ihrer bisherigen Suchanimation in diesem Schritt.

## Quellenimport

Python 3, nur Standardbibliothek. Keine Paketinstallation notwendig. Befehle ab Projektroot:

```text
python scripts/build_trial_specs.py --audit
python scripts/test_build_trial_specs.py
python scripts/build_trial_specs.py
python scripts/build_trial_specs.py --check
```

Eingaben: unveränderte `Stimuli_log.xlsx`, die vorhandenen ZIP-Dateien unter `PrePO_Images/` und `Post_PO_Images/`, die fünf neuen Trainingsarchive unter `Training_Images/` sowie `scripts/source_asset_mapping.json`. Die ebenfalls vorhandenen .7z-Roharchive bleiben erhalten; der Build liest die bereits im Workspace ausgepackten ZIP-Verzeichnisse. Er entpackt ausschließlich die zwei ausdrücklich erwarteten Mitglieder jedes ZIPs in neue, eindeutige Ausgabepfade und überschreibt keine Rohstimuli.

**Bestaetigte Zuordnung:** `source_asset_mapping.json` enthaelt die vom Nutzer geprueften Einzelzuordnungen. Main-Trial 24 verwendet ZIP (50); ZIP (49) bleibt unveraendert erhalten und wird als superseded ausgeschlossen. Main-Trial 28 verwendet die korrigierte Nutzerdatei; das urspruengliche ZIP (54) bleibt erhalten. Der Quellenimport und der Predictability-Gesamtbuild sind erfolgreich.

Nach bestätigter Zuordnung erzeugt der Build:

- `data/generated/training_trials.json`: 5 Trials; neue Trainingsarchive, Zahlen gegen Sheet Training geprüft.
- `data/generated/pre_trials.json`: erste 10 Trials aus PrePO (16 vollständig spezifiziert). Die verwendeten Archive `visual_search_data_PrePO_1.zip` bis `_10.zip` sind bytegleiche Kopien der ursprünglichen Generatorarchive `(10)` bis `(19)`; die Originale bleiben erhalten.
- `data/generated/main_trials.json`: erste 30 Trials aus PostPO (Zeilen für 31–60 nicht vollständig spezifiziert).
- `data/generated/assets/<phase>_<trial>/`: unveränderte Bild-/CSV-Inhalte aus den Eingaben, ohne Namenskollisionen.
- `data/generated/source_cells.json`: sämtliche gelesenen Excel-Zellen inklusive Generator Settings, Times und Notizen; keine Änderung oder Implementierung der Predictability-Regeln.
- `data/generated/build_manifest.json`: SHA-256-Provenienz für Workbook, Mapping und Assets.
- `docs/SOURCE_MAPPING.md`: vollständige Zuordnung inklusive Misses, False Alarms und Excel-Verdict.

Der Import liest Worksheet-Beziehungen und Zelltypen aus OOXML, übernimmt gecachte Excel-Formelergebnisse und bricht bei fehlendem Formelcache ab. Er berechnet keine Excel-Formeln neu. Aktuelle Tabellen haben keine Auswahlspalte. Veränderte Header einschließlich neuer Auswahlspalten blockieren den Build, bis deren tatsächliche Semantik explizit integriert wird; es gibt keine geratenen Auswahlregeln.

Validierung: Anzahl/Reihenfolge, Pflichtwerte, ganzzahlige Anzahlen, Excel-interne Hits/Misses/FAs-Konsistenz, CSV-Symbol-/Defektzahlen, Generator-Settings-L/O-Zahlen, erwartete ZIP-Mitglieder und JPEG-Kennung. Agent Verdict bleibt exakt `Pass`/`Reject` aus Excel, auch wenn eine Entscheidung abweichend wäre. Kein Ableiten aus Kreisen. Training enthält `null` für KI-Felder; das Sheet gibt dafür keine Werte vor.

Alle Daten werden vor dem ersten Ausgabeschreibzugriff geprüft. Dateien werden einzeln atomar ersetzt; `--check` schreibt nichts und erkennt fehlende oder veraltete Ausgaben. Deterministische Serialisierung ohne Zeitstempel erlaubt byteidentische Wiederholungen. Die WebApp wird in diesem Schritt noch nicht auf die generierten Specs umgestellt.
