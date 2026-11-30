/**
 * GLOBALE EINSTELLUNGEN (Configuration)
 */

// Datenspeicherung: JATOS (jatos.js, siehe docs/JATOS.md). Keine ID nötig; die Daten
// gehen an die Studie auf dem JATOS-Server, von dem die Seite geladen wurde.

// Prolific: Completion-URL aus den Prolific-Studieneinstellungen hier einfügen,
// z. B. "https://app.prolific.com/submissions/complete?cc=ABC123".
// Leer lassen ("") = keine Weiterleitung. Weitergeleitet wird nur, wenn der Link
// von Prolific kommt (PROLIFIC_PID und SESSION_ID in der URL) und JATOS die Daten bestätigt hat.
const PROLIFIC_COMPLETION_URL = "";

// Angaben für Einwilligung und Debriefing. Platzhalter in [ ] VOR DER LIVESCHALTUNG ERSETZEN!
const STUDY_INSTITUTE = "Institute of System Architectures in Aeronautics";
const CONTACT_EMAIL = "anna.spier@dlr.de";
const DPO_CONTACT = "[DPO CONTACT]";
const PAYMENT_AMOUNT = "[AMOUNT]";

// Experiment-Parameter
const ANZAHL_TRAINING_RUNDEN = 5; 
// Shared verdict coding; see docs/DATA_SCHEMA.md. Independent of Yes/No coding.
const VERDICT_CODES = Object.freeze({ pass: 1, reject: 2 });
const YES_NO_CODES = Object.freeze({ yes: 1, no: 2 });
// Ring-paced search (user decision 11.11.2026): the agent runs through its 32 search steps in a base tick of
// SEARCH_TICK_MS; a step that reveals at least one ring is held for the phase's ring interval, empty steps pass
// after one tick. The order of ring appearance therefore shows the configured order, at nearly unchanged duration.
const SEARCH_TICK_MS = 30;
const SEARCH_RING_MS = Object.freeze({ ai_practice: 400, main_task: 250 });
// Configuration demo: same pacing as the calibration block ('normal'); slow/fast selectable on the page.
const PREVIEW_SEARCH_RING_MS = 400;
// Supervisor feedback 16.11.2026: the agent starts searching only after a short pause, so participants can first
// orient themselves on the image; Pass/Reject become available once the verdict is shown.
const AI_START_DELAY_MS = Object.freeze({ ai_practice: 1500, main_task: 1000 });
// Each search area stays active for at least this long (also areas without findings), in all phases and the demo,
// so the order of the areas can be followed.
const SEARCH_AREA_MIN_MS = 600;
// User decision 27.11.2026: every search step stays visible for at least this long (also steps without a ring), so
// the current step and the search log can be followed. In the main task this equals the ring interval (250 ms), so the
// pacing does not reveal where the agent marked something.
const SEARCH_STEP_MIN_MS = 250;
let participantCustomization = null;

// Probanden-ID und Dateiname
const subject_id = crypto.randomUUID();
const dateiName = `proband_${subject_id}.csv`;

// Die dynamische Suchkonfiguration (unabhängig von der Versionsnummer)
let probandenConfig = [
    { category: 'direction', value: STANDARD_SEARCH_STARTS.direction, label: 'Direction', valueLabel: STANDARD_SEARCH_STARTS.direction.replaceAll('_', ' ') },
    { category: 'bg', value: STANDARD_SEARCH_STARTS.background, label: 'Background', valueLabel: STANDARD_SEARCH_STARTS.background + ' areas' },
    { category: 'size', value: STANDARD_SEARCH_STARTS.size, label: 'Size', valueLabel: STANDARD_SEARCH_STARTS.size },
    { category: 'type', value: STANDARD_SEARCH_STARTS.type, label: 'Type', valueLabel: STANDARD_SEARCH_STARTS.type }
];

// Original-Auflösung der Bilder (für dynamische Skalierung)
const ORIGINAL_BILD_BREITE = 1920;
const ORIGINAL_BILD_HOEHE = 1080;
