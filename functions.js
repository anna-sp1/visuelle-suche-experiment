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
    if (!fitDecisionColumnInstalled && typeof window.addEventListener === 'function') {
        fitDecisionColumnInstalled = true;
        window.addEventListener('resize', fitDecisionColumn);
        window.addEventListener('scroll', fitDecisionColumn, { passive: true });
    }
}
