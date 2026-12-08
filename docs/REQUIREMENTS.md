# Anforderungen an die neue Experimentversion

## Responsive Trial-Bildgroesse

Die fuenf manuellen Trainingsbilder, zehn PrePO-Bilder und dreissig PostPO-Bilder (alle 1000:800) verwenden dieselbe responsive Breitenregel. Sie passen bei normaler Browsergroesse mit oberem und unterem Freiraum in die sichtbare Hoehe. Die Breite ist zugleich durch den Platz neben der rechten Spalte und durch 1200 px begrenzt; auf groesseren Monitoren wachsen die Bilder bis zu dieser Grenze. Die rechte Trainings-/KI-Spalte behaelt ihre Groesse.

## Groesse der manuellen Trainingsmarker

Die frei setzbaren Marker im Training haben bei 1000 px Originalbildbreite 56 px Durchmesser (Nutzerentscheidung 08.11.2026, vorher 72 px) und skalieren mit der dargestellten Bildbreite. So umfassen sie auch grosse Symbole (`size_px=35`). KI-Ringe und die Interaktion zum Entfernen bleiben unveraendert.

## Bildformat im manuellen Training

Die fuenf Trainingsbilder fuellen ihren Bildrahmen ohne seitliche graue Flaechen. Der Rahmen uebernimmt nach erfolgreichem Laden das tatsaechliche Seitenverhaeltnis des jeweiligen Bildes; Trainingsmarker und Trial-Antwortlogik bleiben unveraendert.

## KI-Ringposition in AI Practice und Main Task

KI-Ringe muessen auf den CSV-Symbolzentren der tatsaechlich dargestellten Bildflaeche liegen. Die Umrechnung beruecksichtigt die Layoutgroesse des Bildes und eventuelle `object-fit: contain`-Raender. Bild- und Symbolquellen sowie die zuletzt reduzierte Ringgroesse bleiben unveraendert.

## KI-Ringgroesse (aktueller Folgeauftrag)

Die automatisch um Symbole gesetzten KI-Ringe in Preview, AI Practice und Main Task werden gegenueber dem bisherigen Durchmesser um 25 % verkleinert. Nutzerentscheidung 08.11.2026: nochmals um 25 % verkleinert (Radiusfaktor in `functions.js` 1.2 → 0.9). Mittelpunkt und CSV-Koordinaten bleiben unveraendert. Die Trainingsmarker haben eine separate Groesseneinstellung.

## Sichtbarkeit der Ringe

Die KI-Ringe in Preview, AI Practice und Main Task sowie die manuell gesetzten Trainingsmarker haben 75 % Deckkraft, damit darunterliegende Bilddetails sichtbar bleiben.

## Anzahl der KI-Markierungen beim Final Verdict

In AI Practice und Main Task erscheint beim Final Verdict zusaetzlich die Anzahl der von der KI gesetzten Ringe. Die Zahl stammt aus `ai_marked_symbol_ids` und stimmt dadurch mit den angezeigten KI-Markierungen ueberein.

## Rundencounter in KI-Trials

Ein Rundencounter zeigt die aktuelle Trialnummer, klein und grau rechts ueber dem KI-Panel, nicht darin (Nutzerentscheidung 09.11.2026: das KI-Panel zeigt nur die Ausgabe des Agenten; moeglichst wenig Text, daher nur die Zahl). AI Practice (PrePO) zeigt `x/10`, Main Task (PostPO) zeigt `x/30`; beide Phasen zaehlen separat ab 1.

## Nutzerentscheidungen 08.12.2026

- Hauptaufgabe: Trials mit Targets außerhalb 7–14 bzw. schwachem Dunkel-Muster neu generiert: Trial 5 (13 statt 18 Targets), Trial 28 (8 statt 3 Targets, .80), Trial 27 (gleiche Zahlen, .80 statt .50; vorher 54 % der Targets auf dunklem Grund). Misses/FAs und KI-Urteile unverändert, weiterhin 10 falsche Urteile (Trials 6, 7, 12, 13, 15, 17, 22, 24, 26, 29). Trials 24, 25, 29, 30 behalten .50 (vertretbar, Anteil auf dunkel 67–83 %). Details: scripts/README.md.
- Trial 26 neu generiert (abends): 12 statt 15 Targets, 3 Misses/1 FA statt 6/1, Urteil bleibt falsch (Pass), .80. Grund: falsches Urteil näher an der Schwelle, weniger grobe KI-Fehler (4 statt 7). Damit 63 statt 66 KI-Fehler in der Hauptaufgabe; Ground-Truth-Balance 15 Pass / 15 Reject unverändert, mittlere Targetzahl 10,73.
- Stimuli_log, PostPO: drei beschreibende Formelspalten I–K (Abstand zur Schwelle |C − 10,5|, KI-Fehler G + H, KI-Fehler pro Symbol J / B) für die Diskussion der Schwierigkeitsstruktur; vom Build geprüft, nicht verwendet.

## Nutzerentscheidungen 04.12.2026

- Neue Seite „Instructions“ direkt vor „Context“: „On the following pages, you will learn about the task and the AI agent you will work with. Please read all instructions carefully. You will need this information to complete the task.“
- Eine Schrift im ganzen Experiment: Inter (lokal in `fonts/`, OFL), auch auf Einwilligung und Debriefing (vorher Arial bzw. Systemschrift). Fließtext 16 px, Überschriften 20 px.
- Textseiten nach dem Vorbild von SoSci Survey (`normalizeTextPage()`, style.css 38): weiße Box 760 px breit an fester Stelle, Mindesthöhe min(600 px, Fensterhöhe − 160 px), Next außerhalb unten rechts. Gilt für alle Seiten mit nur einem Button und für Fragebogenseiten (Next bleibt im Formular). Next steht auf allen Seiten, deren Inhalt in die Box passt (Text, Fragebögen bis 3 Aussagen, Musterfragen), exakt an derselben Stelle. Fragebögen mit 1–2 Aussagen: mehr Abstand über/unter der Instruktion. Konfigurationsseite unverändert, Instruktion dort in weißer Box.
- Kurze Überschriften über allen Instruktionsseiten, Title Case (Before You Start, Instructions, Context, The Task, Practice, The AI Agent, Your Role, Customize the Agent / Get to Know the Agent, Agent Identification, Customize the Search Order / The Agent’s Search Order, Agent Errors, Practice with the Agent, Questionnaire, Main Inspection Task, Task Completed, Final Questions). Keine Überschrift auf reinen Fragebogenseiten und der Speichermeldung; Einwilligung/Debriefing unverändert.
- Pass/Reject in allen Texten einheitlich fett kursiv, Grün #1e7d46 und Rot #a32935 (`PASS_WORD`, `REJECT_WORD`); Ausnahme: Etikett im Beispielbild der Konfigurationsseite.
- AI-Name überall fett; erste Erwähnung in Standard fett kursiv.
- Fehlerseite: Klammer „(missed defects or falsely marked symbols)“ in High gestrichen; der Genauigkeitssatz steht unter dem Fehlerarten-Kasten vor „Your task is still…“, beginnt mit dem Agentennamen und lautet weiterhin „… classifies approximately 90% of individual symbols correctly“ („more than 90%“ kurz erwogen und verworfen, 04.12.2026). Im Fehlerarten-Kasten Zeilenumbruch nach „…in the same component.“
- Textseiten (Nachtrag): Box so hoch wie ihr Text, vertikal mittig in einem festen Bereich (min(600 px, Fensterhöhe − 160 px)); Next darunter an fester Stelle.
- Schimmer: Statuszeilen werden nicht mehr bei jedem Suchschritt neu erzeugt (`setShimmerText()`), sonst startete die Animation ständig neu und blieb an den ersten Buchstaben hängen.
- Satz vor der Hauptaufgabe: „The practice phase is over. From now on, you will inspect the components of the actual inspection run together with AB12. For each component, AB12 gives its verdict, and you make the final decision.“
- Standard-Konfigurationsseite: „DA02 was set up with a specific search order that was defined during its development.“
- Agent-Panel: „Verdict submitted“ (im Verlaufsdesign) ersetzt „Search complete“; Urteilsbox nur noch PASS/REJECT (ohne „Final verdict:“). Schimmer als heller Streifen über dem ruhigen Verlauf (läuft gleichmäßig durchs Wort).
- Ecken des Verlaufsrahmens um das Konfigurationsboard geschlossen (Kopfbereich ragte über die Rundung).
- Musterfragen: Antworten untereinander zum Ankreuzen, Konfidenzfrage („How confident are you in your answer?“, 1–7) auf derselben Seite darunter; Next erst nach beiden Antworten. Frage nicht mehr fett.
- Standard-Freitextfelder über die ganze Breite.
- Debriefing: „Withdrawing does not affect your payment“ nur noch in der aufklappenden Bestätigung; Feedbackfeld unter dem Widerrufsblock.

## Nutzerentscheidungen 03.12.2026

- Identität vs. Aktivität (Variante G1): Name und Einstellungskarte bilden einen grauen Block; darunter, durch eine Linie getrennt, Statuszeilen, Protokoll und Endurteil. Einstellungskarte zugeklappt nur „Settings ⌄“ (Wort und klassischer Dropdown-Pfeil als Einheit zentriert, S6).
- Einstellungskarte immer zweispaltig (Aufgabe, Customization- und Standardseite), unabhängig von der Bildschirmgröße; auf der Konfigurationsseite zentriert. Begründung: keine interindividuellen Darstellungsunterschiede durch Bildschirmgrößen.
- Statuszeilen linksbündig. Während der Suche: „Searching“ und darunter „▸ Area x of 4  show log“. Nach der Suche: „Search complete“ (ohne Haken) und darunter „▸ Area 4 of 4  show log“ (ruhig, kein Schimmer). Die Bereichszeile ist der Schalter für das Suchprotokoll; „show log“/„hide log“ in mittlerem Grau, halbtransparent. Die frühere Zeile „4 areas, 8 checks each“ entfällt. Das ▸ steht auf Höhe von „Searching“. Gilt auch auf Customization-/Standardseite (Zeile erscheint mit der ersten Demo).
- Endurteil unten im Agent-Panel: „Final verdict:“ kleiner in eigener Zeile, PASS/REJECT in voller Größe (24 px ab 700 px Fensterhöhe). Das Feld ändert seine Größe und Position nicht, wenn Karte oder Protokoll aufgeklappt werden.
- Pass/Reject an fester Stelle: rechte Spalte mit fester Höhe (Bildhöhe, höchstens sichtbare Höhe, höchstens 664 px = Stand bei 1366 × 768). Große Bildschirme zeigen damit dasselbe Agent-Panel wie 1366 × 768. Ein offenes Protokoll bekommt nur den freien Platz zwischen Statuszeilen und Urteil; reicht er nicht (< 36 px), schließt es wieder. Eine offene Einstellungskarte, die nicht passt, scrollt in sehr niedrigen Fenstern innerhalb der Karte. Keine Abstandsverkleinerung mehr (frühere Klasse `.tight` wird nicht mehr gesetzt). Geprüft 1920 × 950 bis 1280 × 600: Urteil und Pass/Reject in allen Zuständen unverändert.
- Konfigurations-/Standardseite (Weg 1): keine feste Höhe, die Seite scrollt, der Konfigurationskasten nicht; das Bild läuft mit (sticky).
- Customization: Einstellungskarte vor dem ersten Apply aufgeklappt mit „Nothing configured yet“ statt leer (sonst lernen Teilnehmende, dass die Karte leer ist).
- Standard: Einstellungskarte zeigt die festen Einstellungen von Anfang an (nicht erst nach dem ersten Preview).
- Konfigurations-/Standardseite (Variante B): Instruktion über dem Bild (linke Spalte, so breit wie das Bild), rechts nur das Board. Die Seite wird beim Laden einmal mittig ausgerichtet und bleibt dort (`--cfg-top`); Aufklappen verlängert nur das Board nach unten, Bild und Instruktion bewegen sich nicht. Platz für den Scrollbalken immer reserviert (kein seitlicher Sprung).
- Auswahlfelder im Board passen in die Zeile (vorher 14 px zu breit): Labelspalte 116 px, Felder 102 px mit engerem Pfeilabstand; „light areas“/„dark areas“ vollständig lesbar.
- Karte/Protokoll in der Aufgabe werden im Klick selbst geöffnet/geschlossen und eingepasst (nicht erst im späteren toggle-Ereignis), damit das Protokoll nicht für einen Frame über das Urteil springt.
- Vollbild: Auf „Before you start“ zusätzlich „When you click Next, the study switches to full-screen mode. Please stay in full-screen mode until the end.“; der Klick auf Next fordert den Vollbildmodus an (`requestFullscreenSafe()`); lehnt der Browser ab, läuft die Studie im Fenster weiter. Keine Mindestgrößenprüfung (Variante b verworfen). Jede KI-Trialzeile speichert `is_fullscreen`, `window_width`, `window_height`.

## Nutzerentscheidungen 02.12.2026

- Fehlererklärung auf der Seite vor der Kalibrierung (ersetzt den „In testing“-Hinweis vom 27./30.11.): direkt nach „Like all systems of this type, … can make mistakes.“ in beiden Bedingungen „Its errors result from technical limitations of its image analysis that cannot be fully eliminated“; Low endet mit „.“, High ergänzt „and mainly lead to errors on orange symbols (missed defects or falsely marked symbols).“ („orange“ in #C25E00, nicht fett). Kein „In testing“, weil das nahelegt, nur High sei getestet worden. Debriefing: „… including its errors and the stated reason for them, were fixed in advance …“. Ethikbüro informieren (vage technische Ursache = Teil der Täuschung).
- Einstellungskarte des Agenten („Settings“): grau, aufklappbar mit Dreieck wie das Suchprotokoll, zugeklappt nur „Settings“. Zeilen mit Symbolen: Suchweg (S-Pfad) + 2×2-Raster mit den Reihenfolgenummern, Hintergrund (Halbkreis), Größe („Aa“), Defekttyp (Erkennungsrahmen). In der Aufgabe direkt unter dem Namen, über „Searching“, in jeder Runde zugeklappt, klappt als Overlay auf; Öffnen wird gespeichert (`settings_card_open_count`, `settings_card_open_ms`). Auf Konfigurations-/Standardseite unter dem Namen, von Anfang an da („–“ bis gewählt; Customization füllt sich live; Standard zeigt die Voreinstellung), klappt dort im Fluss auf.
- Dieselben Symbole schwarz in eigener Spalte vor den Zeilenbeschriftungen der Konfiguration (Search direction, Background characteristic, Letter size, Letter type).
- Suchprotokoll auf Konfigurations-/Standardseite von Anfang an da („No search run yet.“).
- Proceed erst nach einer vollständigen Demo mit den aktuellen Einstellungen (Customization: Apply; Standard: Preview); jede Änderung erfordert eine neue Demo. Anleitungstext: „… (as often as you like). After a demo, click Proceed once you are ready …“.
- KI-Optik: „Searching“ / „Area x of 4“ im Verlauf violett–pink (#6d28d9 → #c026d3 → #db2777; keine DET- oder Pass/Reject-Farben), dünner Verlaufsrahmen um Agent-Panel bzw. Konfigurationskasten, Namensschild dunkles Violett (#3b2a63). Panelfläche bleibt grau.
- Agent-Panel ohne Scrollbalken auf allen Fenstergrößen: die offene Protokoll-Liste bekommt genau die Resthöhe (`fitAgentPanel()`), kompaktere Abstände bei Fensterhöhen ≤ 720 px. Geprüft bei 1920×950, 1366×768, 1366×650, 1280×600, 1024×600.

- Nachträge 02.12.2026 (abends): Schimmer und Punkte bei „Searching“/„Area x of 4“ laufen wieder (Verlauf nur über background-image, nicht als !important-Shorthand); „Search complete“ im Verlauf, ohne Animation. Scrollbalken überall ausgeblendet außer in den aufklappbaren Karten. Karte und Protokoll auf Konfigurations-/Standardseite bis zur ersten Demo leer (nur die Schaltfläche); die Karte zeigt die mit Apply/Preview übernommenen Einstellungen. Statuszeile dort zentriert wie in der Aufgabe. Einstellungskarte klappt jetzt im Fluss und zweispaltig auf (kein Overlay mehr, das verdeckte „show log“); in der Aufgabe ist immer nur Karte oder Protokoll offen.

## Nutzerentscheidungen 30.11.2026

- Dauerangabe überall „about 35–45 minutes“ (Einwilligung: Procedure und Erklärung; Seite „Before you start“). Grundlage: interner Pilot, 7 vollständige Durchläufe 26,6–40,4 min (Median 34,0; ein Ausreißer mit 519 min, Tab offen gelassen, nicht berücksichtigt), plus ca. +3 min durch die langsamere Suchanimation (mindestens 250 ms pro Schritt). Prolific-Zeitangabe, Bezahlung und Ethikantrag müssen dazu passen.
- Überschriften der Textseiten (Info-Karten, Agent Identification, Before you start) mit einer Leerzeile Abstand zum Text (style.css Abschnitt 30).
- Statuszeile während der Suche (Aufgaben und Demo): die schnell wechselnde Unterzeile („dark areas, small, L“) entfällt; „Searching…“ bleibt; „Area x of 4: …“ bleibt und schimmert wie „Searching“ (Klasse `ai-shimmer`). Die einzelnen Schritte stehen nur noch im Suchprotokoll.
- Statuszeile: „Area x of 4“ ohne Bereichsnamen.
- Vorhersagbarkeit als Instruktion (Entscheidung 27.11.2026 im Predictability-Chat, weil im internen Pilot niemand in High das Muster bemerkte): Auf der Seite „can make mistakes“ (vor der Kalibrierung, beide Customization-Bedingungen) steht nach „…based on the number of defects it has marked.“ zusätzlich nur in High: „In testing, the agent's errors (missed defects or falsely marked symbols) occurred mostly on orange symbols.“ (`predictabilityHint()` in experiment.js). Low bekommt keinen Satz (Entscheidung 30.11.2026, ersetzt „… did not follow a consistent pattern.“): Der Satz ließ den Agenten in Low zusätzlich fehleranfällig wirken und konnte zur Mustersuche auffordern. Operationalisierung damit: dokumentierter Fehlermodus (High) vs. kein dokumentierter Fehlermodus (Low). Außerdem „individual markings“ → „individual symbols“ (übersehene Defekte sind keine Markierungen). Fehlerstruktur der Durchgänge unverändert (High: alle Fehler auf Orange).
- Manipulation Check auf Symbolebene: „On which colour did the agent more often mark symbols incorrectly or miss defects?“ (Orange symbols / Blue symbols / No difference).
- Pass/Reject immer sichtbar (Training und Aufgaben, jede Fenstergröße, auch mit offenem Protokoll): rechte Spalte höchstens so hoch wie der sichtbare Bereich (`fitDecisionColumn()` in functions.js, mitlaufend per sticky), bei Platzmangel scrollt nur das Agent-Panel bzw. der Hinweistext im Training; in schmalen Fenstern (≤ 760 px, Spalte unter dem Bild) ist das Entscheidungsfeld fest am unteren Rand. Geprüft bei 1920×950, 1366×768, 1366×650, 1280×600, 1024×600 und 700×900.

- Wortlaut des Suchprotokolls (ersetzt V3 vom 27.11.): Statusmeldungen in Klartext ohne Zeilennummern, nicht vermenschlicht (keine Ich-Form, keine Begründungen): `Scanning top left area` je Bereich (fett), `Checking dark areas for large Os` je Schritt. Gleiche Schrift wie die Statuszeile (keine Schreibmaschinenschrift). Kopfzeile „4 areas, 8 checks each  show log / hide log“, der Schalter in mittlerem Grau (nicht Grün, weil Grün für Pass steht). Begründung: Für Laien soll das Protokoll ungefähr so lesbar sein wie ein Systemprotokoll für geschulte Prüfer; Verben und Präpositionen bilden die Konjunktion der Merkmale korrekt ab. Hilfsfunktionen in functions.js (`searchLogSummary`, `searchLogAreaText`, `searchLogStepText`).
- Suchprotokoll auch in der Demo (Konfigurationsseite Customization und Vorschauseite Standard): unter der Kopfzeile über volle Breite, erscheint mit der ersten Demo, wird bei jeder Demo neu gefüllt. Öffnen wird in der Demo nicht gespeichert. Auch in der Demo bleibt jeder Schritt mindestens 250 ms sichtbar (die Geschwindigkeitswahl wirkt weiter auf die Ringschritte).
- Scroll-Hinweise: Scrollbalken an Board und Protokoll-Liste immer sichtbar (auch bei macOS-Overlay-Scrollbalken), Randschatten oben/unten, solange Inhalt verborgen ist (`attachScrollCues` in functions.js). Die Protokoll-Liste hat immer einen Scrollbalken.
- Layout der Konfigurations-/Vorschauseite (Variante C): rechte Spalte (Instruktion + Board) so hoch wie das Bild und oben bündig; das umrahmte Board scrollt in sich, die Fußzeile mit Demo speed, Apply/Preview und Proceed bleibt sichtbar. Ersetzt die vertikale Zentrierung aus style.css Abschnitt 21.

## Nutzerentscheidungen 27.11.2026

- Optionales Freitextfeld für alle Teilnehmenden auf der Debriefing-Seite, zwischen „Why your data matter“ und der Widerrufsbox: „Your feedback (optional). Was anything unclear, or do you have any comments or ideas about this study? Please do not include any personal information, such as your name.“ Ohne Platzhaltertext, höchstens 2000 Zeichen, gespeichert als `participant_feedback`. Bei Widerruf wird wie bisher nichts gespeichert.
- Die eigene Pilot-Feedbackseite (`feedback=1`) entfällt, damit niemand zweimal gefragt wird.
- Offen (Studienleitung): Hinweis ans Ethikbüro; Freitexte nicht ungeprüft in einen offenen Datensatz.
- Suchanimation langsamer (Variante 1a): Jeder der 32 Suchschritte bleibt mindestens `SEARCH_STEP_MIN_MS` = 250 ms sichtbar, auch ohne Ring. In der Hauptaufgabe entspricht das dem Ringtempo (250 ms), das Tempo verrät also nicht, wo markiert wurde; in der Kalibrierung bleiben Ringschritte 400 ms. Geschätzte Animationsdauer: Kalibrierung ca. 10,8 s, Hauptaufgabe ca. 9,0 s pro Durchgang (vorher 5,7 / 4,2 s), über 40 Durchgänge ca. +3,3 min im ungünstigsten Fall.
- Suchprotokoll im Agent-Panel: aufklappbar (`<details>`), in jedem Durchgang zugeklappt. Kopfzeile „4 areas, 8 checks each · show log“ / „· hide log“. Inhalt: nummerierte Zeilen in der aktiven Suchreihenfolge (36 Zeilen); Wortlaut seit 30.11.2026 siehe dort. Nur der Prozess, keine Ergebnisse: kein „none/found“, keine Zahl markierter Defekte, keine Gesamtzahl an Symbolen. Gespeichert pro Durchgang: `search_log_open_count`, `search_log_open_ms`.
- Einstellungskarte und Defekt-Beispielbilder: vorerst nicht umgesetzt.

## Nutzerentscheidungen 19.11.2026

- Bibliotheken lokal in `lib/` statt von CDNs (keine IP-Weitergabe an Dritte); Build-Skripte packen die Dateien mit.
- Eigene Seite „Before you start“ direkt nach der Einwilligung: in einem Zug bearbeiten (ca. 35–45 min, seit 30.11.2026), nicht neu laden, nicht Zurück-Knopf. Die Einwilligung selbst bleibt unverändert (Wortlaut im Ethikantrag).
- Fehlermeldung bei Verbindungsproblem vor Studienbeginn verweist nicht mehr aufs Neuladen (JATOS würde den Durchlauf beenden), sondern nur auf die Rückgabe der Studie (keine Nachricht nötig).

## Nutzerentscheidungen 18.11.2026 (nach dem Start des internen Piloten)

- Leichterer Einstieg in die Hauptaufgabe: Hauptdurchgang 1–4 verwenden die bisher ungenutzten Kalibrierungsbilder Pre 11, 13, 15, 16 (36/44/53/58 Symbole) statt 60/60/65/65. Misses/FAs der ersetzten Durchgänge bleiben, Urteile bleiben richtig (2× Pass, 2× Reject); erstes falsches Urteil weiterhin in Durchgang 6. Stimuli_log.xlsx (PostPO und Generator Settings, Zeilen 1–4) und `scripts/source_asset_mapping.json` angepasst; alte Archive bleiben erhalten. Durch die kumulierte Ausbalancierung ändert sich in High (v2/v4) zusätzlich die Fehlerauswahl in Hauptdurchgang 9.
- Warnung beim Verlassen/Neuladen der Seite (beforeunload) ab der Einwilligung bis zur Abgabeseite, weil JATOS einen neu geladenen Durchlauf mit FAIL beendet.
- Änderungen nach dem Pilotstart werden in einer separaten DEV-Studie in JATOS getestet (eigene UUIDs); der Code des internen Piloten ist auf GitHub als Tag `pilot-intern` markiert.

## Nutzerentscheidungen 16.11.2026 (Betreuer-Feedback)

- Pass/Reject erst ab dem Final verdict klickbar (die Regel vom 12.11. ist zurückgenommen: eine Entscheidung vor dem Urteil wäre keine Aufsicht über die Empfehlung). `responded_before_ai_verdict` und `ai_search_steps_completed` entfallen.
- Suchstart verzögert (`AI_START_DELAY_MS`: Kalibrierung 1,5 s, Hauptaufgabe 1 s); „Searching“ erscheint erst mit dem ersten Suchschritt.
- Mindestdauer pro Suchbereich `SEARCH_AREA_MIN_MS` = 600 ms in Kalibrierung, Hauptaufgabe und Demo (auch Bereiche ohne Fund), damit die Bereichsreihenfolge sichtbar ist. Kein Log/keine Zeitstempel, kein Popup, kein Recap vor der Kalibrierung.
- Vor der KI-Übung: „You can no longer mark defects yourself.“ Übergangsseite: „an AI (artificial intelligence) agent“ (Einwilligung unverändert, wegen Ethikantrag).
- Fließtext auf Instruktions- und Fragebogenseiten linksbündig (style.css Abschnitt 26), Überschriften/Buttons zentriert; Rating-Aussagen linksbündig.
- Kein Hover-Rahmen auf den nicht klickbaren Richtungskästchen der Standard-Bedingung.
- Quadrantenrahmen in der Hauptaufgabe bleibt (sichtbare Folge der Konfiguration).

## Nutzerentscheidungen 12.11.2026

- (Zurückgenommen am 16.11.2026) Pass/Reject ab Suchbeginn klickbar.
- Einzelitem-Seiten (z. B. Suspicion) sagen „the following statement.“ statt „statements“.

## Nutzerentscheidungen 11.11.2026

- Seite vor der KI-Übung: Satz zur „system specification“ und Ursachensatz („surface texture, contrast…“) entfernt (Kontrast könnte auf die Farb-/Hintergrundmuster hinweisen). Neuer Kasten mit den zwei Fehlerarten: Missed defect (L/O nicht markiert → kann zu falschem Pass führen), False marking (T/Q markiert → kann zu falschem Reject führen); beide können im selben Bauteil vorkommen; „Both a wrong Pass and a wrong Reject should be avoided equally.“ Keine Farb- oder Hintergrundhinweise.
- KI-Übung (Kalibrierung) enthält bewusst Markierungsfehler, aber keine falschen KI-Urteile.
- Marker: „The Task“ sagt „During practice, you can click…“; Seite „Practice“ ergänzt „Marking the defects as you find them can help you notice your own search order.“; vor der KI-Übung: „From now on, <Agent> searches the images and marks the defects it finds. The rings show its markings.“ Kein Klick-Hinweis.
- Knopf vor der KI-Übung „Start“ (groß).
- Suche ringgekoppelt (`SEARCH_TICK_MS` 30, `SEARCH_RING_MS` ai_practice 400 / main_task 250): Ein Schritt mit Ring wird gehalten, leere Schritte laufen in einem Tick durch (seit 27.11.2026: jeder Schritt mindestens `SEARCH_STEP_MIN_MS` = 250 ms, siehe Nutzerentscheidungen 27.11.2026). Demo „normal“ = 400 ms pro Ring (slow 700, fast 150).
- Suchbereiche: ganz leichte graue Trennlinien der vier Bildviertel auf dem Vorschaubild (beide Bedingungen) und in der Kalibrierung; aktiver Bereich mit weißem Rahmen, in der Hauptaufgabe nur angedeutet; nach dem Final verdict weg. Keine eigene Agentenfarbe; Name im KI-Panel als dunkle Box wie auf dem Board.
- Demo auf Konfigurations-/Standard-Seite: die Felder der Suchreihenfolge, nach denen gerade gesucht wird, leuchten im Board auf. Im KI-Panel der Kalibrierung bleibt der „thought process“ (keine Zusammenfassung der Suchreihenfolge).
- Debriefing: „The other participants worked with a pre-set agent and could not change any settings.“; „The scenario at the end, in which an engineer raised concerns about one of your classifications, was the same for everyone.“
- Trainingsbild 5 ersetzt (siehe `scripts/README.md`).

## Rechte Spalte in Training und KI-Trials (Nutzerentscheidung 08./09.11.2026)

- Die Entscheidungskriterien (Pass: 10 or less defects / Reject: more than 10 defects / Defects are Ls and Os.) stehen nicht mehr im Agent- bzw. Trainingspanel, sondern zusammen mit den Pass-/Reject-Buttons in einem hellen Entscheidungsfeld (`.decision-panel`). Kriterientext grau und linksbuendig. Bewusst ohne Ueberschrift wie „Your decision“, um nicht zu einer Entscheidung zu draengen.
- KI-Trials: Das Agent-Panel ist grau (Information), das Entscheidungsfeld weiß mit grauem Rahmen und Schatten; die Buttons sind etwas hoeher und mit Schatten hervorgehoben (Abgrenzung der sicherheitsrelevanten menschlichen Entscheidung von der Agentenausgabe).
- Training: ein durchgehendes helles Feld mit Ueberschrift, Markerhinweisen, Kriterien und Buttons (kein separates dunkles Panel).
- Pass/Reject werden ueberall in Teilnehmertexten und Buttons grossgeschrieben (vorher im Training klein). Gespeicherte Werte bleiben `pass`/`reject`.

## Verantwortungsszenario und Debriefing (Nutzerentscheidung 08.11.2026)

- Szenario: Seite 1 mit zentrierter Überschrift „Please imagine yourself in the following scenario:“ und linksbündigem Szenariotext im Kasten (ohne „now“). Seite 2 zeigt Überschrift und Szenario erneut, darüber den Items dieselbe Instruktion wie bei den anderen Skalen („Please indicate the degree to which you personally agree or disagree with the following statements.“).
- Debriefing „Your choice (optional)“: Text „…please tick the box below. Otherwise, your data will be used for this research as planned. … Withdrawing does not affect your payment.“ Kästchen „I do **not** want my data to be used.“ öffnet ein Bestätigungsfeld mit „Withdraw and finish“/„Cancel“ und gesperrtem „Finish“. Der Zahlungshinweis steht bewusst kurz auch im Haupttext, damit die Entscheidung nicht aus Sorge um die Bezahlung beeinflusst wird. Details in `docs/DATA_SCHEMA.md` (`data_use_consent`).

## Sichtbare Preview-Suche (aktueller Folgeauftrag)

Auf Nutzerwunsch laeuft die gemeinsame Customization-/Standard-Preview sichtbar schrittweise: eigener `PREVIEW_SEARCH_STEP_MS = 180` (32 Kombinationen, rund 5,76 Sekunden), Anzeige der aktiven Kombination und sukzessive Ringe in der gewaehlten Reihenfolge. Dies ersetzt ausschliesslich fuer die Preview die fruehere 15-ms-Vorgabe. `SEARCH_STEP_MS = 15` fuer AI Practice/Main bleibt erhalten. Keine automatische Teilnehmerantwort oder Trialbeendigung; Apply startet erneut, Proceed bleibt der Abschlussbutton.

## Datenspeicherung (aktueller Stand)

UUID pro Sitzung, optionale Prolific-URL-Felder, globale Condition-/Agent-Metadaten. Upload ausschliesslich nach Submit an JATOS (`jatos.submitResultData`, docs/JATOS.md); DataPipe/OSF ersetzt. Analyseexport mit flachen Surveywerten, Bereichspruefung 1-7/Yes-No 1-2, Originaltexten und flachen Standard-Auswahlspalten. Retry und lokaler CSV-Download bei Uploadfehlern; Debug ohne Upload. Vollstaendiges aktuelles Variablenverzeichnis: DATA_SCHEMA.md. Der validierte Condition-Status erlaubt nun alle vier Versionen.


## Finaler Fragebogen (aktueller Stand)

Finaler Block nach Responsibility: wortgetreue Einleitung aus Nutzerauftrag, fuenf Manipulation Checks (1-7 Strongly Disagree bis Strongly Agree), Defekt-Pattern, KI-Fehler-Pattern, sechs AI-Attitude-Items (1-7 Not at all bis Definitely). Alle Skalenitems verpflichtend. Pattern jeweils Yes/No, zentral YES_NO_CODES in config.js (yes=1, no=2). Nur Yes zeigt anschliessend die Pflichtfrage Which pattern did you notice? No speichert null als Text. Vorgegebene flache Variablennamen verwenden; keine rohen Pluginindices exportieren.


## Main Task und Post-Fragen (aktueller Stand)

Main Task: exakt 30 Trials ausschliesslich aus dem generierten Condition-Plan (gegen main_trials.json validiert), dieselbe createAiTrial()-Engine wie AI Practice. Direkt danach: vorgegebene Post-Task-Einleitung, Satisfaction (3 identische Items), Trust (2 identische Items), aktuelles Responsibility-Szenario und zwei Fragen. Texte wortgetreu aus dem Nutzerauftrag. Satisfaction/Trust als post_satisfaction_1..3 und post_trust_1..2; Responsibility als responsibility_self und responsibility_agent. Alle Werte numerisch 1-7. Informationsseiten: Next, kein Timeout. Der alte high-porosity-Text und AI-system-Itemtext sind abgeloest.


## Abschnitt nach AI Practice (aktueller Stand)

Nach dem bestehenden AI-Practice-Reminder folgen exakt 10 pre_trials, Wahrnehmungsintro, Psychological Ownership (4 Items), Satisfaction (3), Trust (2), danach die Main-Task-Ueberleitung mit aktuellem Agentennamen und Button Start. Die neun Items und die Ueberleitung werden wortgetreu aus dem Nutzerauftrag uebernommen. Skala 1 - Strongly Disagree bis 7 - Strongly Agree; flache pre_ownership_1..4, pre_satisfaction_1..3, pre_trust_1..2 als Zahlen 1-7, keine rohen 0-6-Antworten exportieren.


## Aktueller Stand: korrigierter Main-Trial 28

Main Trial 28 verwendet das vom Nutzer gelieferte `Post_PO_Images/visual_search_data_PostPO_28.zip`; das urspruengliche `visual_search_data(54).zip` bleibt erhalten. Excel: 100 Symbole, 3 Targets, 2 Misses, 1 False Alarm, Agent Verdict Pass. Die neue CSV hat zwei orange und ein blaues Target. Der vollstaendige Build erzeugt und validiert V1 bis V4; `validation_status.json` meldet `experiment_start_allowed=true` und keine Fehler. Die High-Regel bleibt unveraendert.


Stand: 2026-09-09. Verbindliche Grundlage ist der Arbeitsauftrag. Die unten separat aufgeführten Codebefunde beschreiben den Prototyp und sind keine zusätzlichen experimentellen Vorgaben. Referenzquellen fehlen derzeit; siehe [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## 1. Arbeitsweise und Umfang

- Direkt im bestehenden Workspace arbeiten; keine bestehenden Stimuli oder Referenzdateien löschen.
- Keine experimentellen Spezifikationen oder Excel-Werte erfinden. Fehlende Quellen und echte Unklarheiten als Blocker dokumentieren.
- Das Projekt muss nach jedem Schritt nachvollziehbar bleiben; relevante Checks ausführen.
- Der erste Schritt umfasste Bestandsaufnahme und Dokumentation, der zweite die zentrale Condition-Architektur. Der aktuelle Folgeauftrag erlaubt die gezielte Entfernung der alten Timer-, Drift-, Recalibrate-, Admin-Skip- und Fixationslogik sowie die Trennung von KI-Ringen und Trainingsmarkern. Fehlende neue experimentelle Spezifikationen weiterhin nicht erfinden.

## 2. Eine Codebasis, vier Experimentalversionen

| Version | Ausgestaltung | Vorhersagbarkeit |
| --- | --- | --- |
| 1 | Customization | Low Predictability |
| 2 | Customization | High Predictability |
| 3 | Standard | Low Predictability |
| 4 | Standard | High Predictability |

Alle Versionen werden aus derselben Codebasis erzeugt. Keine vier kopierten Projekte. Die technische Operationalisierung von Low/High ist ohne Referenz nicht festgelegt.

### Zentrale Condition-Architektur (Folgeauftrag)

- Zentrale Definition in `conditions.js` mit `version`, `customizationEnabled`, `customizationCondition` (`customization`/`standard`), `predictabilityCondition` (`low`/`high`), `agentNameMode` (`participant`/`fixed`) und `fixedAgentName` (Standard: `DA02`).
- Auswahl ausschließlich über genau einen gültigen URL-Parameter `?version=1`, `?version=2`, `?version=3` oder `?version=4`; kein zufälliger oder stiller Default.
- Ohne gültige Version verständlichen Konfigurationsfehler anzeigen und das Experiment nicht starten.
- Im normalen Teilnehmerfluss kein Condition-Menü. Entwicklungstools nur mit explizitem `debug=1`; Admin und Kalibrierung getrennt von der Condition verwalten. Ein Debug-Condition-Selector ist optional und derzeit nicht implementiert; auch Debug benötigt eine gültige URL-Version.
- Sofort nach jsPsych-Initialisierung, vor dem ersten Trial, globale Datenproperties setzen: `experiment_version`, `customization_condition`, `predictability_condition`.
- Alle vier URL-Versionen und ungültige Werte testen. Die Condition-Architektur bei der nachfolgenden Bereinigung erhalten.

## 3. Verbindliche Ablaufreihenfolge

Aktueller Folgeauftrag: gemeinsamen Anfang für alle vier Versionen in einem gemeinsamen Modul aufbauen: Glasses/contacts → Context → Task → Practice → exakt fünf manuelle Trainings → „You have finished the practice...“-Übergang. Exakte Originaltexte verwenden; ohne vorliegende PowerPoint/PDF bleibt deren Verifikation ein dokumentierter Blocker. Die im Auftrag gelieferten Task-Sätze sind verbindlich. Vorhandene fünf Trainingsbilder dürfen vorläufig verwendet werden; temporären Status in OPEN_QUESTIONS.md kennzeichnen.

Training zeigt ausschließlich Bild und frei setz-/entfernbare Zählmarker ohne KI oder Timer. `reject`/`pass` beendet unmittelbar. Pro Trial speichern: `phase = manual_training`, `trial_index`, `stimulus_id`, `participant_verdict` (`pass`/`reject`), `participant_verdict_code` (1/2), `rt`, `manual_marker_count_at_response`. Zentrale Pass-/Reject-Codierung und deren Zuordnung in DATA_SCHEMA.md dokumentieren. Alle fünf Trainingstrials testen.

Die Verzweigung wird hier zur eindeutigen Nummerierung als ein eigener Schritt geführt.

1. Glasses/contacts check.
2. Experimentkontext.
3. Aufgabenbeschreibung.
4. Practice-Erklärung.
5. Genau 5 Training Trials ohne KI.
6. Einführung der KI.
7. Customization-Flow für Version 1/2 beziehungsweise Standard-Flow für Version 3/4.
8. Erklärung, dass die KI Fehler machen kann.
9. Genau 10 AI-Practice-Trials.
10. Psychological Ownership + Satisfaction + Trust.
11. Übergang zur Main Task.
12. Genau 30 Main-Task-Trials.
13. Satisfaction + Trust.
14. Responsibility-Szenario + Responsibility-Fragen.
15. Manipulation Checks.
16. Pattern-Fragen.
17. AI-Attitude-Fragen.
18. Abschluss und Datenspeicherung.

Items, Bildzuordnungen, konkrete Darstellungen und genaue Texte dürfen nicht aus diesen Schrittnamen erfunden werden.

## 4. Defekt- und Entscheidungsregel

### Customization-Zweig (aktueller Folgeauftrag)

- Nur Version 1/2: AI assistance introduction → Customization introduction → Agent-ID → Interface/Preview → AI mistakes information → AI practice reminder. Exakte Referenztexte; fehlende Originale als Blocker dokumentieren.
- Agent-ID: zwei Buchstaben, zwei Ziffern, Groß-/Kleinschreibung akzeptieren, uppercase als `agent_id` speichern; ungültige Eingaben blockieren.
- Vier Dimensionen: Direction (top left, top right, bottom right, bottom left), Background (dark, light), Size (large, small), Type (L, O). Startpräferenz zuerst, anschließend Alternativen; Direction zyklisch in der genannten Reihenfolge. Vollständige Reihenfolgen sichtbar anzeigen.
- Keine Voreinstellung (Nutzerentscheidung 05.11.2026): Direction startet leer, Background/Size/Type starten auf einem nicht wählbaren Platzhalter (seit 09.11.2026 „choose“). Apply und Proceed bleiben deaktiviert, bis alle vier Dimensionen aktiv gewählt sind. Grund: Ohne aktive Wahl hätten Teilnehmende ohne Änderung exakt die Standardkonfiguration erhalten und kaum Kontrolle erlebt. Die Standardbedingung (Version 3/4) ist unverändert.
- Instruktion und Kategorienamen (Nutzerentscheidung 05.11.2026): Der Satz zur festen Kategorienreihenfolge entfällt, weil er für Teilnehmende vor allem betont, was nicht änderbar ist. Neuer Wortlaut in `experiment.js`; Hinweis „Once all four categories are set“ vor Apply/Proceed; Direction-Anzeige startet mit „(click the first area)“. Kategorienamen zentral in `CUSTOMIZATION_LABELS` (`customization.js`): Search direction, Background characteristic, Letter size, Letter type. Sie gelten auch in der Standard-Preview, damit sich die Bedingungen nur in der Manipulation unterscheiden. Interne Dimensionsschlüssel und Datenfelder bleiben unverändert. In den Konfigurationspanels beider Bedingungen werden die Background-Werte als „dark areas“/„light areas“ angezeigt (`CUSTOMIZATION_VALUE_LABELS`); gespeichert wird weiterhin `dark`/`light`.
- Konfigurationsboard (Nutzerentscheidung 08./09.11.2026): Bild links; rechts Instruktion ohne Kasten und darunter ein zusammenhängendes Board. Kopfzeile mit Agent-Namen und Statusanzeige („Ready for configuration...“); links neben den vier Zeilen einmal senkrecht „Search order“. Reihenfolgen mit Nummern statt Pfeilen. Direction: die vier Bildbereiche nacheinander anklicken, der letzte ergibt sich automatisch; erneuter Klick auf eine vollständige Reihenfolge beginnt neu. Background/Size/Type: Slot ① ist ein Dropdown (was zuerst gesucht wird), Slot ② wird automatisch mit dem übrigen Wert gefüllt. ① und ② sehen gewählt gleich aus (Reihenfolge, kein Relevanzunterschied). Instruktion: „…click Apply to run a demo with your settings…“ (ohne „current“).
- Standard-Board (Nutzerentscheidung 08.11.2026): identischer Aufbau wie das Konfigurationsboard (Quadranten-Raster mit Nummern, Nummernliste, Slots ①/②), aber statisch ohne Dropdown-Pfeil, damit sich die Bedingungen nur in der Konfigurationstätigkeit unterscheiden.
- Agent-ID-Text (Nutzerentscheidung 08.11.2026): „First, give your AI agent an identification. Identifications must consist of 2 letters and 2 numbers (e.g. AI01).“
- Standard-Preview (Nutzerentscheidung 05.11.2026): „DA02 was set up with a specific search order.“ ersetzt „has learned a specific search order based on defect-occurrence probabilities“, damit der Standard-Agent nicht kompetenter wirkt als der selbst konfigurierte (möglicher Confound mit Trust/Oversight).
- Demo-Hinweis (Nutzerentscheidung 05.11.2026, geändert 08.11.2026): Das Bild-Etikett (`#preview-badge`) zeigt von Anfang an „Example component with more than 10 defects (correct verdict: Reject)“ (`PREVIEW_BADGE_TEXT`); das Beispielbild hat immer 14 Defekte. Kein Zurücksetzen mehr. Zweck: Teilnehmende sollen den roten Rahmen nicht als Fehler deuten. Bewusst im Etikett statt im Panel, weil das Panel sonst wächst und auf 1366×768-Bildschirmen knapp wird.
- Pilot-Feedback (Nutzerentscheidung 05.11.2026): Mit `feedback=1` im Studienlink folgt nach dem Debriefing eine optionale Freitextseite („Was anything in this study unclear, confusing or not working as expected? We also welcome any other feedback you may have. (optional)“), gespeichert als `pilot_feedback`. Nur für Pilots; nicht bei zurückgezogener Einwilligung. Wird nicht ausgewertet, nur zur Verbesserung des Experiments. **Ersetzt am 27.11.2026** durch das Feedbackfeld auf der Debriefing-Seite (siehe Nutzerentscheidungen 27.11.2026).
- Apply übernimmt Einstellungen und startet die Preview erneut; mehrfach nutzbar. Proceed speichert aktuelle Einstellungen dauerhaft in Teilnehmerdaten und beendet den Trial.
- Speichern: `agent_id` und je Dimension `custom_<dimension>_start`/`custom_<dimension>_order`, wobei Background als `background` benannt wird.
- Preview auf echter Stimulusdatei, nicht interaktive Ringe; vorhandene Anfangsvorlage nicht paraphrasieren, während der Suche `... searching ...`, am Ende Final verdict. Danach Apply/Proceed erneut nutzbar.
- `SEARCH_STEP_MS` zentral in config.js zunächst 15 ms. 32 Kombinationen entsprechen 480 ms; Diskrepanz zu ungefähr 4 Sekunden dokumentieren, nicht auf 125 ms korrigieren. Version 1/2 und wiederholtes Apply testen.

### Standard-Zweig (aktueller Folgeauftrag)

- Ausschließlich Version 3/4, Agent DA02. Reihenfolge: Einführung der Markierungs-/Pass-/Reject-Hilfe → Funktionen kennenlernen → Standard-Preview → Änderungswünsche → passende bedingte Freitextfragen → AI mistakes information → AI practice reminder.
- Preview ohne Einstellmöglichkeiten, mit Preview und Proceed. Dieselbe Suchengine wie Customization, feste zentral definierte Reihenfolge mit Direction, Background, Size, Type. Keine zusätzliche Colour-Dimension aus widersprüchlichen Screens ableiten.
- Hauptfrage exakt: „If you were able to change anything about the agent‘s features to improve it, what would it be?“ Optionen exakt: „The agent‘s name“, „The agent‘s search strategy“, „Something else“, „I wouldn‘t change anything“.
- Mehrfachauswahl nur bei durch Referenz bestätigten Checkboxen. Ohne diesen Beleg Einzelwahl und fehlende Layoutangabe dokumentieren.
- Folgefragen passend zur Auswahl: „How would you change the agent‘s name?“, „How would you change the agent‘s search strategy?“, „What else would you change and how?“. Bei keiner Änderung keine Folgefrage. Auswahlen und Freitexte eindeutig speichern.
- Textinkonsistenz „Colour blue → orange“ gegenüber „Size large → small“ in OPEN_QUESTIONS.md dokumentieren. Version 3/4 bis zur Grenze vor AI Practice testen.

### Globale Defektregel (für alle Zweige)

- Jedes L und jedes O ist ein Defekt, unabhängig von Farbe und Größe.
- Alle anderen Buchstaben sind keine Defekte.
- Mehr als 10 Defekte: `reject`.
- 10 oder weniger Defekte: `pass`.

## 5. Interaktion und Navigation

- Im Training ohne KI dürfen Teilnehmende eigene Kreise als Zählhilfe setzen und wieder entfernen.
- Sobald die KI eingesetzt wird, dürfen Teilnehmende keine Kreise setzen, entfernen oder verändern.
- Die menschliche Aufgabe in KI-Trials besteht ausschließlich darin, `pass` oder `reject` zu klicken.
- Kein Trial darf durch ein Zeitlimit automatisch beendet werden; keine Timeouts für Teilnehmerantworten.
- Informationsseiten enden ausschließlich über ihren vorgesehenen Button.
- Ist kein spezieller Buttontext in der Referenz vorgesehen, lautet der Buttontext `Next`.

### Gezielte Bereinigung der Altlogik (aktueller Folgeauftrag)

- Alte Antwortdauer-/Driftparameter, Driftberechnung, Ringversatz und automatische Countdown-Enden entfernen.
- Recalibrate, den ausschließlich damit verknüpften Abbruchzustand und Admin-Skip innerhalb regulärer Trials entfernen; überholte automatische Fixationstrials ebenfalls entfernen.
- KI-Ringe standardmäßig nicht interaktiv rendern. Entfernbare Trainingsmarker über eine getrennte Funktion oder einen expliziten Interaktivitätsparameter bereitstellen.
- Zeitgesteuerte KI-Suchanimationen bleiben erlaubt; sie dürfen keinen Teilnehmer-Trial beenden.
- `Final Anomaly Scan` nur entfernen, wenn er ausschließlich zur alten Driftlogik gehört. Bestehende CSV-Markierungen nicht durch die Bereinigung verlieren.
- Nach der Änderung projektweit nach `RUNDEN_DAUER`, `trial_duration`, `setTimeout`, `countdown`, `Recalibrate`, `berechneDrift`, `wird_verschoben`, `ANZAHL_DRIFT` suchen und Treffer auf unbeabsichtigte Laufzeitverwendung prüfen.

## 6. Referenztreue und participant-facing Inhalte

- Texte und Fragen aus der Referenz nicht eigenmächtig umformulieren.
- Interne PowerPoint-Anmerkungen wie `Customization Condition`, `Standard Condition` oder `Predictability` nicht Teilnehmenden anzeigen.
- Bestehende Codekommentare mit Hinweisen auf Vorlagen sind kein Ersatz für die Originalquellen.
- Benötigt werden PowerPoint/PDF-Referenz, Excel-Spezifikation mit mindestens vier Sheets sowie Pre_PO- und Post_PO-Bilder. Deren Verfügbarkeit ausdrücklich prüfen.

## 7. Daten und Export

### Gemeinsame AI-Trial-Laufzeit (aktueller Folgeauftrag)

- Alte KI-Hauptrunden durch eine gemeinsame `createAiTrial()` für genau 10 AI-Practice- und 30 Main-Trials ersetzen. Eingaben: Stimulus, Symbolmetadaten, konkrete KI-Markierungen, Plan-Verdict, Condition und aktuelle Suchreihenfolge.
- Ablauf: Bild/Agent-Panel → Suchvisualisierung → geplante KI-Ringe → Final Verdict → Pass-/Reject-Klick → sofortiges Trial-Ende. Keine Ringbearbeitung, Recalibration, Countdowns, Antworttimeouts oder automatischen Trial-Enden.
- Empfehlung direkt aus Plan als PASS/REJECT, mit grün/rot unterstützt; getrennt von Teilnehmerbuttons. Fehlende gültige Pläne nicht durch ad-hoc-Markierungen ersetzen.
- Pro Trial mindestens phase, trial_index, stimulus_id, experiment_version, customization_condition, predictability_condition, agent_id, specified_misses, specified_false_alarms, agent_verdict, participant_verdict, participant_verdict_code, agreement_with_agent, response_correct bei eindeutiger Ground Truth, rt, search_animation_duration_ms und konkrete Miss-/FA-/Markierungs-IDs speichern. Keine redundanten Symboltabellen in Antwortdaten.
- PASS/REJECT, High/Low und Customization/Standard testen. Verbleibende Quellenfehler dürfen nicht umgangen werden.

### Reproduzierbares Predictability-Preprocessing (aktueller Folgeauftrag)

- Keine zufällige Neuverteilung zur Laufzeit. Fester Seed und konkrete Symbolzuordnungen in generierten JSONs.
- Pro KI-Trial `ai_marked_symbol_ids`, daraus `miss_symbol_ids` (nicht markierte L/O) und `false_alarm_symbol_ids` (markierte Nicht-L/O). Defekte unabhängig von Farbe/Größe; Anzahlen exakt aus Excel.
- High: alle Fehler orange; Größe und Buchstaben soweit durch Symbole möglich ausgewogen. Mathematisch unerfüllbare Vorgaben als Validation Error behandeln.
- Low: Fehler möglichst gleichmäßig über orange/blau, klein/groß und Buchstaben verteilen. Sequenzielle Fehlerliste darf bei Farbe, Größe oder Buchstabe keine Serie länger als zwei enthalten.
- High/Low müssen je Trial dieselben Miss-/FA-Anzahlen und den exakten Excel-Verdict behalten.
- Validierungen `validateHighPredictability`, `validateLowPredictability`, `validateMissCount`, `validateFalseAlarmCount`, `validateAgentVerdict` automatisiert ausführen. Bei Fehlern Build abbrechen, keine ungültigen Trialdateien exportieren.
- Vier Pläne erzeugen, sofern Quellen/Constraints gültig sind: v1 customization-low, v2 customization-high, v3 standard-low, v4 standard-high. Offene Assetzuordnung nicht stillschweigend bestätigen.

### Import der tatsächlichen Quelldateien (aktueller Folgeauftrag)

- Nutzerbestätigte Zuordnung: PrePO 1–16 = ZIP-Zähler 10–25; Main 1–23 = 26–48; Main 24 ausdrücklich = (50), nicht (49); Main 25–30 = 51–56. ZIP (49) als superseded ignorieren, erhalten und die Ausnahme explizit im Source Mapping dokumentieren. Keine alleinige allgemeine Nummernformel als Zuordnungsgrundlage.

- Tatsächliche Excel- und Pre_PO-/Post_PO-Quellen prüfen; keine fehlenden Werte/Dateizuordnungen erfinden. Die inzwischen bereitgestellte Arbeitsmappe ist Stimuli_log.xlsx, mit Training, PrePO, PostPO, Generator Settings als ersten vier Sheets.
- Reproduzierbarer Build unter scripts/, Roh-Excel unverändert. Statische JSONs für Training, AI Practice und Main Task erzeugen, wenn die Quellzuordnung eindeutig geklärt ist.
- KI-Trialfelder mindestens phase, trial_index, stimulus_id, image_path, symbol_table_path, specified_misses, specified_false_alarms, agent_verdict. Misses, False Alarms und vorgegebene Verdicts exakt aus Excel übernehmen, nicht aus Kreisen rekonstruieren.
- Exakt 10 AI-Practice- und 30 Main-Task-Trials. Ohne explizite Auswahlspalte erste 10 beziehungsweise 30 verwenden. Pre_PO gehört zu AI Practice, Post_PO zu Main. SOURCE_MAPPING.md mit Sheet/Trial/Dateien/Misses/FAs/Verdict erstellen.
- Predictability-Zuweisung in diesem Schritt noch nicht umstellen. Mehrdeutige Asset-Zuordnungen blockieren finale Outputs bis zur Klärung.

- Likert-Antworten als Zahlen 1–7 speichern; sichtbare Skalenlabels allein erfüllen diese Vorgabe nicht.
- Yes/No zentral und leicht änderbar codieren: `1 = Yes`, `2 = No`.
- JATOS-Datenexport grundsätzlich erhalten (docs/JATOS.md); er ersetzt auf Nutzerauftrag den früheren OSF/DataPipe-Export.

## 8. Codebefunde der ersten Bestandsaufnahme (historisch, nicht Soll)

Die folgende Tabelle beschreibt den Stand vor Einführung von `conditions.js`. Aktuelle Condition-Verwaltung und Änderungen sind in CURRENT_STATE.md im Abschnitt „Aktueller Stand der Condition-Architektur“ dokumentiert. Insbesondere alte Gruppen und fehlende Low/High-Metadaten gelten inzwischen als abgelöst.

| Bereich | Nachweisbarer Bestand |
| --- | --- |
| Technik | Statische HTML/CSS/JavaScript-Anwendung; `index.html` lädt jsPsych 7.3.4, HTML-Button-, Survey-Text- und Survey-Likert-Plugins, PapaParse 5.4.1 und das Pipe-Plugin über CDNs. |
| Konfiguration | `config.js` enthält OSF-Experiment-ID, zufällige Teilnehmerkennung und CSV-Dateinamen sowie globale Parameter. Konfiguriert sind 5 Trainingstrials und 80 reguläre Runden. |
| Alte Gruppen | `experiment.js`: Gruppe 1 = Standard, Gruppe 2 = Customization, Gruppe 3 = Admin Skip. Die vierte Menüoption startet eine Kalibrierung und ist keine vierte Experimentalversion. |
| Stimuli | 70 reguläre JPG/CSV-Paare (`stimulus_001` bis `stimulus_070`) und 5 Trainingspaare (`stimulus_training_001` bis `stimulus_training_005`). |
| Geometrie | Code rechnet mit Originalkoordinaten auf 1920 × 1080 und skaliert die Ringe anhand der Containerbreite. Dies ist eine Codeannahme, keine hier bestätigte Bildspezifikation. |
| CSV | Alle Tabellen enthalten `shape`, `center_x`, `center_y`, `color_hex`, `size_px`, `is_small`, `rotation`, `bg_luminance`, `bg_dark`. Reguläre Tabellen zusätzlich `ist_fehler`, `bekommt_kreis`. |
| KI-Konfiguration | Feste Kategorienfolge Direction → Background → Size → Type; Standardwerte top left / dark / large / L. Standard-KI-Name DA02; Customization verlangt zwei Buchstaben und zwei Ziffern. Keine Bestätigung dieser Vorgaben ohne Referenz. |
| Bisherige KI | CSV-Markierung über `bekommt_kreis`, fünf Rendergruppen und exponentieller räumlicher Drift nach Runde 9. Keine Low-/High-Predictability-Verzweigung. |
| Daten | Training speichert Runde, Trainingsflag und Pass/Reject-Entscheidung. KI-Runden speichern alte Gruppe, Beendigungsgrund und Ringkorrektur-Zähler. Brillencheck speichert `wearing_glasses` global als 1/0; dies ist kein Yes/No-Item. |
| Export | `initJsPsych.on_finish` sendet CSV per POST an `https://pipe.jspsych.org/api/data/`; Admin zeigt stattdessen Daten an. |

Die bekannten Abweichungen stehen in [CURRENT_STATE.md](CURRENT_STATE.md). Bestehende Werte, Items und Algorithmen dürfen ohne Referenz nicht als neue Spezifikation übernommen werden.
