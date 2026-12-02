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
function fitDecisionColumn() {
    if (typeof window === 'undefined' || typeof document.querySelector !== 'function') return;
    const col = document.querySelector('.experiment-container > .right-column');
    if (col && col.style && typeof col.getBoundingClientRect === 'function') {
        if (window.innerWidth <= 760) col.style.maxHeight = '';
        else col.style.maxHeight = `${Math.max(240, window.innerHeight - Math.max(col.getBoundingClientRect().top, 8) - 8)}px`;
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
function agentCardHtml(id, settings) {
    return `<details id="${id}" class="agent-card"><summary>Settings</summary><div class="agent-card-rows">${agentCardRows(settings)}</div></details>`;
}
// From a built search order ({ direction: { order }, ... }) to card settings.
function agentCardSettings(searchOrder) {
    return { direction: searchOrder.direction.order, background: searchOrder.background.order[0],
             size: searchOrder.size.order[0], type: searchOrder.type.order[0] };
}

// No scrollbar in the agent panel (02.12.2026): the open search log list gets exactly the height that is left in the
// panel (between 36 px and its CSS maximum), so the panel itself never needs to scroll; if even 36 px do not fit,
// the search log is closed. The settings card opens as an overlay and takes no space, so it is left out of the
// measurement. Pass/Reject stay visible in any case.
function fitAgentPanel() {
    if (typeof document.querySelector !== 'function') return;
    const panel = document.querySelector('.right-column > .ki-panel');
    if (!panel || typeof panel.scrollHeight !== 'number') return;
    const log = panel.querySelector('.ai-search-log'), list = log && log.querySelector('ol');
    const overlay = panel.querySelector('.agent-card[open] .agent-card-rows');
    if (overlay) overlay.style.display = 'none';
    const spare = () => panel.clientHeight - panel.scrollHeight;
    if (list) list.style.maxHeight = '';
    if (log && log.open && list) {
        list.style.maxHeight = `${Math.max(36, list.clientHeight + spare())}px`;
        if (spare() < 0) log.open = false;
    }
    if (overlay) overlay.style.display = '';
}
