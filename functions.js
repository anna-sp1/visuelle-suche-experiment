/**
 * Nicht interaktive KI-Ringe an den unveränderten CSV-Koordinaten.
 */
function renderRing(containerId, originalX, originalY, elementSize, originalWidth = ORIGINAL_BILD_BREITE, image = null) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // 1. Skalierungsfaktor des aktuellen Bildschirms berechnen
    const rect = container.getBoundingClientRect();
    let scale = rect.width ? (rect.width / originalWidth) : 1;
    let offsetX = 0, offsetY = 0;
    if (image && image.naturalHeight) {
        // Layout dimensions use the same CSS coordinate system as absolute left/top.
        // getBoundingClientRect() can include a surrounding transform and may differ
        // from the image box. object-fit: contain can also add empty margins.
        const boxWidth = image.clientWidth || image.offsetWidth;
        const boxHeight = image.clientHeight || image.offsetHeight;
        if (boxWidth && boxHeight) {
            scale = Math.min(boxWidth / originalWidth, boxHeight / image.naturalHeight);
            offsetX = (image.offsetLeft || 0) + (boxWidth - originalWidth * scale) / 2;
            offsetY = (image.offsetTop || 0) + (boxHeight - image.naturalHeight * scale) / 2;
        }
    }

    // 2. Originalgrößen berechnen
    // 0.9 (formerly 1.2, before that 1.6): AI rings another 25% smaller (08.11.2026) so that dense images overlap less.
    // Large rings stay wider than the diagonal of large symbols (size_px 35 at 1000 px width).
    const originalRadius = (elementSize === 'groß') ? (19 * 0.9 * 2) : (12 * 0.9 * 2);
    const originalDiameter = originalRadius * 2;
    const currentX = offsetX + originalX * scale;
    const currentY = offsetY + originalY * scale;
    const currentDiameter = originalDiameter * scale;

    const ringElement = document.createElement('div');
    ringElement.classList.add('ki-ring'); 
    ringElement.style.position = 'absolute'; // Wichtig für Skalierung
    ringElement.style.width = currentDiameter + 'px';
    ringElement.style.height = currentDiameter + 'px';
    ringElement.style.left = currentX + 'px';
    ringElement.style.top = currentY + 'px';

    ringElement.style.pointerEvents = 'none';
    container.appendChild(ringElement);
    return ringElement;
}

/** Entfernbare manuelle Zählhilfe, ausschließlich für Training ohne KI. */
function renderTrainingMarker(container, x, y, image) {
    const marker = document.createElement('div');
    marker.classList.add('ki-ring', 'training-marker');
    // Large source symbols use size_px=35 (diagonal ~50px); 56px (formerly 72px) still encloses them.
    const scale = image?.naturalWidth ? (image.clientWidth || image.offsetWidth || image.naturalWidth) / image.naturalWidth : 1;
    const diameter = 56 * scale;
    marker.style.width = diameter + 'px';
    marker.style.height = diameter + 'px';
    marker.style.left = x + 'px';
    marker.style.top = y + 'px';
    marker.style.pointerEvents = 'auto';
    marker.addEventListener('click', function(event) {
        event.stopPropagation();
        marker.remove();
    });
    container.appendChild(marker);
    return marker;
}

// Highlights the image quarter the agent is currently searching (feedback 11.11.2026: the search
// order should be visible where participants are looking, not only in the side panel).
// Same helper for the configuration demo and the AI trials, so both look identical.
function showSearchArea(containerId, direction) {
    const container = document.getElementById(containerId);
    if (!container?.querySelector) return;
    let area = container.querySelector(':scope > .ai-search-area');
    if (!area) {
        area = document.createElement('div');
        area.className = 'ai-search-area';
        area.setAttribute('aria-hidden', 'true');
        container.appendChild(area);
    }
    const [vertical, horizontal] = direction.split('_');
    area.style.top = vertical === 'top' ? '0' : '50%';
    area.style.left = horizontal === 'left' ? '0' : '50%';
}
function clearSearchArea(containerId) {
    document.getElementById(containerId)?.querySelector?.(':scope > .ai-search-area')?.remove();
}

// Faint grey lines dividing the image into its four search areas (feedback 11.11.2026).
// Used on the configuration/standard preview image and in the AI practice (calibration) block.
function showQuadrantLines(containerId) {
    const container = document.getElementById(containerId);
    if (!container?.querySelector || container.querySelector(':scope > .quadrant-lines')) return;
    const lines = document.createElement('div');
    lines.className = 'quadrant-lines';
    lines.setAttribute('aria-hidden', 'true');
    container.appendChild(lines);
}

// Number of base ticks a step is held: steps with a ring are held for ringMs, empty steps for one tick.
function searchHoldTicks(drawnCount, ringMs) {
    return drawnCount > 0 ? Math.max(1, Math.round(ringMs / SEARCH_TICK_MS)) : 1;
}
// Lights up the elements of the search order that belong to the current step (null clears).
// Elements carry data-dim (direction/background/size/type) and data-v (value).
function markSearchStep(root, step) {
    if (!root?.querySelectorAll) return;
    root.querySelectorAll('[data-dim][data-v]').forEach(el =>
        el.classList.toggle('is-searching', !!step && step[el.dataset.dim] === el.dataset.v));
}

// Minimum time per search area: the next area (or the end of the search) only starts once the current area has
// been active for SEARCH_AREA_MIN_MS. tick() once per interval tick; enter() when a step starts.
function createAreaPacer(minMs) {
    const minTicks = Math.max(1, Math.round(minMs / SEARCH_TICK_MS));
    let area = null, ticks = 0;
    return {
        tick() { ticks++; },
        mustWait(nextDirection) { return area !== null && nextDirection !== area && ticks < minTicks; },
        enter(direction) { if (direction !== area) { area = direction; ticks = 0; } }
    };
}

// Warning when leaving or reloading the page (18.11.2026, internal pilot: JATOS ends a reloaded run with FAIL and
// all answers are lost). Active from consent until the submission screen; the browser shows its own generic dialog.
let leaveWarningActive = false;
function leaveWarningHandler(event) {
    event.preventDefault();
    event.returnValue = '';
    return '';
}
function setLeaveWarning(on) {
    if (typeof window === 'undefined' || !window.addEventListener || on === leaveWarningActive) return;
    if (on) window.addEventListener('beforeunload', leaveWarningHandler);
    else window.removeEventListener('beforeunload', leaveWarningHandler);
    leaveWarningActive = on;
}

// Search log (user decisions 27.11. and 30.11.2026): status messages in plain language, without line numbers, that describe the
// process only, never results (no 'none'/'found', no number of marks or symbols). Not anthropomorphic: no first
// person, no reasons. 4 areas x 8 checks = 32 checks + 4 area lines = 36 lines. Used in the AI trials and the demo.
// Returns HTML: the show/hide part is styled separately (30.11.2026).
function searchLogSummary(open) {
    return `4 areas, 8 checks each <span class="search-log-toggle">${open ? 'hide' : 'show'} log</span>`;
}
const SEARCH_LOG_LINE_NUMBERS = false;   // 30.11.2026: no line numbers (less 'code-like')
function searchLogNumber(n) {
    return SEARCH_LOG_LINE_NUMBERS ? `${String(n).padStart(2, '0')} ` : '';
}
function searchLogAreaText(n, step) {
    return `${searchLogNumber(n)}Scanning ${step.direction.replaceAll('_', ' ')} area`;
}
function searchLogStepText(n, step) {
    return `${searchLogNumber(n)}Checking ${step.background} areas for ${step.size} ${step.type}s`;
}

// Scroll cues (30.11.2026): marks a scrollable box with 'more-above' / 'more-below' while content is hidden in that
// direction, so the CSS can show an edge shadow. Used for the configuration board and the search log lists.
function attachScrollCues(el) {
    if (!el || !el.classList || typeof el.classList.toggle !== 'function' || typeof el.addEventListener !== 'function') return;
    const update = () => {
        el.classList.toggle('more-above', el.scrollTop > 1);
        el.classList.toggle('more-below', el.scrollTop + el.clientHeight < el.scrollHeight - 1);
    };
    el.addEventListener('scroll', update, { passive: true });
    if (typeof ResizeObserver === 'function') new ResizeObserver(update).observe(el);
    if (typeof MutationObserver === 'function') new MutationObserver(update).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden'] });
    update();
}

// Pass/Reject always visible (30.11.2026): on wide screens the right column (agent panel + decision panel) is limited
// to the visible height below its top edge; the agent panel / training hints then scroll inside (see style.css 31).
// One global listener; call fitDecisionColumn() in on_load of every trial with a right column.
let fitDecisionColumnInstalled = false;
const RIGHT_COLUMN_MAX_HEIGHT = 664;   // px; right column at 1366 x 768 (agent panel about 410 px)
function fitDecisionColumn() {
    if (typeof window === 'undefined' || typeof document.querySelector !== 'function') return;
    const col = document.querySelector('.experiment-container > .right-column');
    if (col && col.style && typeof col.getBoundingClientRect === 'function') {
        if (window.innerWidth <= 760) { col.style.maxHeight = ''; col.style.height = ''; }
        else {
            // 03.12.2026: fixed height = image height, at most the visible height. The agent panel fills the rest
            // of the column, so Pass/Reject stay at the same place when the settings card or the search log opens.
            const visible = window.innerHeight - Math.max(col.getBoundingClientRect().top, 8) - 8;
            const image = col.parentNode && col.parentNode.firstElementChild;
            const imageHeight = image && typeof image.getBoundingClientRect === 'function' ? image.getBoundingClientRect().height : 0;
            // At most RIGHT_COLUMN_MAX_HEIGHT (03.12.2026): on large screens the agent panel keeps the size it has at
            // about 1366 x 768 instead of stretching with the image.
            const height = Math.max(320, Math.min(visible, imageHeight > 0 ? imageHeight : visible, RIGHT_COLUMN_MAX_HEIGHT));
            col.style.height = `${height}px`;
            col.style.maxHeight = `${height}px`;
        }
    }
    fitAgentPanel();
    if (!fitDecisionColumnInstalled && typeof window.addEventListener === 'function') {
        fitDecisionColumnInstalled = true;
        window.addEventListener('resize', fitDecisionColumn);
        window.addEventListener('scroll', fitDecisionColumn, { passive: true });
    }
}

// Icon + label for the configuration rows (customization and standard screens), same icons as the settings card.
const CUSTOMIZATION_ICON_KEYS = { direction: 'route', background: 'background', size: 'size', type: 'defect' };
function customizationLabelHtml(key) {
    return `<span class="cfg-label-icon">${AGENT_CARD_ICONS[CUSTOMIZATION_ICON_KEYS[key]]}</span>${CUSTOMIZATION_LABELS[key]}`;
}

// Agent settings card (02.12.2026): grey, collapsible, in the agent area directly below the name and above
// "Searching". Collapsed it shows only "Settings". Rows: search order (route icon + 2x2 grid with the order numbers),
// background, size (Aa), defect type. Empty rows show a dash until the setting is chosen (customization page).
const AGENT_CARD_ICONS = {
    route: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h11a3.5 3.5 0 0 1 0 7H9a3.5 3.5 0 0 0 0 7h11"/><path d="M17 16.5l3 2.5-3 2.5"/><circle cx="4" cy="5" r="1.6"/></svg>',
    background: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" class="fill"/></svg>',
    size: '<span class="agent-card-aa" aria-hidden="true">A<small>a</small></span>',
    defect: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="2.5" class="fill"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
};
const AGENT_CARD_POSITIONS = { top_left: 0, top_right: 1, bottom_left: 2, bottom_right: 3 };
function agentCardGrid(order) {
    const cells = ['', '', '', ''];
    (order || []).forEach((direction, i) => { if (direction in AGENT_CARD_POSITIONS) cells[AGENT_CARD_POSITIONS[direction]] = i + 1; });
    return `<span class="agent-card-grid">${cells.map(n => `<span>${n}</span>`).join('')}</span>`;
}
// settings: { direction: [...order], background, size, type } with possibly missing values.
function agentCardRows(settings = {}) {
    const first = value => value ? `${value[0].toUpperCase()}${value.slice(1)} first` : '–';
    const direction = settings.direction && settings.direction.length ? agentCardGrid(settings.direction) : '–';
    return [['route', direction, 'Search order'], ['background', first(settings.background), 'Background'],
            ['size', first(settings.size), 'Size'], ['defect', first(settings.type), 'Defect type']]
        .map(([icon, value, label]) => `<span class="agent-card-icon" title="${label}">${AGENT_CARD_ICONS[icon]}</span><span class="agent-card-value">${value}</span>`).join('');
}
// settings === null: empty card (configuration screens before the first demo).
function agentCardHtml(id, settings) {
    return `<details id="${id}" class="agent-card compact"><summary><span>Settings</span>${AGENT_CARD_ICONS.chevron}</summary><div class="agent-card-rows">${settings ? agentCardRows(settings) : ''}</div></details>`;
}
// From a built search order ({ direction: { order }, ... }) to card settings.
function agentCardSettings(searchOrder) {
    return { direction: searchOrder.direction.order, background: searchOrder.background.order[0],
             size: searchOrder.size.order[0], type: searchOrder.type.order[0] };
}

// No scrollbar in the agent panel (02.12.2026): the open search log list gets exactly the height that is left in the
// panel (between 36 px and its CSS maximum), so the panel itself never needs to scroll; if even 36 px do not fit,
// the search log is closed. Pass/Reject stay visible in any case.
function fitAgentPanel() {
    if (typeof document.querySelector !== 'function') return;
    const panel = document.querySelector('.right-column > .ki-panel');
    if (!panel || typeof panel.scrollHeight !== 'number') return;
    const log = panel.querySelector('.ai-search-log'), list = log && log.querySelector('ol');
    // 03.12.2026: settings card always in two columns (class compact in agentCardHtml), same layout on every screen size.
    const activity = panel.querySelector('.agent-activity');
    // Free height: the panel and, since the activity area is a flex child, its own overflow (03.12.2026).
    const spare = () => Math.min(panel.clientHeight - panel.scrollHeight,
        activity && typeof activity.scrollHeight === 'number' ? activity.clientHeight - activity.scrollHeight : Infinity);
    // 03.12.2026: no spacing changes any more (former .tight): only the open search log adapts. It gets exactly the
    // height left between the status lines and the verdict, so nothing else in the panel moves; if less than 36 px
    // are left, the log closes again. Verdict and Pass/Reject never move.
    const card = panel.querySelector('.agent-card'), rows = card && card.querySelector('.agent-card-rows');
    if (list) list.style.maxHeight = '';
    if (rows && rows.style) { rows.style.maxHeight = ''; rows.style.overflowY = ''; }
    // Very low windows only: an open settings card that does not fit scrolls inside the card instead of pushing the verdict.
    if (card && card.open && rows && spare() < 0) {
        rows.style.maxHeight = `${Math.max(30, Math.floor(rows.clientHeight + spare()) - 1)}px`;
        rows.style.overflowY = 'auto';
    }
    if (log && log.open && list) {
        list.style.maxHeight = `${Math.max(36, Math.floor(list.clientHeight + spare()))}px`;
        if (spare() < 0) log.open = false;
    }
}

// Verdict box content (03.12.2026; 04.12.2026 without the "Final verdict:" label, see SEARCH_DONE_HTML).
function verdictHtml(verdict) {
    return `<span class="verdict-value">${String(verdict).toUpperCase()}</span>`;
}

// Full screen (03.12.2026): request once at the start (see one_sitting_trial); every AI trial records whether the page
// was still in full screen and the window height, so differences in display size can be checked in the analysis.
function requestFullscreenSafe() {
    try {
        const el = document.documentElement;
        const request = el.requestFullscreen || el.webkitRequestFullscreen;
        if (!request) return;
        const result = request.call(el);
        if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (e) { /* not supported or refused: the study continues in the normal window */ }
}
function displayStateData() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return {};
    return { is_fullscreen: (document.fullscreenElement || document.webkitFullscreenElement) ? 1 : 0,
             window_width: window.innerWidth, window_height: window.innerHeight };
}

// Pass/Reject in all texts (04.12.2026): always the same colour (green #17653d, red #a32935), bold italic.
const PASS_WORD = '<span class="verdict-word verdict-word-pass">Pass</span>';
const REJECT_WORD = '<span class="verdict-word verdict-word-reject">Reject</span>';

// Status after the search (04.12.2026): "Verdict submitted" in the design of the former "Search complete"
// (replaces it, and the former "Final verdict:" label in the verdict box).
const SEARCH_DONE_HTML = '<span class="ai-done">Verdict submitted</span>';

// Text pages (04.12.2026, modelled on SoSci Survey): every page that shows only text (plus at most a text field or a
// choice) and exactly one button gets the same white box at the same place, and its button is moved out of the box to
// the bottom right (style.css 38). The box has a minimum height that holds the longest instruction text, so the
// button does not jump between pages. Pages with their own layout (consent and debriefing documents, configuration
// page, task trials, questionnaires, pages with several answer buttons) are left as they are.
const TEXT_PAGE_SKIP = '.doc-page, .cfg-layout, .experiment-container, #ai-stimulus-image, #training-image, form';
function normalizeTextPage() {
    if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
    const content = document.getElementById('jspsych-content');
    if (!content || !content.classList) return;
    // Questionnaire pages (jsPsych survey plugins): same box and button position (04.12.2026). The submit button
    // must stay inside the form, so the box and the button bar are built inside it; the preamble moves into the box.
    const form = content.querySelector('#jspsych-survey-likert-form, #jspsych-survey-text-form');
    if (form) {
        if (form.querySelector('.text-card')) return;
        const submit = form.querySelector(':scope > input[type="submit"]');
        if (!submit) return;
        const card = document.createElement('div');
        card.className = 'text-card';
        const preamble = content.querySelector('#jspsych-survey-likert-preamble, .jspsych-survey-text-preamble');
        if (preamble && preamble.textContent.trim()) card.appendChild(preamble);
        [...form.childNodes].filter(node => node !== submit).forEach(node => card.appendChild(node));
        const footer = document.createElement('div');
        footer.className = 'text-footer';
        footer.appendChild(submit);
        const area = document.createElement('div');
        area.className = 'text-area';
        area.appendChild(card);
        form.append(area, footer);
        // Short questionnaires (1-2 statements) use the free height for more space around the instruction (04.12.2026).
        card.classList.toggle('few-items', form.querySelectorAll('.jspsych-survey-likert-statement').length <= 2);
        content.classList.add('text-page', 'survey-page');
        return;
    }
    content.classList.remove('survey-page');
    const stimulus = content.querySelector('#jspsych-html-button-response-stimulus');
    const isText = stimulus && !stimulus.querySelector(TEXT_PAGE_SKIP);
    const buttons = isText ? [...content.querySelectorAll('button')] : [];
    const group = content.querySelector('#jspsych-html-button-response-btngroup');
    // Question with several answer buttons (e.g. the pattern questions): the same box, answers inside it (04.12.2026).
    const isChoice = isText && buttons.length > 1 && group && buttons.every(b => group.contains(b));
    if (!isText || (buttons.length !== 1 && !isChoice)) { content.classList.remove('text-page'); return; }
    if (stimulus.querySelector(':scope > .text-footer, .choice-card')) return;   // already done for this page
    // The visible box: descend through wrappers that only hold one element and no text of their own.
    let card = stimulus;
    const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    while (card.children.length === 1 && card.firstElementChild.tagName === 'DIV' && !ownText(card)) {
        if (card !== stimulus) card.classList.add('text-card-wrap');
        card = card.firstElementChild;
    }
    if (card === stimulus) {                                             // loose text: wrap it into a box
        card = document.createElement('div');
        while (stimulus.firstChild) card.appendChild(stimulus.firstChild);
        stimulus.appendChild(card);
    }
    card.classList.add('text-card');
    // 04.12.2026: the box fits its text and sits vertically centred in a fixed area; the button bar below that area
    // stays at the same place on every page.
    const area = document.createElement('div');
    area.className = 'text-area';
    card.parentElement.insertBefore(area, card);
    area.appendChild(card);
    if (isChoice) {
        card.classList.add('choice-card');
        group.classList.add('choice-buttons');
        card.appendChild(group);
        content.classList.add('text-page');
        return;
    }
    const button = buttons[0];
    const holder = button.closest('.jspsych-html-button-response-button') || button;
    const oldParent = holder.parentElement;
    const footer = document.createElement('div');
    footer.className = 'text-footer';
    footer.appendChild(holder);
    stimulus.appendChild(footer);
    if (area.parentElement !== stimulus) stimulus.insertBefore(area, footer);
    // Remove wrappers inside the box that held only the button (and line breaks).
    let empty = oldParent;
    while (empty && empty !== card && card.contains(empty) && !empty.textContent.trim() && !empty.querySelector('input, textarea, select, img')) {
        const parent = empty.parentElement; empty.remove(); empty = parent;
    }
    [...card.querySelectorAll(':scope > br')].forEach(br => { if (!br.nextSibling || br.nextElementSibling === null) br.remove(); });
    content.classList.add('text-page');
}
let textPageObserver = null;
function installTextPageLayout() {
    if (textPageObserver || typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    const content = document.getElementById('jspsych-content');
    if (!content) return;
    textPageObserver = new MutationObserver(normalizeTextPage);
    textPageObserver.observe(content, { childList: true });
}

// Shimmering status text (04.12.2026): change only the text of an existing shimmer span, never re-create it. Re-creating
// it on every search step restarted the animation, so the light streak never got past the first letters.
function setShimmerText(element, className, text) {
    if (!element) return;
    const span = element.querySelector?.(`:scope > span.${className}`);
    if (span) { if (span.textContent !== text) span.textContent = text; return; }
    element.innerHTML = `<span class="${className}">${text}</span>`;
}
