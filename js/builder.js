/**
 * builder.js
 * Core resume builder logic: state, form management, save/load, preview updates
 */

// ============================================================
// GLOBAL STATE
// ============================================================
const state = {
    id: RESUME_ID || null,
    template: 'modern',
    themeColor: '#2563eb',
    fontFamily: 'DM Sans',
    sectionOrder: ['experience', 'education', 'skills', 'projects'],
    avatarUrl: null,
    data: {
        name: '', title: '', summary: '',
        email: '', phone: '', location: '', linkedin: '', website: '',
        experience: [],
        education: [],
        skills: [],
        projects: []
    }
};

let zoomLevel = 1.0;
let saveTimeout = null;
let isSaving = false;

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
    if (state.id) {
        await loadResume(state.id);
    } else {
        // Add starter items
        addItem('experience', true);
        addItem('education', true);
        addItem('skills', true);
    }
    updatePreview();
    initDrag();
});

// ============================================================
// LOAD EXISTING RESUME
// ============================================================
async function loadResume(id) {
    try {
        const res = await fetch(`api/resume.php?action=get&id=${id}`);
        const data = await res.json();
        if (!data.success) throw new Error(data.message);

        const r = data.resume;
        document.getElementById('resume-title').value = r.title || 'My Resume';

        // Restore template/theme/font
        switchTemplate(r.template_type || 'modern', true);
        state.themeColor = r.theme_color || '#2563eb';
        state.fontFamily = r.font_family || 'DM Sans';
        document.getElementById('theme-color').value = state.themeColor;
        document.getElementById('font-select').value = state.fontFamily;

        // Section order
        if (r.section_order && r.section_order.length) {
            state.sectionOrder = r.section_order;
            reorderSections(state.sectionOrder);
        }

        // Fill profile fields
        const d = r.resume_data || {};
        Object.assign(state.data, d);

        fillProfileFields(d);

        // Fill repeatable sections
        ['experience', 'education', 'skills', 'projects'].forEach(sec => {
            const container = document.getElementById(`${sec}-items`);
            container.innerHTML = '';
            state.data[sec] = [];
            (d[sec] || []).forEach(item => addItem(sec, false, item));
        });

        if (d.avatar) {
            state.avatarUrl = d.avatar;
            document.getElementById('avatar-preview').src = d.avatar;
        }

        updatePreview();
    } catch(e) {
        showToast('Failed to load resume: ' + e.message, 'error');
    }
}

// ============================================================
// PROFILE FIELD FILL
// ============================================================
function fillProfileFields(d) {
    const fields = ['name','title','summary','email','phone','location','linkedin','website'];
    fields.forEach(f => {
        const el = document.getElementById(`f-${f}`);
        if (el) el.value = d[f] || '';
    });
}

// ============================================================
// COLLECT PROFILE DATA FROM FORM
// ============================================================
function collectProfileData() {
    const fields = ['name','title','summary','email','phone','location','linkedin','website'];
    fields.forEach(f => {
        const el = document.getElementById(`f-${f}`);
        if (el) state.data[f] = el.value.trim();
    });
    state.data.avatar = state.avatarUrl || null;
}

// ============================================================
// ADD REPEATABLE ITEM
// ============================================================
function addItem(section, silent = false, initialData = null) {
    const container = document.getElementById(`${section}-items`);
    const idx = state.data[section].length;

    // Default empty data per section
    const defaults = {
        experience: { company:'', role:'', startDate:'', endDate:'', current:false, description:'' },
        education:  { school:'', degree:'', field:'', startDate:'', endDate:'', gpa:'', honors:'' },
        skills:     { name:'', category:'', level: 80 },
        projects:   { name:'', description:'', url:'', tech:'' }
    };

    const itemData = initialData ? { ...defaults[section], ...initialData } : { ...defaults[section] };
    state.data[section].push(itemData);

    const card = document.createElement('div');
    card.className = 'item-card';
    card.dataset.idx = idx;
    card.dataset.section = section;

    const headerLabel = getItemLabel(section, itemData);

    card.innerHTML = `
        <div class="item-card-header" onclick="toggleCardCollapse(this)">
            <span class="item-card-title">${headerLabel}</span>
            <div class="item-card-actions" onclick="event.stopPropagation()">
                <button class="item-collapse-btn" title="Toggle">▾</button>
                <button class="item-remove-btn" onclick="removeItem('${section}', ${idx})" title="Remove">×</button>
            </div>
        </div>
        <div class="item-card-body">
            ${buildItemFields(section, idx, itemData)}
        </div>
    `;

    container.appendChild(card);

    if (!silent) updatePreview();
    return card;
}

function getItemLabel(section, data) {
    if (section === 'experience') return data.company || data.role || 'New Experience';
    if (section === 'education')  return data.school  || 'New Education';
    if (section === 'skills')     return data.name    || 'New Skill';
    if (section === 'projects')   return data.name    || 'New Project';
    return 'New Item';
}

function toggleCardCollapse(header) {
    const body = header.nextElementSibling;
    const btn  = header.querySelector('.item-collapse-btn');
    body.classList.toggle('collapsed');
    btn.textContent = body.classList.contains('collapsed') ? '▸' : '▾';
}

// ============================================================
// BUILD FORM FIELDS PER SECTION
// ============================================================
function buildItemFields(section, idx, data) {
    const s = section;
    if (s === 'experience') return `
        <div class="form-row two-col">
            <div class="field-group">
                <label>Company *</label>
                <input type="text" value="${esc(data.company)}" placeholder="Google"
                    oninput="updateItem('experience',${idx},'company',this.value)">
            </div>
            <div class="field-group">
                <label>Job Title *</label>
                <input type="text" value="${esc(data.role)}" placeholder="Software Engineer"
                    oninput="updateItem('experience',${idx},'role',this.value)">
            </div>
        </div>
        <div class="form-row two-col">
            <div class="field-group">
                <label>Start Date</label>
                <input type="text" value="${esc(data.startDate)}" placeholder="Jan 2022"
                    oninput="updateItem('experience',${idx},'startDate',this.value)">
            </div>
            <div class="field-group">
                <label>End Date</label>
                <input type="text" value="${esc(data.endDate)}" placeholder="Present"
                    oninput="updateItem('experience',${idx},'endDate',this.value)">
            </div>
        </div>
        <div class="field-group">
            <label>Description / Achievements</label>
            <textarea rows="4" placeholder="• Led a team of 5 engineers..."
                oninput="updateItem('experience',${idx},'description',this.value)">${esc(data.description)}</textarea>
        </div>`;

    if (s === 'education') return `
        <div class="form-row two-col">
            <div class="field-group">
                <label>School *</label>
                <input type="text" value="${esc(data.school)}" placeholder="MIT"
                    oninput="updateItem('education',${idx},'school',this.value)">
            </div>
            <div class="field-group">
                <label>Degree</label>
                <input type="text" value="${esc(data.degree)}" placeholder="B.S."
                    oninput="updateItem('education',${idx},'degree',this.value)">
            </div>
        </div>
        <div class="form-row two-col">
            <div class="field-group">
                <label>Field of Study</label>
                <input type="text" value="${esc(data.field)}" placeholder="Computer Science"
                    oninput="updateItem('education',${idx},'field',this.value)">
            </div>
            <div class="field-group">
                <label>GPA</label>
                <input type="text" value="${esc(data.gpa)}" placeholder="3.9/4.0"
                    oninput="updateItem('education',${idx},'gpa',this.value)">
            </div>
        </div>
        <div class="form-row two-col">
            <div class="field-group">
                <label>Start Year</label>
                <input type="text" value="${esc(data.startDate)}" placeholder="2018"
                    oninput="updateItem('education',${idx},'startDate',this.value)">
            </div>
            <div class="field-group">
                <label>End Year</label>
                <input type="text" value="${esc(data.endDate)}" placeholder="2022"
                    oninput="updateItem('education',${idx},'endDate',this.value)">
            </div>
        </div>
        <div class="field-group">
            <label>Honors / Activities</label>
            <input type="text" value="${esc(data.honors)}" placeholder="Dean's List, Valedictorian"
                oninput="updateItem('education',${idx},'honors',this.value)">
        </div>`;

    if (s === 'skills') return `
        <div class="form-row two-col">
            <div class="field-group">
                <label>Skill *</label>
                <input type="text" value="${esc(data.name)}" placeholder="React.js"
                    oninput="updateItem('skills',${idx},'name',this.value)">
            </div>
            <div class="field-group">
                <label>Category</label>
                <input type="text" value="${esc(data.category)}" placeholder="Frontend"
                    oninput="updateItem('skills',${idx},'category',this.value)">
            </div>
        </div>
        <div class="field-group">
            <label>Proficiency Level</label>
            <div class="skill-level-wrap">
                <input type="range" min="20" max="100" value="${data.level || 80}"
                    oninput="updateItem('skills',${idx},'level',+this.value);this.nextElementSibling.textContent=getLevelLabel(+this.value)">
                <span>${getLevelLabel(data.level || 80)}</span>
            </div>
        </div>`;

    if (s === 'projects') return `
        <div class="field-group">
            <label>Project Name *</label>
            <input type="text" value="${esc(data.name)}" placeholder="My Awesome App"
                oninput="updateItem('projects',${idx},'name',this.value)">
        </div>
        <div class="field-group">
            <label>Technologies Used</label>
            <input type="text" value="${esc(data.tech)}" placeholder="React, Node.js, PostgreSQL"
                oninput="updateItem('projects',${idx},'tech',this.value)">
        </div>
        <div class="field-group">
            <label>Description</label>
            <textarea rows="3" placeholder="Brief description..."
                oninput="updateItem('projects',${idx},'description',this.value)">${esc(data.description)}</textarea>
        </div>
        <div class="field-group">
            <label>URL</label>
            <input type="url" value="${esc(data.url)}" placeholder="https://github.com/..."
                oninput="updateItem('projects',${idx},'url',this.value)">
        </div>`;

    return '';
}

function getLevelLabel(n) {
    if (n >= 90) return 'Expert';
    if (n >= 75) return 'Advanced';
    if (n >= 55) return 'Proficient';
    if (n >= 35) return 'Intermediate';
    return 'Beginner';
}

// ============================================================
// UPDATE ITEM DATA
// ============================================================
function updateItem(section, idx, field, value) {
    if (state.data[section][idx] !== undefined) {
        state.data[section][idx][field] = value;

        // Update card header label
        const cards = document.querySelectorAll(`#${section}-items .item-card`);
        if (cards[idx]) {
            const titleEl = cards[idx].querySelector('.item-card-title');
            if (titleEl) titleEl.textContent = getItemLabel(section, state.data[section][idx]);
        }
    }
    debouncedPreview();
}

// ============================================================
// REMOVE ITEM
// ============================================================
function removeItem(section, idx) {
    state.data[section].splice(idx, 1);

    // Re-render all items for this section
    const container = document.getElementById(`${section}-items`);
    container.innerHTML = '';
    const items = [...state.data[section]];
    state.data[section] = [];
    items.forEach(item => addItem(section, true, item));
    updatePreview();
}

// ============================================================
// TEMPLATE SWITCH
// ============================================================
function switchTemplate(name, silent = false) {
    state.template = name;
    document.querySelectorAll('.tpl-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.tpl === name);
    });
    const paper = document.getElementById('resume-preview');
    paper.className = `resume-paper template-${name}`;
    if (!silent) updatePreview();
}

// ============================================================
// THEME COLOR
// ============================================================
function updateThemeColor(color) {
    state.themeColor = color;
    updatePreview();
}

// ============================================================
// FONT FAMILY
// ============================================================
function updateFont(font) {
    state.fontFamily = font;
    updatePreview();
}

// ============================================================
// ZOOM
// ============================================================
function changeZoom(delta) {
    zoomLevel = Math.min(1.5, Math.max(0.4, zoomLevel + delta));
    document.getElementById('preview-wrapper').style.transform = `scale(${zoomLevel})`;
    document.getElementById('zoom-label').textContent = Math.round(zoomLevel * 100) + '%';
}

// ============================================================
// AVATAR UPLOAD
// ============================================================
async function uploadAvatar(input) {
    const file = input.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
        const res = await fetch('api/upload.php', { method: 'POST', body: formData });
        const data = await res.json();
        if (data.success) {
            state.avatarUrl = data.path;
            document.getElementById('avatar-preview').src = data.path;
            showToast('Photo uploaded!', 'success');
            updatePreview();
        } else {
            showToast(data.message || 'Upload failed', 'error');
        }
    } catch(e) {
        // Fallback: show local preview without uploading
        const reader = new FileReader();
        reader.onload = e => {
            state.avatarUrl = e.target.result;
            document.getElementById('avatar-preview').src = e.target.result;
            updatePreview();
        };
        reader.readAsDataURL(file);
    }
}

// ============================================================
// LIVE PREVIEW UPDATE
// ============================================================
let previewDebounce = null;

function debouncedPreview() {
    clearTimeout(previewDebounce);
    previewDebounce = setTimeout(updatePreview, 120);
}

function updatePreview() {
    collectProfileData();
    const html = renderTemplate(state.template, state.data, state.themeColor, state.fontFamily);
    document.getElementById('resume-preview').innerHTML = html;
    document.getElementById('resume-preview').style.fontFamily = `'${state.fontFamily}', system-ui, sans-serif`;
}

// ============================================================
// SAVE RESUME
// ============================================================
async function saveResume() {
    if (isSaving) return;
    isSaving = true;

    const label = document.getElementById('save-label');
    label.textContent = 'Saving...';

    collectProfileData();

    const payload = {
        action: 'save',
        id: state.id || 0,
        title: document.getElementById('resume-title').value.trim() || 'My Resume',
        resume_data: { ...state.data, avatar: state.avatarUrl },
        template_type: state.template,
        theme_color: state.themeColor,
        font_family: state.fontFamily,
        section_order: state.sectionOrder
    };

    try {
        const res  = await fetch('api/resume.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.success) {
            if (!state.id && data.id) {
                state.id = data.id;
                // Update URL without reload
                history.replaceState({}, '', `builder.php?id=${data.id}`);
            }
            label.textContent = 'Saved ✓';
            showToast('Resume saved!', 'success');
            setTimeout(() => { label.textContent = 'Save'; }, 2000);
        } else {
            throw new Error(data.message);
        }
    } catch(e) {
        label.textContent = 'Save';
        showToast('Save failed: ' + e.message, 'error');
    } finally {
        isSaving = false;
    }
}

// Auto-save every 60 seconds if dirty
setInterval(() => {
    if (state.id) saveResume();
}, 60000);

// ============================================================
// REORDER SECTIONS (called by drag.js)
// ============================================================
function reorderSections(order) {
    const container = document.getElementById('draggable-sections');
    order.forEach(key => {
        const el = container.querySelector(`.draggable-section[data-section="${key}"]`);
        if (el) container.appendChild(el);
    });
    state.sectionOrder = order;
    updatePreview();
}

// ============================================================
// TOAST NOTIFICATION
// ============================================================
function showToast(message, type = '') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.style.display = 'block';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => { toast.style.display = 'none'; }, 3000);
}

// ============================================================
// UTILS
// ============================================================
function esc(s) {
    if (!s) return '';
    return String(s)
        .replace(/&/g,'&amp;')
        .replace(/</g,'&lt;')
        .replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;');
}
