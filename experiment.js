/**
 * HAUPTABLAUF DES EXPERIMENTS
 */

// The condition comes from ?version= or, for links without it, from the JATOS batch session.
const startExperiment = (condition, conditionSource) => {
const search = studySearch(); // the study link's parameters, also inside JATOS
const debugEnabled = isExperimentDebugEnabled(search);

if (!condition && conditionSource === 'jatos_failed') {
    document.body.innerHTML = `
        <main style="max-width: 650px; margin: 15vh auto; padding: 24px; font-family: sans-serif;">
            <h1>The study could not be started</h1>
            <p>The study could not be prepared due to a connection problem. Please return the study on Prolific. We apologise for the inconvenience.</p>
        </main>`;
    return;
}
if (!condition) {
    document.body.innerHTML = `
        <main style="max-width: 650px; margin: 15vh auto; padding: 24px; font-family: sans-serif;">
            <h1>Configuration error</h1>
            <p>The experiment link is missing a valid version. Please use the complete link provided by the study team, or contact them for a corrected link.</p>
            <p>The URL must contain exactly one version parameter: ?version=1, ?version=2, ?version=3 or ?version=4.</p>
        </main>`;
    return;
}

let aiName = condition.agentNameMode === 'fixed' ? condition.fixedAgentName : "AI AGENT";

let submitted = false;
// Progress bar: advances by one equal step after every screen ("Next").
// The total is counted from the timeline right before the start (only the participant's own branch).
// Optional pages (e.g. follow-up text boxes) are included in the total; if they are skipped,
// their steps are added at that moment, so the bar never moves backwards.
let progressDone = 0, progressTotal = 0;
function countScreens(nodes) {
    let n = 0;
    for (const node of nodes) {
        if (!node || node.progress_ignore) continue;
        if (!Array.isArray(node.timeline)) { n += 1; continue; }
        const active = node.progress_optional || !node.conditional_function || node.conditional_function();
        if (!active) continue;
        const size = countScreens(node.timeline);
        n += size;
        if (node.conditional_function) {
            // If a counted block is skipped later on, count its screens as done.
            const original = node.conditional_function;
            node.conditional_function = function() {
                const run = original.apply(this, arguments);
                if (!run) { progressDone += size; showProgress(); }
                return run;
            };
        }
    }
    return n;
}
function showProgress() {
    // The last screen shows 100 %.
    const share = progressTotal > 1 ? Math.min(1, progressDone / (progressTotal - 1)) : 0;
    jsPsych.setProgressBar(share);
    const container = document.getElementById('jspsych-progressbar-container');
    if (!container) return;
    let label = container.querySelector('.progress-pct');
    if (!label) {
        label = document.createElement('span');
        label.className = 'progress-pct';
        container.appendChild(label);
    }
    label.textContent = `${Math.round(share * 100)}%`;
}
function updateProgress(data) {
    if (data.progress_ignore) return;
    progressDone += 1;
    showProgress();
}

const jsPsych = initJsPsych({
    show_progress_bar: true,
    auto_update_progress_bar: false,
    message_progress_bar: '',
    on_trial_start: trial => { installTextPageLayout(); return showProgress(trial); },
    on_trial_finish: updateProgress,
    on_finish: function() {
        setLeaveWarning(false);
        if (submitted) showSubmission(jsPsych, debugEnabled);
    }
});

// Register before building/running any trial, including development screens.
jsPsych.data.addProperties({
    subject_id,
    agent_id: condition.agentNameMode === 'fixed' ? condition.fixedAgentName : null,
    ...Object.fromEntries(['PROLIFIC_PID', 'STUDY_ID', 'SESSION_ID'].filter(key => new URLSearchParams(search).has(key)).map(key => [key, new URLSearchParams(search).get(key)])),
    experiment_version: condition.version,
    condition_assignment: conditionSource,
    customization_condition: condition.customizationCondition,
    predictability_condition: condition.predictabilityCondition
});

var timeline = [];

// ==========================================
// 1. DEVELOPMENT TOOLS (only with an explicit ?debug=1)
// ==========================================
let chose_calibration = false;

const main_menu = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `
        <div style="background:#0f172a; padding:40px; color:white; font-family:sans-serif; text-align:center; border-radius: 8px; max-width: 600px; margin: 40px auto; border: 1px solid #334155;">
            <h1 style="color:#deff9a; margin-top:0;">Development Tools</h1>
            <p>Version ${condition.version}; debug run (no upload).</p>
        </div>
    `,
    choices: ['Continue with URL version', 'Skip pass/reject trials', 'Eyetracker Kalibrierung'],
    data: { progress_ignore: true },
    on_finish: function(data) { 
        chose_calibration = data.response === 2; // Startet die Schleife für Kalibrierung neu
        // Debug only: skip training, AI practice and main task (all pass/reject trials).
        if (data.response === 0) window.debugSkipTrials = false;
        if (data.response === 1) window.debugSkipTrials = true;
    }
};

const calibration_screen = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `
        <div style="position: relative; width: 90vw; max-width: 1200px; aspect-ratio: 1920/1080; background: #222; margin: 0 auto; border: 2px solid #555;">
            <!-- 9 Rote Punkte -->
            <div style="position:absolute; top:5%; left:5%; width:24px; height:24px; background:red; border-radius:50%; transform:translate(-50%, -50%);"></div>
            <div style="position:absolute; top:5%; left:50%; width:24px; height:24px; background:red; border-radius:50%; transform:translate(-50%, -50%);"></div>
            <div style="position:absolute; top:5%; left:95%; width:24px; height:24px; background:red; border-radius:50%; transform:translate(-50%, -50%);"></div>
            
            <div style="position:absolute; top:50%; left:5%; width:24px; height:24px; background:red; border-radius:50%; transform:translate(-50%, -50%);"></div>
            <div style="position:absolute; top:50%; left:50%; width:24px; height:24px; background:red; border-radius:50%; transform:translate(-50%, -50%);"></div>
            <div style="position:absolute; top:50%; left:95%; width:24px; height:24px; background:red; border-radius:50%; transform:translate(-50%, -50%);"></div>
            
            <div style="position:absolute; top:95%; left:5%; width:24px; height:24px; background:red; border-radius:50%; transform:translate(-50%, -50%);"></div>
            <div style="position:absolute; top:95%; left:50%; width:24px; height:24px; background:red; border-radius:50%; transform:translate(-50%, -50%);"></div>
            <div style="position:absolute; top:95%; left:95%; width:24px; height:24px; background:red; border-radius:50%; transform:translate(-50%, -50%);"></div>
            
            <!-- Ausgelagerter Text -->
            <p style="position: absolute; bottom: -60px; left: 50%; transform: translateX(-50%); width: 100%; color: white; text-align: center; font-family: sans-serif; font-size: 18px; margin: 0;">Eyetracker-Kalibrierung (9-Punkt). Bitte Punkte fixieren.</p>
        </div>
    `,
    choices: ['Kalibrierung beendet (Zurück zum Menü)'],
    data: { progress_ignore: true }
    // HIER wurde die conditional_function entfernt!
};

// Schleife, die so lange läuft, wie "Eyetracker" ausgewählt wird
if (debugEnabled) timeline.push({
    progress_ignore: true,
    timeline: [
        main_menu, 
        {
            // HIER wird der Screen jetzt als Unter-Timeline geprüft
            timeline: [calibration_screen],
            conditional_function: function() { 
                return chose_calibration; 
            }
        }
    ],
    loop_function: function() { return chose_calibration; }
});

// All versions use the same beginning, without condition-dependent branches.
timeline.push(...createCommonBeginning(jsPsych));

// ==========================================
// 4. KI INTRO & CUSTOMIZATION
// =========================================

// 2. NEU: Erstes Textfenster (DA02 Aufgaben)
const standard_intro_new_1 = {
    type: jsPsychHtmlButtonResponse,
    stimulus: function() {
        aiName = condition.fixedAgentName;
        
        return `
        <div style="background:#0f172a; padding:40px; color:white; font-family:sans-serif; text-align:center; border-radius: 8px; max-width: 700px; margin: 40px auto; border: 1px solid #334155;">
        <h2 class="page-title">Your Role</h2>
            <p style="font-size: 22px; line-height: 1.6; margin-bottom: 20px;">
                The AI <strong><i>${condition.fixedAgentName}</i></strong> will assist by marking defects and providing a ${REJECT_WORD} or ${PASS_WORD} recommendation for each component.
            </p>
            <p style="font-size: 22px; line-height: 1.6; margin-bottom: 30px;">
                Your task remains to classify each part as ready to proceed (${PASS_WORD}) or defective (${REJECT_WORD}).
            </p>
            <button id="next-btn-std-1" class="action-btn btn-start" style="padding: 12px 30px;">Next</button>
        </div>
        `;
    },
    choices: [],
    on_load: function() {
        document.getElementById('next-btn-std-1').addEventListener('click', () => jsPsych.finishTrial());
    }
};

// 3. NEU: Zweites Textfenster (Exploration & Evaluation)
const standard_intro_new_2 = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `
    <div style="background:#0f172a; padding:40px; color:white; font-family:sans-serif; text-align:center; border-radius: 8px; max-width: 700px; margin: 40px auto; border: 1px solid #334155;">
        <h2 class="page-title">Get to Know the Agent</h2>
        <p style="font-size: 22px; line-height: 1.6; margin-bottom: 30px;">
            Before working together with the AI agent, please take some time to explore its functions. Note that you will later be asked to evaluate it in your role as a defect inspector.
        </p>
        <button id="next-btn-std-2" class="action-btn btn-start" style="padding: 12px 30px;">Next</button>
    </div>
    `,
    choices: [],
    on_load: function() {
        document.getElementById('next-btn-std-2').addEventListener('click', () => jsPsych.finishTrial());
    }
};

// Filled below after the shared mistakes/reminder screens have been defined.
const standardBranch = {
    timeline: [],
    conditional_function: function() { return !condition.customizationEnabled; }
};
timeline.push(standardBranch);

const customization_intro_new_1 = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `
    <div style="background:#0f172a; padding: 60px 40px; color:white; font-family:sans-serif; text-align:center; border-radius: 8px; max-width: 700px; margin: 40px auto;">
        <h2 class="page-title">Your Role</h2>
        <p style="font-size: 24px; line-height: 1.4; margin-bottom: 30px;">
            The AI will assist by marking defects and providing a ${REJECT_WORD} or ${PASS_WORD} recommendation for each component.
        </p>
        <p style="font-size: 24px; line-height: 1.4; margin-bottom: 40px;">
            Your task remains to classify each part as ready to proceed (${PASS_WORD}) or defective (${REJECT_WORD}).
        </p>
        <button id="next-btn-cust-1" class="action-btn btn-start" style="padding: 12px 30px;">Next</button>
    </div>
    `,
    choices: [],
    on_load: function() {
        document.getElementById('next-btn-cust-1').addEventListener('click', () => jsPsych.finishTrial());
    }
};

const customization_intro_new_2 = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `
    <div style="background:#0f172a; padding: 60px 40px; color:white; font-family:sans-serif; text-align:center; border-radius: 8px; max-width: 700px; margin: 40px auto;">
        <h2 class="page-title">Customize the Agent</h2>
        <p style="font-size: 24px; line-height: 1.4; margin-bottom: 40px;">
            Please help to create the AI agent according to your style of performing the task. Before working together with the agent, please take some time to customize it using the customization interface on the next page to suit your role as a defect inspector.
        </p>
        <button id="next-btn-cust-2" class="action-btn btn-start" style="padding: 12px 30px;">Next</button>
    </div>
    `,
    choices: [],
    on_load: function() {
        document.getElementById('next-btn-cust-2').addEventListener('click', () => jsPsych.finishTrial());
    }
};


const customization_name_trial = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `
        <div style="background:#0f172a; padding:40px; color:white; font-family:sans-serif; text-align:center; border-radius: 8px; max-width: 600px; margin: 40px auto; border: 1px solid #334155;">
            <h2 style="color:#deff9a; margin-top:0;">Agent Identification</h2>
            <p style="margin-bottom: 20px; font-size: 18px; line-height: 1.5; text-align: left;">First, give your AI agent an identification. Identifications must consist of 2 letters and 2 numbers (e.g. AI01).</p>
            
            <!-- NEU: Versteckte Fehlermeldung, falls die Eingabe falsch ist -->
            <div id="name-error-msg" style="color:#d9534f; display:none; margin-bottom:15px; font-weight:bold; background: rgba(217, 83, 79, 0.1); padding: 10px; border-radius: 4px;">
                Please enter exactly 2 letters followed by 2 numbers (e.g., AI01).
            </div>
            
            <input type="text" id="ai-name-input" style="padding:10px; font-size:20px; margin-bottom:30px; border-radius: 4px; border: none; text-align: center; width: 100%; max-width: 200px;" placeholder="AI01" maxlength="4"><br>
            <button id="save-name-btn" class="action-btn btn-start" style="padding: 12px 30px;">Next</button>
        </div>
    `,
    choices: [],
    on_load: function() {
        document.getElementById('save-name-btn').addEventListener('click', function() {
            const inputVal = document.getElementById('ai-name-input').value.trim();
            const errorMsg = document.getElementById('name-error-msg');
            
            // NEU: Regex-Prüfung - ^[a-zA-Z]{2} = 2 Buchstaben, \d{2}$ = 2 Zahlen am Ende
            const namePattern = /^[a-zA-Z]{2}\d{2}$/;
            
            if(namePattern.test(inputVal)) {
                errorMsg.style.display = 'none'; // Fehler verstecken
                aiName = inputVal.toUpperCase();
                jsPsych.data.addProperties({ agent_id: aiName });
                jsPsych.finishTrial({ agent_id: aiName });
            } else {
                errorMsg.style.display = 'block'; // Fehler anzeigen
            }
        });
    }
};

let disposeCustomization = () => {};
const customization_settings_trial = {
    type: jsPsychHtmlButtonResponse,
    stimulus: function() {
        // Die Kategorien sind jetzt fest vorgegeben, nur noch die Werte sind wählbar
        // Background, size, type: choose the first value in a dropdown; the remaining value fills slot 2 automatically.
        function makeRow(id, dimension) {
            return `
            <div id="row-${id}" class="cfg-row">
                <strong>${customizationLabelHtml(dimension)}:</strong>
                ${orderSelectPair(dimension, id)}
                <output id="order-${id}"></output>
            </div>`;
        }

        return `
        <style>
            .preview-pass { border: 4px solid #5cb85c !important; box-shadow: 0 0 15px rgba(92, 184, 92, 0.5) !important; transition: all 0.3s; }
            .preview-reject { border: 4px solid #d9534f !important; box-shadow: 0 0 15px rgba(217, 83, 79, 0.5) !important; transition: all 0.3s; }
        </style>

        <!-- Bild links; rechts oben die Instruktion (ohne Kasten), darunter ein zusammengehoeriges Einstell-Board -->
        <div class="preview-layout cfg-layout">

                <div id="preview-image-wrapper" style="grid-area: img; position:relative; width: min(100%, calc((100vh - 110px) * 1.25)); justify-self: end; aspect-ratio: 1000/800; background: #222; border: 2px solid #555; border-radius: 4px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.5);">
                    <img id="preview-image" src="bilder/preview_stimulus.jpg" style="position:absolute; top:0; left:0; width:100%; height:100%; object-fit:contain;" />
                    <div id="preview-badge" style="position:absolute; bottom:10px; left:10px; background:rgba(0,0,0,0.7); color:white; padding:5px 10px; border-radius:4px; font-weight:bold;">${PREVIEW_BADGE_TEXT}</div>
                </div>

                <div id="instructions-text" class="cfg-instructions">
                    <h2 class="page-title">Customize the Search Order</h2>
                    Think about how you searched the images during the training. You can set <strong>${aiName}</strong>'s search order to match your own approach by choosing what it should search first in each category. For <em>${CUSTOMIZATION_LABELS.direction}</em>, click the four image areas in the order in which you search them.<span style="display:block; height:6px;"></span>
                    Once all four categories are set, click <strong>Apply</strong> to run a demo with your settings (as often as you like). After a demo, click <strong>Proceed</strong> once you are ready to practice the task with your agent.
                </div>

                <div class="cfg-board">
                    <div class="cfg-head">
                        <span class="cfg-name">${aiName}</span>
                        <div id="status-text" class="cfg-status"><span class="cfg-idle">Ready for configuration...</span></div>
                    </div>
                    <div class="cfg-order">
                        <div class="cfg-order-label">Search order</div>
                        <div class="cfg-rows">
                            <div id="row-1" class="cfg-row">
                                <strong>${customizationLabelHtml('direction')}:</strong>
                                <div id="dir-grid" aria-label="Click the four image areas in the order you search them">
                                    <div class="dir-cell" data-q="top_left" role="button" tabindex="0" title="top left"></div>
                                    <div class="dir-cell" data-q="top_right" role="button" tabindex="0" title="top right"></div>
                                    <div class="dir-cell" data-q="bottom_left" role="button" tabindex="0" title="bottom left"></div>
                                    <div class="dir-cell" data-q="bottom_right" role="button" tabindex="0" title="bottom right"></div>
                                </div>
                                <output id="order-1"></output>
                            </div>
                            ${makeRow(2, 'background')}
                            ${makeRow(3, 'size')}
                            ${makeRow(4, 'type')}
                        </div>
                    </div>
                    <div class="cfg-foot">
                        <div class="cfg-speed">Demo speed:
                            <select id="preview-speed">
                                <option value="700">slow</option>
                                <option value="400" selected>normal</option>
                                <option value="150">fast</option>
                            </select>
                        </div>
                        <button id="apply-btn" class="action-btn" style="background:#555; padding: 9px 18px; width: 120px;">Apply</button>
                        <button id="proceed-btn" class="action-btn btn-start" style="padding: 9px 18px; width: 120px;">Proceed</button>
                    </div>
                </div>
        </div>
        `;
    },
    choices: [],
    on_load: function() {
        disposeCustomization = mountCustomizationPreview(jsPsych, aiName);
    },
    on_finish: function() { disposeCustomization(); }
};

// ==========================================
// NEUE SCREENS NACH DER KONFIGURATION
// ==========================================
// Customization only: short "saving" feedback after Proceed (supports the cover story).
const customization_saved_trial = {
    type: jsPsychHtmlButtonResponse,
    stimulus: function() {
        return `<div style="max-width: 600px; margin: 40px auto;">
            <p id="save-status"><span class="ai-thinking">Saving settings for <strong>${aiName}</strong></span></p>
            <button id="saved-next-btn" class="action-btn btn-start" style="padding: 12px 30px; visibility: hidden;">Next</button>
        </div>`;
    },
    choices: [],
    data: { phase: 'customization_saved' },
    on_load: function() {
        const timer = setTimeout(() => {
            document.getElementById('save-status').innerHTML = `&#10003; The settings for <strong>${aiName}</strong> have been saved.`;
            document.getElementById('saved-next-btn').style.visibility = 'visible';
        }, 1500);
        document.getElementById('saved-next-btn').addEventListener('click', () => { clearTimeout(timer); jsPsych.finishTrial(); });
    }
};
    
// Error explanation (02.12.2026): both conditions get the same vague technical cause right after the first sentence;
// High adds that the errors mainly concern orange symbols (instructed predictability; pilot: nobody in High noticed
// the pattern without a hint). No 'In testing' sentence (that would imply High was tested and Low was not).
// 'orange' in a darker orange (#C25E00, readable on white; not bold), decision 02.12.2026.
function errorExplanation() {
    const base = 'Its errors result from technical limitations of its image analysis that cannot be fully eliminated';
    return condition.predictabilityCondition === 'high'
        ? `${base} and mainly lead to errors on <span style="color:#C25E00;">orange</span> symbols.`
        : `${base}.`;
}

const ai_mistakes_trial = {
    type: jsPsychHtmlButtonResponse,
    stimulus: function() {
        return `
        <div style="background:#0f172a; padding:40px; color:white; font-family:sans-serif; text-align:center; border-radius: 8px; max-width: 760px; margin: 40px auto; border: 1px solid #334155;">
        <h2 class="page-title">Agent Errors</h2>
            <p style="font-size: 20px; line-height: 1.6; margin-bottom: 16px;">
            Like all systems of this type, <strong>${aiName}</strong> can make mistakes. ${errorExplanation()} Its ${PASS_WORD}/${REJECT_WORD} recommendation is based on the number of defects it has marked.
            </p>
            <!-- Error types (feedback 11.11.2026): how marking errors arise and what they do to the verdict; the colour hint for DET is only in errorExplanation() above. -->
            <div class="error-types">
                <p>Two kinds of marking errors can occur:</p>
                <ul>
                    <li><strong>Missed defect:</strong> an L or O is not marked. Too few marks can lead to a wrong ${PASS_WORD}.</li>
                    <li><strong>False marking:</strong> another letter (T or Q) is marked. Too many marks can lead to a wrong ${REJECT_WORD}.</li>
                </ul>
                <p>Both kinds of errors can occur in the same component.<br>Both a wrong ${PASS_WORD} and a wrong ${REJECT_WORD} should be avoided equally.</p>
            </div>
            <!-- 04.12.2026: accuracy sentence moved below the error types, before the task reminder. -->
            <p style="font-size: 20px; line-height: 1.6; margin-bottom: 16px;">Under the operating conditions used here, <strong>${aiName}</strong> classifies approximately 90% of individual symbols correctly.</p>
            <p style="font-size: 20px; line-height: 1.6; margin-bottom: 30px;">
            <strong>Your task is still to make the final assessment for each component based on its number of defects by clicking ${PASS_WORD} or ${REJECT_WORD}.</strong>
            </p>
            <button id="next-btn-1" class="action-btn btn-start" style="padding: 12px 30px;">Next</button>
        </div>
        `;
    },
    choices: [],
    on_load: function() {
        document.getElementById('next-btn-1').addEventListener('click', () => jsPsych.finishTrial());
    }
};

const ai_practice_reminder_trial = {
    type: jsPsychHtmlButtonResponse,
    stimulus: function() {
        return `
        <div style="background:#0f172a; padding:40px; color:white; font-family:sans-serif; text-align:center; border-radius: 8px; max-width: 600px; margin: 40px auto; border: 1px solid #334155;">
        <h2 class="page-title">Practice with the Agent</h2>
            <p style="font-size: 20px; line-height: 1.6; margin-bottom: 10px;">
                Now you can practice the detection task with <strong>${aiName}</strong>.
            </p>
            <p style="font-size: 20px; line-height: 1.6; margin-bottom: 10px;">
                From now on, <strong>${aiName}</strong> searches the images and marks the defects it finds. The rings show its markings. You can no longer mark defects yourself.
            </p>
            <p style="font-size: 20px; line-height: 1.6; margin-bottom: 10px;">
                To help you get started, the practice begins with images that contain fewer symbols.
            </p>
            <p style="font-size: 20px; line-height: 1.6; margin-bottom: 30px;">
                Be aware that <strong>${aiName}</strong> can make mistakes.
            </p>
            
            <p style="font-size: 20px; margin-bottom: 10px;">Remember:</p>
            <ul style="display: inline-block; text-align: left; font-size: 20px; line-height: 1.6; margin: 0 auto 30px auto; padding-left: 20px;">
                <li>${PASS_WORD}: 10 or less defects</li>
                <li>${REJECT_WORD}: more than 10 defects</li>
                <li>Defects: <strong>Ls</strong> and <strong>Os</strong></li>
            </ul>
            <br>
            <button id="next-btn-2" class="action-btn btn-start" style="padding: 12px 30px;">Start</button>
        </div>
        `;
    },
    choices: [],
    on_load: function() {
        document.getElementById('next-btn-2').addEventListener('click', () => jsPsych.finishTrial());
    }
};

standardBranch.timeline = [
    standard_intro_new_1, standard_intro_new_2,
    ...createStandardPreparation(jsPsych, EXPERIMENT_CONDITIONS[3].fixedAgentName),
    ai_mistakes_trial, ai_practice_reminder_trial
];

// Timeline Push mit den beiden neuen Screens anstelle des alten
timeline.push({
    timeline: [customization_intro_new_1, customization_intro_new_2, customization_name_trial, customization_settings_trial, customization_saved_trial, ai_mistakes_trial, ai_practice_reminder_trial],
    conditional_function: function() { return condition.customizationEnabled; }
});


// Both phases are populated from one validated, offline-generated condition plan.
const aiPracticeTimeline = { timeline: [], conditional_function: () => !window.debugSkipTrials };
const mainTaskTimeline = { timeline: [], conditional_function: () => !window.debugSkipTrials };
timeline.push(aiPracticeTimeline);

// ==========================================
// 6. ABSCHLUSS-FRAGEBÖGEN (NACH DEM EXPERIMENT)
// ==========================================

const likert_scale = ["1<br>Strongly disagree", "2<br>Disagree", "3<br>Somewhat disagree", "4<br>Neither agree nor disagree", "5<br>Somewhat agree", "6<br>Agree", "7<br>Strongly agree"];
const preamble_text = `<div style="max-width: 800px; margin: 0 auto; text-align: left; margin-bottom: 20px;"><h2 class="page-title">Questionnaire</h2><p>We are interested in your perceptions of the agent.<br>Please take your time to answer the following questions based on your experiences so far.<br>There are no right or wrong answers.</p></div>`;
const short_preamble = `<div style="max-width: 800px; margin: 0 auto; text-align: left; margin-bottom: 20px;"><p>Please indicate the degree to which you personally agree or disagree with the following statements.</p></div>`;

// Survey Likert 1.1.3 returns zero-based indices. Export only named 1–7 values.
function flattenLikertResponses(data, names) {
    const response = typeof data.response === 'string' ? JSON.parse(data.response) : data.response;
    const values = names.map(name => {
        const value = response && response[name];
        if (!Number.isInteger(value) || value < 0 || value > 6) {
            throw new Error(`Invalid Likert response: ${name}`);
        }
        return value + 1;
    });
    names.forEach((name, index) => { data[name] = values[index]; });
    delete data.response;
}

function createPerceptionSurvey(scale, prompts, prefix = 'pre', explicitNames = null) {
    const names = explicitNames || prompts.map((_, index) => `${prefix}_${scale}_${index + 1}`);
    return {
        type: jsPsychSurveyLikert,
        // Single item: "statement" instead of "statements" (12.11.2026).
        preamble: prompts.length === 1 ? short_preamble.replace('the following statements.', 'the following statement.') : short_preamble,
        data: { phase: `${prefix}_perceptions`, scale },
        questions: prompts.map((prompt, index) => ({ prompt, name: names[index], labels: likert_scale, required: true })),
        randomize_question_order: false,
        button_label: 'Next',
        on_finish: data => flattenLikertResponses(data, names)
    };
}

timeline.push({
    timeline: [
        { type: jsPsychHtmlButtonResponse, stimulus: preamble_text, choices: ['Next'],
          data: { phase: 'pre_perceptions_intro' } },
        createPerceptionSurvey('ownership', [
            'The version of the agent that assists me with the defect detection is MY agent.',
            'I sense that the agent is MY agent.',
            'I feel a very high degree of ownership for the agent.',
            'It is hard for me to think about the agent as MINE.'
        ]),
        createPerceptionSurvey('satisfaction', [
            'I am satisfied with the agent I worked with.',
            'The agent I worked with meets my expectations.',
            'The agent I worked with was easy to use. Please select "Somewhat disagree" to show you are paying attention.',
            'I like the agent I worked with.'
        ], 'pre', ['pre_satisfaction_1', 'pre_satisfaction_2', 'attention_check_1', 'pre_satisfaction_3']),
        createPerceptionSurvey('trust', ['I trust the agent.', 'I can rely on the agent.']),
        { type: jsPsychHtmlButtonResponse,
          stimulus: () => `<h2 class="page-title">Main Inspection Task</h2><p>The practice phase is over. From now on, you will inspect the components of the actual inspection run together with <strong>${escapeAiHtml(condition.customizationEnabled ? aiName : condition.fixedAgentName)}</strong>. For each component, <strong>${escapeAiHtml(condition.customizationEnabled ? aiName : condition.fixedAgentName)}</strong> gives its verdict, and you make the final decision.</p>
            <p>Remember:</p>
            <ul style="display: inline-block; margin: 0 auto 10px auto; padding-left: 20px;">
                <li>${PASS_WORD}: 10 or less defects</li>
                <li>${REJECT_WORD}: more than 10 defects</li>
                <li>Defects: <strong>Ls</strong> and <strong>Os</strong></li>
            </ul>`,
          choices: ['Start'], data: { phase: 'main_task_transition' } }
    ]
});
timeline.push(mainTaskTimeline);
// Responsibility vignette: shown alone first, then repeated above the questions.
// Shown as a short story in a framed box; the question page repeats the identical box (no extra label).
const responsibility_vignette_text = '<p>You have submitted your classifications to your company. During routine quality assurance, a discrepancy was identified for one of the components you inspected: the recorded number of defects did not match the result of the follow-up examination. An experienced engineer has raised concerns about the accuracy of the defect detection for this component and about how it was classified. In short, they gave a negative evaluation of the classification for this component.</p>';
const responsibility_vignette = `<div class="scenario-page"><h2 class="scenario-title">Please imagine yourself in the following scenario:</h2><div class="scenario-recap">${responsibility_vignette_text}</div></div>`;
// Post-task measures follow Main Trial 30 directly.
timeline.push(
    { type: jsPsychHtmlButtonResponse,
      stimulus: '<h2 class="page-title">Task Completed</h2><p>You have completed the inspection task. Please answer a few more questions about your experience.</p>',
      choices: ['Next'], data: { phase: 'post_task_intro' } },
    createPerceptionSurvey('satisfaction', [
        'I am satisfied with the agent I worked with.',
        'The agent I worked with meets my expectations.',
        'I like the agent I worked with.'
    ], 'post'),
    createPerceptionSurvey('trust', ['I trust the agent.', 'I can rely on the agent.'], 'post'),
    { type: jsPsychHtmlButtonResponse,
      stimulus: responsibility_vignette,
      choices: ['Next'], data: { phase: 'responsibility_scenario' } },
        Object.assign(createPerceptionSurvey('responsibility', [
            'I am personally responsible for the misclassified component.',
            'The AI agent is responsible for the misclassified component.'
        ], 'post', ['responsibility_self', 'responsibility_agent']), {
                    // Same heading and box as on the previous page; the instruction is the one used for the other scales.
                    preamble: responsibility_vignette + short_preamble
    })
);
// Final questionnaire: shared across all four conditions.
// Pattern awareness: forced-choice probe (best guess) plus confidence in that answer.
// The two pattern options appear in random order per participant; "No difference" stays last.
const confidence_labels = ["1<br>Not at all confident", "2", "3", "4", "5", "6", "7<br>Very confident"];
function createPatternProbe(prefix, question, options) {
    const pair = Math.random() < 0.5 ? options : [options[1], options[0]];
    const shown = [...pair, { value: 'no_difference', label: 'No difference' }];
    // 04.12.2026: one page per pattern question: answers as a list to tick (like the other questionnaires), the
    // confidence rating (1-7, same labels and coding as before) directly below; Next only once both are answered.
    let chosen = null, confidence = null;
    const scale = confidence_labels.map((label, index) =>
        `<li style="width:${(100 / confidence_labels.length).toFixed(3)}%"><label class="jspsych-survey-likert-opt-label"><input type="radio" name="${prefix}_confidence" value="${index}">${label}</label></li>`).join('');
    return [
        { type: jsPsychHtmlButtonResponse,
          stimulus: `<p>Even if you are not sure, please give your best guess:</p><p>${question}</p>
            <div class="probe-options">${shown.map((option, index) =>
                `<label><input type="radio" name="${prefix}_probe" value="${index}"> ${option.label}</label>`).join('')}</div>
            <p class="probe-confidence-question">How confident are you in your answer?</p>
            <ul class="jspsych-survey-likert-opts probe-confidence">${scale}</ul>`,
          choices: ['Next'],
          data: { phase: 'final_pattern_probe' },
          on_load: () => {
              chosen = null; confidence = null;
              const next = document.querySelector('#jspsych-html-button-response-button-0 button');
              const update = () => { if (next) next.disabled = chosen === null || confidence === null; };
              update();
              document.querySelectorAll(`input[name="${prefix}_probe"]`).forEach(radio => radio.addEventListener('change', () => { chosen = Number(radio.value); update(); }));
              document.querySelectorAll(`input[name="${prefix}_confidence"]`).forEach(radio => radio.addEventListener('change', () => { confidence = Number(radio.value); update(); }));
          },
          on_finish: data => {
              const option = shown[chosen];
              if (!option) throw new Error('Missing probe response');
              if (!Number.isInteger(confidence) || confidence < 0 || confidence > 6) throw new Error('Missing confidence response');
              data[`${prefix}_choice`] = option.value;
              data[`${prefix}_choice_order`] = shown.map(o => o.value).join('|');
              data[`${prefix}_confidence`] = confidence + 1;
              delete data.response;
          } }
    ];
}
const manipulation = createPerceptionSurvey('manipulation', [
    'I customized the agent before using it for the task.',
    'The agent I worked with was customized based on my instructions.',
    'The agent I worked with was customized based on my search strategy.',
    'The agent I worked with searched in the order I customized.',
    'The agent I worked with acted predictably.'
], 'final', ['manip_customized', 'manip_instructions', 'manip_search_strategy', 'manip_search_order', 'manip_predictable']);
const attitude = createPerceptionSurvey('attitude', [
    'To what extent do you think artificial intelligence will make this world a better place?',
    'How much would you like to use technologies that rely on artificial intelligence?',
    'To what extent do you look forward to future developments in the field of artificial intelligence?',
    'To what extent are you reading these questions carefully? Please select 2 to show that you are paying attention.',
    'To what extent do you believe that artificial intelligence offers solutions to global problems?',
    'Do you have mostly positive feelings when you think about artificial intelligence?',
    'To what extent would you rather choose a technology with artificial intelligence than one without it?'
], 'ai', ['ai_attitude_1', 'ai_attitude_2', 'ai_attitude_3', 'attention_check_2', 'ai_attitude_4', 'ai_attitude_5', 'ai_attitude_6']);
attitude.questions.forEach(question => { question.labels = ['1 - Not at all', '2', '3', '4', '5', '6', '7 - Definitely']; });
attitude.preamble = short_preamble.replace('Please indicate the degree to which you personally agree or disagree with the following statements.', 'Please answer the following questions.');
    // ATI-S (Wessel, Attig & Franke, 2019), original 6-point format. Items 3 and 4 are reverse-coded in the analysis, not here.
const ati = createPerceptionSurvey('ati', [
    'I like to occupy myself in greater detail with technical systems.',
    'I like testing the functions of new technical systems.',
    "It is enough for me that a technical system works; I don't care how or why.",
    'It is enough for me to know the basic functions of a technical system.'
], 'final', ['ati_1', 'ati_2', 'ati_3', 'ati_4']);
ati.questions.forEach(question => { question.labels = ['1<br>Completely disagree', '2<br>Largely disagree', '3<br>Slightly disagree', '4<br>Slightly agree', '5<br>Largely agree', '6<br>Completely agree']; });
    // Suspicion check: 1 item, used for a sensitivity analysis only.
const suspicion = createPerceptionSurvey('suspicion', [
    'While working on the task, I believed that the AI agent was actually analyzing the images.'
], 'final', ['suspicion_ai_real']);
// Demographics: age, gender and highest level of education.
const demographics = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `<div class="form-left">
        <p>Please answer the following questions.</p>
        <p class="form-question">How old are you? (in years)</p>
        <input type="number" id="demo-age" min="18" max="99">
        <p class="form-question">What is your gender?</p>
        <label><input type="radio" name="demo-gender" value="woman"> Woman</label>
        <label><input type="radio" name="demo-gender" value="man"> Man</label>
        <label><input type="radio" name="demo-gender" value="non_binary"> Non-binary</label>
        <label><input type="radio" name="demo-gender" value="other"> Other</label>
        <label><input type="radio" name="demo-gender" value="prefer_not_to_say"> Prefer not to say</label>
        <p class="form-question">What is the highest level of education you have completed?</p>
        <label><input type="radio" name="demo-education" value="none_or_primary"> No formal qualification or primary school only</label>
        <label><input type="radio" name="demo-education" value="lower_secondary"> Lower secondary school (e.g., GCSEs, middle school)</label>
        <label><input type="radio" name="demo-education" value="upper_secondary"> Upper secondary school (e.g., high school diploma, A-levels)</label>
        <label><input type="radio" name="demo-education" value="vocational"> Vocational qualification or apprenticeship</label>
        <label><input type="radio" name="demo-education" value="bachelor"> Bachelor's degree or equivalent</label>
        <label><input type="radio" name="demo-education" value="master"> Master's degree or equivalent</label>
        <label><input type="radio" name="demo-education" value="doctorate"> Doctorate (PhD or equivalent)</label>
        <label><input type="radio" name="demo-education" value="prefer_not_to_say"> Prefer not to say</label>
        <p id="demo-error" style="color: #d9534f; display: none;">Please enter your age (18-99) and select one option each for gender and education.</p>
        <button id="demo-next" class="jspsych-btn">Next</button>
    </div>`,
    choices: [],
    data: { phase: 'final_demographics' },
    on_load: function() {
        document.getElementById('demo-next').addEventListener('click', () => {
            const ageText = document.getElementById('demo-age').value.trim();
            const age = Number(ageText);
            const checked = document.querySelector('input[name="demo-gender"]:checked');
            const education = document.querySelector('input[name="demo-education"]:checked');
            const valid = ageText !== '' && Number.isInteger(age) && age >= 18 && age <= 99 && checked && education;
            if (!valid) { document.getElementById('demo-error').style.display = 'block'; return; }
            jsPsych.finishTrial({ phase: 'final_demographics', age: age, gender: checked.value, education: education.value });
        });
    }
};
timeline.push({ timeline: [
    { type: jsPsychHtmlButtonResponse,
      stimulus: '<h2 class="page-title">Final Questions</h2><p>Finally, please also answer the following questions and statements about the task and about your perceptions of AI.</p>',
      choices: ['Next'], data: { phase: 'final_questionnaire_intro' } },
    manipulation,
    ...createPatternProbe('defect_pattern', 'Where on the components did the defects appear more often?',
        [{ value: 'dark', label: 'On dark areas' }, { value: 'light', label: 'On light areas' }]),
    ...createPatternProbe('ai_error_pattern', 'On which colour did the agent more often mark symbols incorrectly or miss defects?',
        [{ value: 'orange', label: 'Orange symbols' }, { value: 'blue', label: 'Blue symbols' }]),
    attitude,
    suspicion,
    ati,
    demographics
] });

// 6.5 Outro
// Debriefing: full explanation, then the decision whether the data may be used.
const outro_trial = {
    type: jsPsychHtmlButtonResponse,
    stimulus: `<div class="doc-page" style="max-width: 1120px; margin: 0 auto; padding: 40px 56px 56px 56px; box-sizing: content-box; color: #222222; font-size: 16px; line-height: 1.6;">
        <h1 style="margin: 0 0 18px 0;">Thank you very much for taking part!</h1>
        <p>Your time and effort make this research possible. Before you finish, please read the following information about the study.</p>
        <p><strong>What was this study about?</strong> We investigate whether configuring an AI agent yourself makes people feel that it is "theirs" (psychological ownership), and whether this feeling changes how carefully they check the agent's recommendations, how satisfied they are with it, and how much responsibility they take for errors.</p>
        <p>To study this under controlled conditions, some information was simplified or withheld at the beginning:</p>
        <ol>
            <li>The task was not a real inspection of industrial components. The images were abstract, computer-generated patterns, and your decisions had no consequences outside this study.</li>
            <li>The "AI agent" was not a real AI system. Its markings and recommendations, including its errors and the stated reason for them, were fixed in advance and were identical for all participants in the same study version.</li>
            <li>The settings that some participants could choose (name and search order) only changed how the agent's search was displayed, not how accurate it was. The other participants worked with a pre-set agent and could not change any settings. Both versions were intended.</li>
            <li>The scenario at the end, in which an engineer raised concerns about one of your classifications, was the same for everyone. It was not related to your actual performance and was not an evaluation of your work. Your results do not allow any conclusions about your perception, concentration or judgement.</li>
        </ol>
        <p><strong>Why was this necessary?</strong> If participants had known these details in advance, this would have influenced how they work with the agent and how they evaluate it, and our research question could not have been answered. Withholding information in this way is a common procedure in psychological research. We apologise for any confusion it may have caused.</p>
        <p><strong>Why your data matter.</strong> Your responses help us understand how AI agents can be designed so that people stay in control and notice their errors.</p>
        <div style="margin: 22px 0; padding: 16px 20px; border: 1px solid #d5d9de; border-radius: 4px; background: #f7f8fa;">
            <p style="margin: 0 0 12px 0;"><strong>Your choice (optional).</strong> If you do not want your data to be used, please tick the box below. Otherwise, your data will be used for this research as planned. You can also withdraw later by sending us a message via Prolific within two weeks of your participation.</p>
            <label style="display: block; cursor: pointer;"><input type="checkbox" id="debrief-withdraw" style="width: 16px; height: 16px; vertical-align: -2px; margin-right: 10px;">I do <strong>not</strong> want my data to be used.</label>
            <div id="withdraw-confirm" hidden style="margin-top: 12px; padding: 12px 14px; background: #ffffff; border: 1px solid #d0d5dd; border-radius: 4px;">
                <p style="margin: 0 0 10px 0;">If you withdraw, none of your answers will be saved; we only note that a withdrawal occurred in your study version. You will still receive your full payment.</p>
                <button id="withdraw-yes" style="padding: 7px 16px; font-size: 14px; font-family: Arial, Helvetica, sans-serif; background: #ffffff; color: #b42318; border: 1px solid #b42318; border-radius: 3px; cursor: pointer; margin-right: 8px;">Withdraw and finish</button>
                <button id="withdraw-cancel" style="padding: 7px 16px; font-size: 14px; font-family: Arial, Helvetica, sans-serif; background: #ffffff; color: #334155; border: 1px solid #98a2b3; border-radius: 3px; cursor: pointer;">Cancel</button>
            </div>
        </div>
        <!-- Optional feedback (27.11.2026; below the withdrawal block since 04.12.2026): for all participants; discarded on withdrawal (nothing is uploaded). -->
        <div style="margin: 22px 0; padding: 16px 20px; border: 1px solid #d5d9de; border-radius: 4px; background: #f7f8fa;">
            <p style="margin: 0 0 10px 0;"><label for="debrief-feedback"><strong>Your feedback (optional).</strong> Was anything unclear, or do you have any comments or ideas about this study? Please do not include any personal information, such as your name.</label></p>
            <textarea id="debrief-feedback" rows="4" maxlength="2000" style="display: block; width: 100%; box-sizing: border-box; padding: 8px 10px; font-size: 15px; font-family: Arial, Helvetica, sans-serif; line-height: 1.5; color: #222222; background: #ffffff; border: 1px solid #98a2b3; border-radius: 3px; resize: vertical;"></textarea>
        </div>
        <p>Please do not share details of this study with others who might take part.</p>
        <p><button id="debrief-finish" style="margin-top: 16px; padding: 10px 26px; font-size: 15px; font-family: Arial, Helvetica, sans-serif; background: #2b3a4a; color: #ffffff; border: none; border-radius: 3px; cursor: pointer;">Finish</button></p>
    </div>`,
    // Withdrawal: unticked checkbox above the single "Finish" button (no separate opt-out button);
    // later withdrawal via Prolific message only (no e-mail: would link Prolific ID and identity). Full payment in both cases.
    choices: [],
    data: { phase: 'submission' },
    on_load: () => {
        // Ticking the box only opens a confirmation; withdrawal needs "Withdraw and finish".
        // While the confirmation is open, the regular Finish button is disabled.
        const box = document.getElementById('debrief-withdraw'), confirm = document.getElementById('withdraw-confirm');
        const finish = document.getElementById('debrief-finish');
        const toggle = () => { confirm.hidden = !box.checked; finish.disabled = box.checked; finish.style.opacity = box.checked ? '0.4' : '1'; };
        box.addEventListener('change', toggle);
        document.getElementById('withdraw-cancel').addEventListener('click', () => { box.checked = false; toggle(); });
        document.getElementById('withdraw-yes').addEventListener('click', () => jsPsych.finishTrial({ withdrawn: true }));
        const feedback = () => (document.getElementById('debrief-feedback')?.value || '').trim();
        finish.addEventListener('click', () => { if (!box.checked) jsPsych.finishTrial({ withdrawn: false, participant_feedback: feedback() }); });
    },
    on_finish: data => {
        submitted = true;
        data.submitted = true;
        // 1 = data may be used, 2 = withdrawn (nothing is uploaded, see storage.js; Prolific redirect stays).
        data.data_use_consent = data.withdrawn ? YES_NO_CODES.no : YES_NO_CODES.yes;
        delete data.withdrawn;
    }
};
timeline.push(outro_trial);

loadAiResources(condition, { allowValidatedPartial: debugEnabled }).then(resources => {
    for (const { plan, symbols } of resources) {
        const trial = createAiTrial({ jsPsych, plan, symbols, condition,
            getAgentId: () => aiName,
            getSearchOrder: () => condition.customizationEnabled
                ? participantCustomization : buildCustomization(STANDARD_SEARCH_STARTS) });
        (plan.phase === 'ai_practice' ? aiPracticeTimeline : mainTaskTimeline).timeline.push(trial);
    }
    progressTotal = countScreens(timeline);
    jsPsych.run(timeline);
}).catch(error => {
    document.body.innerHTML = `<main style="max-width:800px;margin:15vh auto;font-family:sans-serif;"><h1>Configuration error</h1><p>${escapeAiHtml(error.message)}</p></main>`;
});
};
startWithCondition(startExperiment);
