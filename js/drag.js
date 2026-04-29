/**
 * drag.js
 * Pure JS drag-and-drop for reordering resume sections
 */

function initDrag() {
    const container = document.getElementById('draggable-sections');
    if (!container) return;

    let dragged = null;
    let placeholder = null;

    // ---- DRAG START ----
    container.addEventListener('dragstart', e => {
        const section = e.target.closest('.draggable-section');
        if (!section) return;

        dragged = section;
        section.classList.add('dragging');

        // Create a placeholder element
        placeholder = document.createElement('div');
        placeholder.style.cssText = `height:${section.offsetHeight}px;border:2px dashed #c9a84c;border-radius:12px;background:rgba(201,168,76,0.06);margin-bottom:0.9rem;`;
        placeholder.className = 'drag-placeholder';

        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', section.dataset.section);
    });

    // ---- DRAG OVER ----
    container.addEventListener('dragover', e => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        const target = e.target.closest('.draggable-section');
        if (!target || target === dragged) return;

        const bounding = target.getBoundingClientRect();
        const offset   = e.clientY - bounding.top;
        const isAfter  = offset > bounding.height / 2;

        if (isAfter) {
            container.insertBefore(placeholder, target.nextSibling);
        } else {
            container.insertBefore(placeholder, target);
        }
    });

    // ---- DROP ----
    container.addEventListener('drop', e => {
        e.preventDefault();
        if (!dragged || !placeholder) return;

        container.insertBefore(dragged, placeholder);
        cleanup();
        syncSectionOrder();
    });

    // ---- DRAG END ----
    container.addEventListener('dragend', () => {
        cleanup();
    });

    function cleanup() {
        if (dragged) dragged.classList.remove('dragging');
        if (placeholder && placeholder.parentNode) placeholder.parentNode.removeChild(placeholder);
        dragged = null;
        placeholder = null;
    }

    // Make each draggable section's handle activate drag
    setupDraggableHandles(container);
}

// Make the ⠿ icon (and header) draggable
function setupDraggableHandles(container) {
    const sections = container.querySelectorAll('.draggable-section');
    sections.forEach(sec => {
        sec.setAttribute('draggable', 'true');

        const handle = sec.querySelector('.draggable-handle');
        if (handle) {
            handle.style.cursor = 'grab';
        }
    });
}

// Read current DOM order → update state → re-render preview
function syncSectionOrder() {
    const container = document.getElementById('draggable-sections');
    const sections = container.querySelectorAll('.draggable-section');
    const newOrder = Array.from(sections).map(s => s.dataset.section);
    reorderSections(newOrder);
    showToast('Sections reordered', '');
}

// Observe new sections added dynamically and make them draggable
const dragObserver = new MutationObserver(() => {
    const container = document.getElementById('draggable-sections');
    if (container) setupDraggableHandles(container);
});

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('draggable-sections');
    if (container) {
        dragObserver.observe(container, { childList: true });
    }
});
