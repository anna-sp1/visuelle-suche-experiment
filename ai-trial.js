/** Shared AI practice/main trial runtime. Never selects or redistributes AI errors. */
function assertAi(value, message) {
    if (!value) throw new Error(message);
}

function escapeAiHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function validateAiTrialInput(plan, symbols, condition) {
    assertAi(['ai_practice', 'main_task'].includes(plan.phase), 'Invalid AI phase');
    assertAi(Number.isInteger(plan.trial_index) && plan.trial_index > 0, 'Invalid AI trial index');
    assertAi(['Pass', 'Reject'].includes(plan.agent_verdict), 'Missing/invalid plan verdict');
    assertAi(plan.predictability_condition === condition.predictabilityCondition, 'Wrong predictability plan');
    assertAi(symbols.length > 0 && symbols.length === plan.specified_total_symbols, 'Symbol count mismatch');
    const byId = new Map(symbols.map(s => [s.symbol_id, s]));
    assertAi(byId.size === symbols.length, 'Duplicate symbol IDs');
    for (const s of symbols) {
        assertAi(['L', 'O', 'T', 'Q'].includes(s.shape) && Number.isFinite(s.center_x) && Number.isFinite(s.center_y), 'Invalid symbol metadata');
    }
    const ids = key => {
        assertAi(Array.isArray(plan[key]) && new Set(plan[key]).size === plan[key].length && plan[key].every(id => byId.has(id)), `Invalid ${key}`);
        return new Set(plan[key]);
    };
    const marked = ids('ai_marked_symbol_ids'), misses = ids('miss_symbol_ids'), fas = ids('false_alarm_symbol_ids');
    const errors = ids('error_symbol_ids');
    let targetCount = 0;
    for (const s of symbols) {
        const target = s.shape === 'L' || s.shape === 'O';
        if (target) targetCount++;
        assertAi(misses.has(s.symbol_id) === (target && !marked.has(s.symbol_id)), 'Miss IDs disagree with markings');
        assertAi(fas.has(s.symbol_id) === (!target && marked.has(s.symbol_id)), 'False alarm IDs disagree with markings');
        assertAi(errors.has(s.symbol_id) === (misses.has(s.symbol_id) || fas.has(s.symbol_id)), 'Error sequence IDs disagree');
        if (condition.predictabilityCondition === 'high' && errors.has(s.symbol_id)) assertAi(s.color === 'orange', 'Non-orange HIGH error');
    }
    assertAi(targetCount === plan.specified_targets && misses.size === plan.specified_misses && fas.size === plan.specified_false_alarms, 'Excel counts disagree with plan');
    return targetCount > 10 ? 'reject' : 'pass';
}

function createAiTrial({ jsPsych, plan, symbols, condition, getAgentId, getSearchOrder }) {
    const groundTruth = validateAiTrialInput(plan, symbols, condition);
    let active = false, interval, image, startTime, animationDuration, ready = false;
    let agentId, searchOrder;
    let logOpenCount = 0, logOpenMs = 0, logOpenedAt = null;
    let cardOpenCount = 0, cardOpenMs = 0, cardOpenedAt = null;
    function cleanup() { active = false; clearInterval(interval); }
    return {
        type: jsPsychHtmlButtonResponse,
        choices: [],
        // No redundant symbol table/plan in data: only identifiers and requested scalar fields.
        data: { phase: plan.phase, trial_index: plan.trial_index, stimulus_id: plan.stimulus_id },
        stimulus() {
            agentId = getAgentId();
            searchOrder = getSearchOrder();
            assertAi(/^[A-Z]{2}\d{2}$/.test(agentId), 'Agent ID unavailable');
            return `<div class="experiment-container">
                <div id="ai-image-wrapper" class="image-container trial-image-container">
                    <img id="ai-stimulus-image" src="${escapeAiHtml(plan.image_path)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;" />
                </div>
                <div class="right-column">
                    <!-- Round counter sits outside the agent panel, so the panel only shows the agent's own output. -->
                    <div class="ai-round-counter" aria-label="Round ${plan.trial_index} of ${plan.phase === 'ai_practice' ? 10 : 30}">${plan.trial_index}/${plan.phase === 'ai_practice' ? 10 : 30}</div>
                    <div class="ki-panel">
                        <!-- Identity (what the agent IS): name + settings card, collapsed at the start of every round (02.12.2026). -->
                        <div class="agent-id"><h3>${escapeAiHtml(agentId)}</h3>
                        ${agentCardHtml('ai-agent-card', agentCardSettings(searchOrder))}</div>
                        <!-- Activity (what the agent DOES): search status, verdict, search log. -->
                        <div class="agent-activity">
                        <div id="ai-search-status"><span class="ai-thinking" style="visibility:hidden">Searching</span></div>
                        <!-- Search log (27.11.2026, 03.12.2026): the "Area x of 4" / "Search complete" line itself opens the log
                             (process only, no results); collapsed at the start of every round. -->
                        <details id="ai-search-log" class="ai-search-log ai-step-log"><summary id="ai-search-step"></summary><ol id="ai-search-log-list"></ol></details>
                        <!-- Final verdict at the bottom of the panel (03.12.2026). -->
                        <div id="ai-agent-verdict" class="ai-agent-verdict" aria-live="polite"></div>
                        </div>
                    </div>
                    <!-- Criteria sit with the participant's own buttons, not in the agent's panel. -->
                    <div class="decision-panel">
                        <p class="decision-criteria">
                            <b><i style="color:#2e7d5b;">Pass</i></b>: 10 or less defects<br>
                            <b><i style="color:#c0392b;">Reject</i></b>: more than 10 defects
                            <span class="criteria-note">Defects are <b>L</b>s and <b>O</b>s.</span>
                        </p>
                        <div class="button-container">
                            <button id="ai-pass" class="action-btn btn-start" disabled>Pass</button>
                            <button id="ai-reject" class="action-btn btn-reset" disabled>Reject</button>
                        </div>
                    </div>
                </div>
            </div>`;
        },
        on_load() {
            fitDecisionColumn();
            active = true;
            ready = false;
            startTime = null;
            animationDuration = null;
            image = document.getElementById('ai-stimulus-image');
            const wrapper = document.getElementById('ai-image-wrapper');
            const pass = document.getElementById('ai-pass'), reject = document.getElementById('ai-reject');
            const status = document.getElementById('ai-search-status');
            // Pass/Reject are enabled only once the agent's verdict is shown (supervisor feedback 16.11.2026:
            // deciding before the agent has finished would not be oversight of its recommendation).
            // rt is measured from image onset.
            function respond(verdict) {
                if (!active || !ready) return;
                const rt = performance.now() - startTime;
                if (logOpenedAt !== null) { logOpenMs += performance.now() - logOpenedAt; logOpenedAt = null; }
                if (cardOpenedAt !== null) { cardOpenMs += performance.now() - cardOpenedAt; cardOpenedAt = null; }
                cleanup();
                pass.disabled = reject.disabled = true;
                jsPsych.finishTrial({
                    phase: plan.phase, trial_index: plan.trial_index, stimulus_id: plan.stimulus_id,
                    experiment_version: condition.version, customization_condition: condition.customizationCondition,
                    predictability_condition: condition.predictabilityCondition, agent_id: agentId,
                    specified_misses: plan.specified_misses, specified_false_alarms: plan.specified_false_alarms,
                    agent_verdict: plan.agent_verdict, participant_verdict: verdict,
                    participant_verdict_code: VERDICT_CODES[verdict],
                    agreement_with_agent: verdict === plan.agent_verdict.toLowerCase(),
                    response_correct: verdict === groundTruth, rt,
                    search_animation_duration_ms: animationDuration,
                    search_log_open_count: logOpenCount, search_log_open_ms: Math.round(logOpenMs),
                    settings_card_open_count: cardOpenCount, settings_card_open_ms: Math.round(cardOpenMs),
                    miss_symbol_ids: JSON.stringify(plan.miss_symbol_ids),
                    false_alarm_symbol_ids: JSON.stringify(plan.false_alarm_symbol_ids),
                    ai_marked_symbol_ids: JSON.stringify(plan.ai_marked_symbol_ids),
                    error_symbol_ids: JSON.stringify(plan.error_symbol_ids),
                    preprocessing_seed: plan.seed,
                    ...displayStateData()
                });
            }
            logOpenCount = 0; logOpenMs = 0; logOpenedAt = null;
            cardOpenCount = 0; cardOpenMs = 0; cardOpenedAt = null;
            const card = document.getElementById('ai-agent-card');
            card.addEventListener('toggle', () => {
                if (!active) return;
                // Only one of settings card and search log is open at a time (space in the panel, 02.12.2026).
                if (card.open) { cardOpenCount++; cardOpenedAt = performance.now(); if (log.open) log.open = false; }
                else if (cardOpenedAt !== null) { cardOpenMs += performance.now() - cardOpenedAt; cardOpenedAt = null; }
                fitAgentPanel();
            });
            const log = document.getElementById('ai-search-log');
            const logList = document.getElementById('ai-search-log-list');
            attachScrollCues(logList);
            let logArea = null, logLine = 0;
            // Counts how often the log is opened and how long it stays open (until the response).
            log.addEventListener('toggle', () => {
                if (!active) return;
                if (log.open) { logOpenCount++; logOpenedAt = performance.now(); if (card.open) card.open = false; }
                else if (logOpenedAt !== null) { logOpenMs += performance.now() - logOpenedAt; logOpenedAt = null; }
                fitAgentPanel();
            });
            // 03.12.2026: open/close card and log in the click itself (not only in the later 'toggle' event), so the
            // log gets its height before the next paint and does not flash over the verdict for one frame.
            [[card, log], [log, card]].forEach(([own, other]) => {
                const summary = own.querySelector?.('summary');
                summary?.addEventListener('click', event => {
                    if (!active) return;
                    event.preventDefault();
                    const opening = !own.open;
                    if (opening && other.open) other.open = false;
                    own.open = opening;
                    fitAgentPanel();
                });
            });
            pass.addEventListener('click', () => respond('pass'));
            reject.addEventListener('click', () => respond('reject'));
            function start() {
                if (!active || startTime !== null || !image.naturalWidth || !image.naturalHeight) return;
                assertAi(symbols.every(s => s.center_x >= 0 && s.center_x <= image.naturalWidth && s.center_y >= 0 && s.center_y <= image.naturalHeight), 'Symbol coordinates outside image');
                wrapper.style.setProperty('aspect-ratio', `${image.naturalWidth} / ${image.naturalHeight}`, 'important');
                const steps = customizationCombinations(searchOrder);
                assertAi(steps.length === 32, 'Invalid search order');
                // Calibration (AI practice) only: outline the four search areas; the main task shows the image without lines.
                if (plan.phase === 'ai_practice') showQuadrantLines('ai-image-wrapper');
                // Main task: the current search area is only faintly outlined, so it does not distract from the image.
                else wrapper.classList?.add('search-subtle');
                startTime = performance.now();
                let index = 0;
                // Rings appear step by step in the active search order (configured or standard).
                // The marked set itself stays exactly as planned; only its reveal timing follows the search.
                const byId = new Map(symbols.map(s => [s.symbol_id, s]));
                const shown = new Set();
                function draw(id) {
                    const s = byId.get(id);
                    renderRing('ai-image-wrapper', s.center_x, s.center_y, s.size === 'small' ? 'klein' : 'groß', image.naturalWidth, image);
                    shown.add(id);
                }
                function matchesStep(s, step) {
                    const direction = `${s.center_y <= image.naturalHeight / 2 ? 'top' : 'bottom'}_${s.center_x <= image.naturalWidth / 2 ? 'left' : 'right'}`;
                    // False alarms: a T is mistaken while searching for L, a Q while searching for O.
                    const type = s.shape === 'T' ? 'L' : s.shape === 'Q' ? 'O' : s.shape;
                    return direction === step.direction && (s.bg_dark ? 'dark' : 'light') === step.background &&
                        s.size === step.size && type === step.type;
                }
                const ringMs = SEARCH_RING_MS[plan.phase] || SEARCH_RING_MS.main_task;
                let hold = 0;
                // Short pause before the search starts; the 'Searching' note appears with the first step.
                let wait = Math.round((AI_START_DELAY_MS[plan.phase] ?? AI_START_DELAY_MS.main_task) / SEARCH_TICK_MS);
                const pacer = createAreaPacer(SEARCH_AREA_MIN_MS);
                interval = setInterval(() => {
                    if (!active) return;
                    if (wait > 0) { wait--; return; }
                    const thinking = status.querySelector?.('.ai-thinking');
                    if (thinking?.style) thinking.style.visibility = '';
                    pacer.tick();
                    if (hold > 1) { hold--; return; }
                    // Each area stays active for at least SEARCH_AREA_MIN_MS before the next area (or the end).
                    if (pacer.mustWait(index === steps.length ? null : steps[index].direction)) return;
                    // All steps done and the last ring held: finish.
                    if (index === steps.length) { clearInterval(interval); finish(); return; }
                    const step = steps[index++];
                    pacer.enter(step.direction);
                    const areas = searchOrder.direction.order;
                    // 30.11.2026: no fast substep line here (confusing); the steps are only in the search log.
                    document.getElementById('ai-search-step').innerHTML = `<span class="ai-shimmer">Area ${areas.indexOf(step.direction) + 1} of ${areas.length}</span>`;
                    showSearchArea('ai-image-wrapper', step.direction);
                    let drawn = 0;
                    plan.ai_marked_symbol_ids.forEach(id => { if (!shown.has(id) && matchesStep(byId.get(id), step)) { draw(id); drawn++; } });
                    // Ring-paced: a step that revealed a ring is held for ringMs, empty steps pass after one tick.
                    // Each step stays visible for at least SEARCH_STEP_MIN_MS (27.11.2026).
                    hold = Math.max(searchHoldTicks(drawn, ringMs), Math.max(1, Math.round(SEARCH_STEP_MIN_MS / SEARCH_TICK_MS)));
                    if (logArea !== step.direction) {
                        logArea = step.direction;
                        const heading = document.createElement('li');
                        heading.className = 'ai-search-log-area';
                        heading.textContent = searchLogAreaText(++logLine, step);
                        logList.appendChild(heading);
                    }
                    const entry = document.createElement('li');
                    entry.textContent = searchLogStepText(++logLine, step);
                    logList.appendChild(entry);
                    logList.scrollTop = logList.scrollHeight;
                }, SEARCH_TICK_MS);
                function finish() {
                    if (!active) return;
                    clearSearchArea('ai-image-wrapper');
                    // Safety net: any planned ring not matched by a step is shown at the end.
                    plan.ai_marked_symbol_ids.forEach(id => { if (!shown.has(id)) draw(id); });
                    // After the search: short completion note instead of the last search step.
                    // 03.12.2026: "Search complete" replaces "Searching"; the last area line stays below it and keeps opening the log.
                    const areaCount = searchOrder.direction.order.length;
                    document.getElementById('ai-search-step').innerHTML = `<span class="ai-step-done">Area ${areaCount} of ${areaCount}</span>`;
                    const recommendation = document.getElementById('ai-agent-verdict');
                    recommendation.innerHTML = verdictHtml(plan.agent_verdict);
                    recommendation.classList.add(plan.agent_verdict === 'Pass' ? 'ai-verdict-pass' : 'ai-verdict-reject');
                    status.innerHTML = '<span class="ai-done">Search complete</span>';
                    animationDuration = performance.now() - startTime;
                    ready = true;
                    pass.disabled = reject.disabled = false;
                    fitAgentPanel();   // the verdict box adds height
                }
            }
            image.addEventListener('load', start);
            image.addEventListener('error', () => {
                if (!active) return;
                cleanup();
                status.textContent = 'The stimulus could not be loaded. Please contact the study team.';
            });
            if (image.complete) {
                if (image.naturalWidth) start();
                else status.textContent = 'The stimulus could not be loaded. Please contact the study team.';
            }
        },
        on_finish(data) { cleanup(); data.trial_index = plan.trial_index; }
    };
}

async function loadAiResources(condition, { allowValidatedPartial = false } = {}) {
    const validation = await fetch('data/generated/conditions/validation_status.json', { cache: 'no-store' });
    assertAi(validation.ok, 'Validated condition plan is missing: global validation status unavailable.');
    const status = await validation.json();
    const partialDebug = status.experiment_start_allowed === false && allowValidatedPartial === true &&
        Array.isArray(status.valid_versions) && status.valid_versions.includes(condition.version);
    assertAi(partialDebug || (status.experiment_start_allowed === true && Array.isArray(status.valid_versions) &&
        [1, 2, 3, 4].every(version => status.valid_versions.includes(version))),
        'Experiment start blocked by source validation. ' + (status.validation_errors || []).join(' '));
    const response = await fetch(`data/generated/conditions/v${condition.version}_trials.json`);
    assertAi(response.ok, 'Validated condition plan is missing. Run the preprocessing build after resolving its validation errors.');
    const manifest = await response.json();
    assertAi(manifest.experiment_version === condition.version && manifest.customization_condition === condition.customizationCondition &&
        manifest.predictability_condition === condition.predictabilityCondition, 'Condition metadata mismatch');
    assertAi(Array.isArray(manifest.trials) && manifest.trials.length === 40, 'Expected 10 AI practice and 30 main trials');
    const baseGroups = await Promise.all(['pre_trials.json', 'main_trials.json'].map(async name => {
        const base = await fetch(`data/generated/${name}`);
        assertAi(base.ok, 'Excel source specs missing');
        return base.json();
    }));
    const baseSpecs = baseGroups.flat();
    assertAi(baseSpecs.length === 40, 'Invalid Excel source spec count');
    const resources = [];
    for (let i = 0; i < manifest.trials.length; i++) {
        const plan = manifest.trials[i];
        for (const key of ['phase', 'trial_index', 'stimulus_id', 'image_path', 'symbol_table_path', 'specified_misses', 'specified_false_alarms', 'specified_targets', 'specified_total_symbols', 'agent_verdict']) {
            assertAi(plan[key] === baseSpecs[i][key], `Plan differs from Excel import: ${key}`);
        }
        assertAi(plan.phase === (i < 10 ? 'ai_practice' : 'main_task') && plan.trial_index === (i < 10 ? i + 1 : i - 9), 'Wrong trial order');
        assertAi(plan.seed === manifest.seed, 'Inconsistent preprocessing seed');
        const table = await fetch(plan.symbol_table_path);
        assertAi(table.ok, `Symbol table missing: ${plan.symbol_table_path}`);
        const parsed = Papa.parse(await table.text(), { header: true, dynamicTyping: true, skipEmptyLines: true });
        assertAi(!parsed.errors.length, 'Invalid symbol CSV');
        assertAi(Array.isArray(plan.symbols) && new Set(plan.symbols.map(s => s.source_csv_row)).size === parsed.data.length &&
            plan.symbols.every(s => Number.isInteger(s.source_csv_row) && s.source_csv_row >= 2 && s.source_csv_row <= parsed.data.length + 1),
            'Duplicate or incomplete source CSV rows');
        const symbols = plan.symbols.map(s => {
            const row = parsed.data[s.source_csv_row - 2];
            assertAi(row && row.shape === s.shape && (row.color_hex === '#FF8C00' ? 'orange' : row.color_hex === '#0064FF' ? 'blue' : null) === s.color &&
                (row.is_small === true || row.is_small === 'True' || row.is_small === 'true' || row.is_small === 1 ? 'small' : 'large') === s.size, 'Plan/CSV symbol mismatch');
            return { ...s, center_x: row.center_x, center_y: row.center_y,
                bg_dark: row.bg_dark === true || row.bg_dark === 'True' || row.bg_dark === 'true' || row.bg_dark === 1 };
        });
        assertAi(symbols.length === parsed.data.length, 'Incomplete symbol metadata');
        validateAiTrialInput(plan, symbols, condition);
        resources.push({ plan, symbols });
    }
    if (partialDebug) {
        console.warn(`DEBUG PARTIAL VALIDATION: Version ${condition.version} is being tested although the full four-condition experiment is not source-valid. No production data will be uploaded.`);
    }
    return resources;
}
