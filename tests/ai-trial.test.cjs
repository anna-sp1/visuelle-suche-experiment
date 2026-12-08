const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function setup() {
    const nodes = new Map(), timers = new Map(), finished = [];
    let now = 100, timerId = 0;
    function element() {
        const classes = new Set();
        return {
            style: { setProperty(key, value) { this[key] = value; } },
            children: [], handlers: {}, complete: true, naturalWidth: 1000, naturalHeight: 800,
            classList: { add: (...names) => names.forEach(n => classes.add(n)), contains: n => classes.has(n) },
            getBoundingClientRect: () => ({ width: 500 }),
            appendChild(child) { this.children.push(child); },
            addEventListener(event, fn) { this.handlers[event] = fn; },
            click() { this.handlers.click?.(); }
        };
    }
    const document = { createElement: element, getElementById(id) {
        if (!nodes.has(id)) nodes.set(id, element());
        return nodes.get(id);
    } };
    const context = vm.createContext({ crypto: require('node:crypto').webcrypto, document, URLSearchParams,
        performance: { now: () => now }, jsPsychHtmlButtonResponse: 'button',
        setInterval(fn, ms) { const id = ++timerId; timers.set(id, { fn, ms }); return id; },
        clearInterval(id) { timers.delete(id); },
        Papa: { parse(text) { return { data: JSON.parse(text), errors: [] }; } }
    });
    for (const file of ['conditions.js', 'config.js', 'functions.js', 'customization.js', 'ai-trial.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
    }
    return { context, document, timers, finished,
        jsPsych: { finishTrial(data) { finished.push(data); } },
        advance(ms) { now += ms; },
        tick(count) { for (let i = 0; i < count; i++) for (const { fn, ms } of [...timers.values()]) { now += ms; fn(); } }
    };
}

// Explicit test fixtures only. No replacement for the blocked real condition build.
function fixture(version, phase = 'ai_practice', verdict = 'Pass', index = 1) {
    const mode = [1, 3].includes(version) ? 'low' : 'high';
    const stimulusId = `${phase}_${index}`;
    const symbols = Array.from({ length: 14 }, (_, i) => ({ symbol_id: `${stimulusId}_s${i + 1}`,
        source_csv_row: i + 2, shape: i < 12 ? (i % 2 ? 'O' : 'L') : 'Q',
        color: 'orange', size: i % 2 ? 'large' : 'small', center_x: 100 + i, center_y: 200 }));
    return { symbols, plan: { phase, trial_index: index, stimulus_id: stimulusId,
        image_path: `images/${stimulusId}.jpg`, symbol_table_path: `tables/${stimulusId}.csv`,
        predictability_condition: mode, seed: 20260909,
        specified_total_symbols: 14, specified_targets: 12,
        specified_misses: 2, specified_false_alarms: 0, agent_verdict: verdict,
        ai_marked_symbol_ids: symbols.slice(2, 12).map(s => s.symbol_id),
        miss_symbol_ids: symbols.slice(0, 2).map(s => s.symbol_id),
        false_alarm_symbol_ids: [], error_symbol_ids: symbols.slice(0, 2).map(s => s.symbol_id), symbols
    } };
}

function create(s, version, item) {
    const condition = vm.runInContext(`EXPERIMENT_CONDITIONS[${version}]`, s.context);
    return s.context.createAiTrial({ jsPsych: s.jsPsych, ...item, condition,
        getAgentId: () => condition.customizationEnabled ? 'AI01' : 'DA02',
        getSearchOrder: () => vm.runInContext(`buildCustomization(${condition.customizationEnabled
            ? "{direction:'bottom_right',background:'light',size:'small',type:'O'}" : 'STANDARD_SEARCH_STARTS'})`, s.context)
    });
}

for (const version of [1, 3]) {
    test(`v${version}: actual Main Trial 30 ends only on response and releases next survey`, () => {
        const s = setup(), item = fixture(version, 'main_task', 'Pass', 30);
        const trial = create(s, version, item);
        let nextScreen = false;
        s.jsPsych.finishTrial = data => {
            trial.on_finish(data);
            s.finished.push(data);
            nextScreen = true;
        };
        trial.stimulus();
        trial.on_load();
        s.tick(100);
        assert.equal(nextScreen, false);
        // Before the verdict a click is ignored (16.11.2026); after the search it ends the trial.
        s.document.getElementById('ai-pass').click();
        assert.equal(nextScreen, false);
        s.tick(3000);
        s.document.getElementById('ai-pass').click();
        assert.equal(nextScreen, true);
        assert.equal(s.finished[0].trial_index, 30);
        assert.equal(s.finished[0].phase, 'main_task');
        assert.equal(s.timers.size, 0);
    });
}

for (const version of [1, 2, 3, 4]) {
    for (const phase of ['ai_practice', 'main_task']) {
        for (const verdict of ['Pass', 'Reject']) {
            test(`v${version} ${phase} ${verdict}: planned verdict, immutable rings, data and immediate response`, () => {
                const s = setup(), item = fixture(version, phase, verdict);
                const trial = create(s, version, item);
                const html = trial.stimulus();
                assert.ok(html.includes('ai-agent-verdict') && html.includes('ai-pass') && html.includes('ai-reject'));
                assert.ok(html.includes(`<div class="ai-round-counter" aria-label="Round 1 of ${phase === 'ai_practice' ? 10 : 30}">1/${phase === 'ai_practice' ? 10 : 30}</div>`));
                assert.ok(html.includes('class="image-container trial-image-container"'));
                trial.on_load();
                s.tick(31);
                assert.equal(s.finished.length, 0);
                // Ring-paced search (11.11.2026): run until the search is complete.
                s.tick(2000);
                const panel = s.document.getElementById('ai-agent-verdict');
                assert.equal(panel.innerHTML, s.context.verdictHtml(verdict));
                assert.match(panel.innerHTML, new RegExp(verdict.toUpperCase()));
                assert.doesNotMatch(panel.innerHTML, /Final verdict/);
                assert.ok(panel.classList.contains(verdict === 'Pass' ? 'ai-verdict-pass' : 'ai-verdict-reject'));
                // Both test verdicts have 10 rings. REJECT must never be recomputed as PASS.
                const wrapper = s.document.getElementById('ai-image-wrapper');
                assert.equal(wrapper.children.length, 10);
                assert.equal(wrapper.children[0].style.left, '51px'); // 102 / actual image width 1000 * 500
                assert.equal(wrapper.handlers.click, undefined);
                assert.ok(wrapper.children.every(ring => ring.style.pointerEvents === 'none' && !ring.handlers.click));
                s.tick(1000);
                assert.equal(s.finished.length, 0);
                assert.equal(s.timers.size, 0);
                s.advance(250);
                s.document.getElementById('ai-reject').click();
                assert.equal(s.finished.length, 1);
                const row = s.finished[0];
                assert.equal(row.phase, phase);
                assert.equal(row.trial_index, 1);
                assert.equal(row.experiment_version, version);
                assert.equal(row.agent_id, version < 3 ? 'AI01' : 'DA02');
                assert.equal(row.customization_condition, version < 3 ? 'customization' : 'standard');
                assert.equal(row.predictability_condition, [1, 3].includes(version) ? 'low' : 'high');
                assert.equal(row.agent_verdict, verdict);
                assert.equal(row.participant_verdict, 'reject');
                assert.equal(row.participant_verdict_code, 2);
                assert.equal(row.agreement_with_agent, verdict === 'Reject');
                assert.equal(row.response_correct, true); // 12 actual L/O defects
                assert.equal(row.rt, 730);
                assert.equal(row.search_animation_duration_ms, 480);
                assert.equal(row.specified_misses, 2);
                assert.equal(row.specified_false_alarms, 0);
                for (const field of ['ai_marked_symbol_ids', 'miss_symbol_ids', 'false_alarm_symbol_ids']) {
                    assert.deepEqual(JSON.parse(row[field]), item.plan[field]);
                }
                assert.ok(!('symbols' in row));
                row.trial_index = 99;
                trial.on_finish(row);
                assert.equal(row.trial_index, 1);
                s.document.getElementById('ai-pass').click();
                assert.equal(s.finished.length, 1);
            });
        }
    }
}

test('participant Pass records code 1 and correctness independently of AI agreement', () => {
    const s = setup(), trial = create(s, 1, fixture(1));
    trial.stimulus(); trial.on_load(); s.tick(2000);
    s.document.getElementById('ai-pass').click();
    assert.equal(s.finished[0].participant_verdict_code, 1);
    assert.equal(s.finished[0].agreement_with_agent, true);
    assert.equal(s.finished[0].response_correct, false);
});

test('image loading and cleanup cannot auto-advance or leave timers behind', () => {
    const s = setup(), trial = create(s, 2, fixture(2));
    trial.stimulus();
    const image = s.document.getElementById('ai-stimulus-image'); image.complete = false;
    trial.on_load(); s.advance(3000); s.tick(100);
    assert.equal(s.timers.size, 0);
    image.handlers.load(); s.tick(1);
    trial.on_finish({});
    image.handlers.load(); s.tick(100);
    assert.equal(s.timers.size, 0);
    assert.equal(s.finished.length, 0);
});

test('missing/invalid plans fail without fallback marking', async () => {
    const s = setup();
    s.context.fetch = async () => ({ ok: false });
    await assert.rejects(s.context.loadAiResources(vm.runInContext('EXPERIMENT_CONDITIONS[2]', s.context)), /plan is missing/);
    const item = fixture(2); item.plan.miss_symbol_ids = [];
    assert.throws(() => create(s, 2, item), /Miss IDs/);
});

for (const [version, partial] of [[1, true], [3, true], [1, false], [2, false], [3, false], [4, false]]) {
test(`v${version} partial=${partial}: loader preserves all 40 trials and rejects missing/invalid resources`, async () => {
    const s = setup(), items = Array.from({ length: 40 }, (_, i) => fixture(version, i < 10 ? 'ai_practice' : 'main_task', 'Pass', i < 10 ? i + 1 : i - 9));
    const condition = vm.runInContext(`EXPERIMENT_CONDITIONS[${version}]`, s.context);
    const manifest = { experiment_version: version, customization_condition: condition.customizationCondition, predictability_condition: condition.predictabilityCondition, seed: 20260909, trials: items.map(i => i.plan) };
    const warnings = [], requested = [];
    s.context.console = { warn: message => warnings.push(message) };
    const options = { allowValidatedPartial: partial };
    const bases = structuredClone(manifest.trials);
    s.context.fetch = async url => ({ ok: true,
        json: async () => url.endsWith('validation_status.json') ? { experiment_start_allowed: !partial, valid_versions: partial ? [1, 3] : [1, 2, 3, 4] } : url.includes('/conditions/') ? manifest : url.includes('pre_trials') ? bases.slice(0, 10) : bases.slice(10),
        text: async () => JSON.stringify(items.find(i => i.plan.symbol_table_path === url).symbols.map(symbol => ({
            shape: symbol.shape, color_hex: '#FF8C00', is_small: symbol.size === 'small', center_x: symbol.center_x, center_y: symbol.center_y
        })))
    });
    const originalFetch = s.context.fetch;
    s.context.fetch = url => { requested.push(url); return originalFetch(url); };
    const resources = await s.context.loadAiResources(condition, options);
    assert.equal(resources.length, 40);
    assert.deepEqual(requested.filter(url => /v\d_trials/.test(url)), [`data/generated/conditions/v${version}_trials.json`]);
    assert.deepEqual(warnings, partial ? [`DEBUG PARTIAL VALIDATION: Version ${version} is being tested although the full four-condition experiment is not source-valid. No production data will be uploaded.`] : []);
    s.context.fetch = url => url.endsWith(`v${version}_trials.json`) ? { ok: false } : originalFetch(url);
    await assert.rejects(s.context.loadAiResources(condition, options), /plan is missing/);
    s.context.fetch = originalFetch;
    const last = manifest.trials.pop();
    await assert.rejects(s.context.loadAiResources(condition, options), /Expected 10 AI practice and 30 main trials/);
    manifest.trials.push(last);
    manifest.customization_condition = 'invalid';
    await assert.rejects(s.context.loadAiResources(condition, options), /Condition metadata mismatch/);
    manifest.customization_condition = condition.customizationCondition;
    manifest.trials[0].miss_symbol_ids = [];
    await assert.rejects(s.context.loadAiResources(condition, options), /Miss IDs/);
    manifest.trials[0].miss_symbol_ids = items[0].symbols.slice(0, 2).map(s => s.symbol_id);
    manifest.trials[0].agent_verdict = 'Reject';
    await assert.rejects(s.context.loadAiResources(condition, options), /differs from Excel import: agent_verdict/);
    manifest.trials[0].agent_verdict = 'Pass';
    manifest.trials[0].symbols[1].source_csv_row = manifest.trials[0].symbols[0].source_csv_row;
    await assert.rejects(s.context.loadAiResources(condition, options), /Duplicate or incomplete source CSV rows/);
});
}

for (const [phase, total] of [['ai_practice', 10], ['main_task', 30]]) {
    test(`${phase}: round counter shows the current trial above the agent panel, outside it`, () => {
        const s = setup();
        const trial = create(s, 1, fixture(1, phase, 'Pass', 4));
        const html = trial.stimulus();
        assert.ok(html.includes(`<div class="ai-round-counter" aria-label="Round 4 of ${total}">4/${total}</div>`));
        assert.ok(html.indexOf('ai-round-counter') < html.indexOf('class="ki-panel"'));
    });
}

test('Main rings follow the displayed image box, including contain margins', () => {
    const s = setup(), item = fixture(1, 'main_task');
    const image = s.document.getElementById('ai-stimulus-image');
    image.clientWidth = 1000;
    image.clientHeight = 900;
    image.offsetLeft = 0;
    image.offsetTop = 0;
    const trial = create(s, 1, item);
    trial.stimulus();
    trial.on_load();
    s.tick(2000);
    const first = s.document.getElementById('ai-image-wrapper').children[0];
    assert.equal(first.style.left, '102px');
    assert.equal(first.style.top, '250px');
});

test('global validation blocker prevents every version from loading even valid LOW plans', async () => {
    for (const version of [1, 2, 3, 4]) {
        const s = setup(), requested = [];
        s.context.fetch = async url => {
            requested.push(url);
            return { ok: true, json: async () => ({ experiment_start_allowed: false,
                valid_versions: [1, 3], validation_errors: ['required orange misses = 2, available orange targets = 1'] }) };
        };
        await assert.rejects(s.context.loadAiResources(vm.runInContext(`EXPERIMENT_CONDITIONS[${version}]`, s.context)), /Experiment start blocked/);
        assert.deepEqual(requested, ['data/generated/conditions/validation_status.json']);
        if ([2, 4].includes(version)) {
            await assert.rejects(s.context.loadAiResources(vm.runInContext(`EXPERIMENT_CONDITIONS[${version}]`, s.context), { allowValidatedPartial: true }), /Experiment start blocked/);
            assert.equal(requested.length, 2);
        }
    }
});

test('Pass/Reject before the verdict: click ignored, accepted once the verdict is shown (16.11.2026)', () => {
    const s = setup(), trial = create(s, 1, fixture(1));
    trial.stimulus(); trial.on_load(); s.tick(3);
    s.document.getElementById('ai-pass').click();
    assert.equal(s.finished.length, 0);
    s.tick(3000);
    assert.match(s.document.getElementById('ai-agent-verdict').innerHTML, /verdict-value/);
    assert.match(s.document.getElementById('ai-search-status').innerHTML, /Verdict submitted/);
    s.document.getElementById('ai-pass').click();
    assert.equal(s.finished.length, 1);
    assert.equal(s.finished[0].responded_before_ai_verdict, undefined);
    assert.equal(s.timers.size, 0);
});

test('search log (27.11./30.11./03.12.2026): opened via the status line, collapsed, status messages without numbers, process only, 4 areas x 8 checks, opens counted; each step >= 250 ms', () => {
    const s = setup(), item = fixture(1, 'main_task', 'Pass', 3);
    const trial = create(s, 1, item);
    const html = trial.stimulus();
    // 03.12.2026: the status line ("Area x of 4" / "Search complete") is the summary of the log; verdict below the log.
    assert.match(html, /<details id="ai-search-log" class="ai-search-log ai-step-log"><summary id="ai-search-step"><\/summary><ol id="ai-search-log-list"><\/ol><\/details>/);
    assert.ok(html.indexOf('id="ai-agent-verdict"') > html.indexOf('id="ai-search-log"'));
    assert.ok(!html.includes('4 areas, 8 checks each'));
    trial.on_load();
    const log = s.document.getElementById('ai-search-log');
    const list = s.document.getElementById('ai-search-log-list');
    // Start delay (1 s main task), then the first step; the second step follows only after >= 250 ms.
    s.tick(Math.round(AI_START_DELAY_MS_MAIN() / 30) + 1);
    assert.equal(list.children.length, 2); // area heading + first check
    s.tick(7);
    assert.equal(list.children.length, 2);
    s.tick(2);
    assert.equal(list.children.length, 3);
    // Open twice during the search, close once.
    log.open = true; log.handlers.toggle(); s.advance(400);
    log.open = false; log.handlers.toggle();
    assert.match(s.document.getElementById('ai-search-step').innerHTML, /Area 1 of 4/);
    log.open = true; log.handlers.toggle();
    s.tick(3000);
    const texts = list.children.map(li => li.textContent);
    assert.equal(texts.length, 36);
    assert.equal(list.children.filter(li => li.className === 'ai-search-log-area').length, 4);
    assert.equal(texts[0], 'Scanning bottom right area');
    assert.equal(texts[1], 'Checking light areas for small Os');
    assert.equal(texts[35], 'Checking dark areas for large Ls');
    assert.ok(texts.every(t => !/none|found|marked|defect/i.test(t)));
    // 03.12.2026: after the search "Verdict submitted" (04.12.2026, formerly "Search complete") replaces "Searching"; the last area line stays as the log toggle.
    assert.match(s.document.getElementById('ai-search-status').innerHTML, /Verdict submitted/);
    assert.match(s.document.getElementById('ai-search-step').innerHTML, /Area 4 of 4/);
    s.advance(100);
    s.document.getElementById('ai-pass').click();
    const row = s.finished[0];
    assert.equal(row.search_log_open_count, 2);
    assert.ok(row.search_log_open_ms >= 500);
});
function AI_START_DELAY_MS_MAIN() { return 1000; }

test('settings card (02./03.12.2026): collapsed "Settings" only, in the identity block with the name, active search order, opens counted', () => {
    const s = setup(), item = fixture(1, 'main_task', 'Pass', 3);
    const trial = create(s, 1, item);
    const html = trial.stimulus();
    // Directly below the name, above the search status; collapsed (no "open"), summary is only "Settings".
    // G1 (03.12.2026): name and card together in the identity block; summary = "Settings" + dropdown chevron.
    assert.match(html, /<div class="agent-id"><h3>[A-Z]{2}\d{2}<\/h3>\s*<details id="ai-agent-card" class="agent-card compact"><summary><span>Settings<\/span><svg/);
    assert.ok(html.indexOf('class="agent-activity"') > html.indexOf('ai-agent-card'));
    assert.ok(html.indexOf('ai-agent-card') < html.indexOf('ai-search-status'));
    // Rows: grid with the order numbers at their positions (bottom_right, bottom_left, top_left, top_right), then firsts.
    assert.match(html, /<span class="agent-card-grid"><span>3<\/span><span>4<\/span><span>2<\/span><span>1<\/span><\/span>/);
    for (const text of ['Light first', 'Small first', 'O first']) assert.ok(html.includes(text), text);
    trial.on_load();
    const card = s.document.getElementById('ai-agent-card');
    card.open = true; card.handlers.toggle(); s.advance(300);
    card.open = false; card.handlers.toggle();
    card.open = true; card.handlers.toggle(); s.advance(200);
    s.tick(3000);
    s.document.getElementById('ai-pass').click();
    const row = s.finished[0];
    assert.equal(row.settings_card_open_count, 2);
    assert.ok(row.settings_card_open_ms >= 500);
});

test('settings card rows: dashes until a setting is chosen; same icons for the configuration labels', () => {
    const s = setup();
    const empty = vm.runInContext('agentCardRows({})', s.context);
    assert.equal((empty.match(/class="agent-card-value">–</g) || []).length, 4);
    const partial = vm.runInContext("agentCardRows({ direction: ['top_left', 'top_right'], background: 'dark' })", s.context);
    assert.match(partial, /<span>1<\/span><span>2<\/span><span><\/span><span><\/span>/);
    assert.ok(partial.includes('Dark first'));
    for (const key of ['direction', 'background', 'size', 'type']) {
        const label = vm.runInContext(`customizationLabelHtml('${key}')`, s.context);
        assert.match(label, /^<span class="cfg-label-icon">/);
        assert.ok(label.endsWith(vm.runInContext(`CUSTOMIZATION_LABELS.${key}`, s.context)));
    }
});

test('error explanation (02.12.2026): same vague cause in both conditions, High adds orange; no "In testing"', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'experiment.js'), 'utf8');
    const fn = src.slice(src.indexOf('function errorExplanation()'), src.indexOf('const ai_mistakes_trial'));
    for (const [mode, expected] of [['low', /^Its errors result from technical limitations of its image analysis that cannot be fully eliminated\.$/],
                                    ['high', /cannot be fully eliminated and mainly lead to errors on <span style="color:#C25E00;">orange<\/span> symbols\.$/]]) {
        const ctx = vm.createContext({ condition: { predictabilityCondition: mode } });
        assert.match(vm.runInContext(`${fn}; errorExplanation()`, ctx), expected);
    }
    assert.ok(!/In testing/.test(fn));
});
