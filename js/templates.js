/**
 * templates.js
 * Three ATS-friendly resume templates:
 *   - modern:  two-column sidebar layout, colored header
 *   - classic: traditional single-column with ruled sections
 *   - minimal: clean typographic, full-width, very white space
 */

/**
 * Main dispatcher
 */
function renderTemplate(name, data, color, font) {
    switch (name) {
        case 'classic': return templateClassic(data, color, font);
        case 'minimal': return templateMinimal(data, color, font);
        default:        return templateModern(data, color, font);
    }
}

// ============================================================
// HELPERS
// ============================================================

function avatarTag(url, name, size = 72) {
    const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=e0ddd8&color=555&size=${size * 2}`;
    const src = url || fallback;
    return `<img src="${esc(src)}" alt="" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:block;">`;
}

function renderContactLine(data, style = 'dark') {
    const items = [];
    if (data.email)    items.push(`<span>✉ ${esc(data.email)}</span>`);
    if (data.phone)    items.push(`<span>📞 ${esc(data.phone)}</span>`);
    if (data.location) items.push(`<span>📍 ${esc(data.location)}</span>`);
    if (data.linkedin) items.push(`<span>🔗 ${esc(data.linkedin)}</span>`);
    if (data.website)  items.push(`<span>🌐 ${esc(data.website)}</span>`);
    return `<div style="display:flex;flex-wrap:wrap;gap:6px 14px;font-size:9.5pt;opacity:0.85;">${items.join('')}</div>`;
}

function renderBullets(text) {
    if (!text) return '';
    return text.split('\n')
        .map(line => line.trim())
        .filter(Boolean)
        .map(line => `<div style="margin-bottom:3px;padding-left:12px;text-indent:-12px;">• ${esc(line.replace(/^•\s*/,''))}</div>`)
        .join('');
}

function skillBar(level, color) {
    return `<div style="background:#e8e8e8;border-radius:4px;height:5px;margin-top:3px;">
        <div style="background:${color};width:${level}%;height:5px;border-radius:4px;"></div>
    </div>`;
}

function sectionTitle(label, color, style = 'line') {
    if (style === 'bg') {
        return `<div style="background:${color};color:#fff;padding:4px 10px;border-radius:3px;font-size:9pt;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:8px;">${label}</div>`;
    }
    if (style === 'underline') {
        return `<div style="border-bottom:2px solid ${color};padding-bottom:4px;margin-bottom:10px;font-size:10pt;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#222;">${label}</div>`;
    }
    // default: left border
    return `<div style="border-left:3px solid ${color};padding-left:8px;margin-bottom:10px;font-size:9.5pt;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#111;">${label}</div>`;
}

function getSectionData(key, data) {
    return (data[key] || []).filter(Boolean);
}

function esc(s) {
    if (!s) return '';
    return String(s)
        .replace(/&/g,'&amp;').replace(/</g,'&lt;')
        .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ============================================================
// TEMPLATE 1: MODERN (two-column)
// ============================================================
function templateModern(data, color, font) {
    const sidebarBg = shadeColor(color, -20);

    // Build sections in order
    const rightSections = [];

    if (state && state.sectionOrder) {
        state.sectionOrder.forEach(key => {
            if (key === 'experience') rightSections.push(renderModernExperience(data, color));
            if (key === 'education')  rightSections.push(renderModernEducation(data, color));
            if (key === 'projects')   rightSections.push(renderModernProjects(data, color));
            if (key === 'skills')     rightSections.push(''); // skills in sidebar
        });
    }

    return `<div style="display:flex;min-height:1123px;font-family:'${esc(font)}',system-ui,sans-serif;">

        <!-- SIDEBAR -->
        <div style="width:220px;background:${color};color:#fff;padding:24px 18px;flex-shrink:0;">

            <!-- Avatar -->
            ${data.avatar ? `<div style="text-align:center;margin-bottom:18px;">${avatarTag(data.avatar, data.name, 80)}</div>` : ''}

            <!-- Name block -->
            <div style="margin-bottom:20px;">
                <div style="font-size:15pt;font-weight:800;line-height:1.2;margin-bottom:4px;">${esc(data.name || 'Your Name')}</div>
                <div style="font-size:9.5pt;opacity:0.85;font-weight:500;">${esc(data.title || '')}</div>
            </div>

            <!-- Contact -->
            <div style="margin-bottom:20px;">
                ${renderSidebarContact(data)}
            </div>

            <!-- Skills in sidebar -->
            ${renderModernSkillsSidebar(data, color)}

        </div>

        <!-- MAIN CONTENT -->
        <div style="flex:1;padding:28px 24px 24px;background:#fff;">

            <!-- Summary -->
            ${data.summary ? `
            <div style="margin-bottom:20px;padding:12px;background:${hexToRgba(color, 0.06)};border-radius:6px;font-size:9.5pt;color:#333;line-height:1.7;">
                ${esc(data.summary)}
            </div>` : ''}

            <!-- Dynamic sections -->
            ${rightSections.join('')}
        </div>
    </div>`;
}

function renderSidebarContact(data) {
    const rows = [];
    if (data.email)    rows.push(`<div style="margin-bottom:6px;font-size:8.5pt;opacity:0.9;word-break:break-all;">✉ ${esc(data.email)}</div>`);
    if (data.phone)    rows.push(`<div style="margin-bottom:6px;font-size:8.5pt;opacity:0.9;">📞 ${esc(data.phone)}</div>`);
    if (data.location) rows.push(`<div style="margin-bottom:6px;font-size:8.5pt;opacity:0.9;">📍 ${esc(data.location)}</div>`);
    if (data.linkedin) rows.push(`<div style="margin-bottom:6px;font-size:8.5pt;opacity:0.9;word-break:break-all;">🔗 ${esc(data.linkedin)}</div>`);
    if (data.website)  rows.push(`<div style="margin-bottom:6px;font-size:8.5pt;opacity:0.9;word-break:break-all;">🌐 ${esc(data.website)}</div>`);
    return rows.join('') || '<div style="font-size:8pt;opacity:0.5;">No contact info</div>';
}

function renderModernSkillsSidebar(data, color) {
    const skills = getSectionData('skills', data);
    if (!skills.length) return '';

    // Group by category
    const groups = {};
    skills.forEach(s => {
        const cat = s.category || 'Skills';
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(s);
    });

    const html = Object.entries(groups).map(([cat, items]) => `
        <div style="margin-bottom:12px;">
            <div style="font-size:7.5pt;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;opacity:0.7;margin-bottom:5px;">${esc(cat)}</div>
            ${items.map(s => `
                <div style="margin-bottom:5px;">
                    <div style="font-size:8.5pt;font-weight:500;">${esc(s.name)}</div>
                    <div style="background:rgba(255,255,255,0.25);border-radius:3px;height:4px;margin-top:3px;">
                        <div style="background:#fff;width:${s.level||80}%;height:4px;border-radius:3px;"></div>
                    </div>
                </div>`).join('')}
        </div>`).join('');

    return `<div>
        <div style="font-size:9pt;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:5px;">Skills</div>
        ${html}
    </div>`;
}

function renderModernExperience(data, color) {
    const items = getSectionData('experience', data);
    if (!items.length) return '';
    return `<div style="margin-bottom:20px;">
        ${sectionTitle('Experience', color)}
        ${items.map(e => `
        <div style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:2px;">
                <div style="font-weight:700;font-size:10.5pt;color:#111;">${esc(e.role)}</div>
                <div style="font-size:8.5pt;color:#666;">${esc(e.startDate)}${e.startDate||e.endDate ? ' – ' : ''}${esc(e.endDate || 'Present')}</div>
            </div>
            <div style="font-size:9pt;color:${color};font-weight:600;margin-bottom:4px;">${esc(e.company)}</div>
            <div style="font-size:9pt;color:#444;line-height:1.6;">${renderBullets(e.description)}</div>
        </div>`).join('')}
    </div>`;
}

function renderModernEducation(data, color) {
    const items = getSectionData('education', data);
    if (!items.length) return '';
    return `<div style="margin-bottom:20px;">
        ${sectionTitle('Education', color)}
        ${items.map(e => `
        <div style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px;">
                <div style="font-weight:700;font-size:10.5pt;color:#111;">${esc(e.degree)} ${e.field ? 'in ' + esc(e.field) : ''}</div>
                <div style="font-size:8.5pt;color:#666;">${esc(e.startDate)}${e.startDate||e.endDate?' – ':''}${esc(e.endDate)}</div>
            </div>
            <div style="font-size:9pt;color:${color};font-weight:600;">${esc(e.school)}</div>
            ${e.gpa    ? `<div style="font-size:8.5pt;color:#555;">GPA: ${esc(e.gpa)}</div>` : ''}
            ${e.honors ? `<div style="font-size:8.5pt;color:#555;">${esc(e.honors)}</div>` : ''}
        </div>`).join('')}
    </div>`;
}

function renderModernProjects(data, color) {
    const items = getSectionData('projects', data);
    if (!items.length) return '';
    return `<div style="margin-bottom:20px;">
        ${sectionTitle('Projects', color)}
        ${items.map(p => `
        <div style="margin-bottom:12px;">
            <div style="font-weight:700;font-size:10pt;color:#111;">${esc(p.name)}${p.url ? ` <span style="font-size:8pt;color:${color};font-weight:400;">${esc(p.url)}</span>` : ''}</div>
            ${p.tech ? `<div style="font-size:8.5pt;color:#666;font-style:italic;margin-bottom:2px;">${esc(p.tech)}</div>` : ''}
            <div style="font-size:9pt;color:#444;line-height:1.6;">${esc(p.description)}</div>
        </div>`).join('')}
    </div>`;
}

// ============================================================
// TEMPLATE 2: CLASSIC (single column, traditional)
// ============================================================
function templateClassic(data, color, font) {
    const sectionOrder = (state && state.sectionOrder) ? state.sectionOrder : ['experience','education','skills','projects'];

    const sections = sectionOrder.map(key => {
        if (key === 'experience') return renderClassicExperience(data, color);
        if (key === 'education')  return renderClassicEducation(data, color);
        if (key === 'skills')     return renderClassicSkills(data, color);
        if (key === 'projects')   return renderClassicProjects(data, color);
        return '';
    }).join('');

    return `<div style="padding:36px 40px;font-family:'${esc(font)}',Georgia,serif;min-height:1123px;">

        <!-- HEADER -->
        <div style="text-align:center;border-bottom:2px solid ${color};padding-bottom:16px;margin-bottom:20px;">
            ${data.avatar ? `<div style="display:flex;justify-content:center;margin-bottom:12px;">${avatarTag(data.avatar, data.name, 70)}</div>` : ''}
            <div style="font-size:22pt;font-weight:800;color:#111;letter-spacing:-0.02em;margin-bottom:4px;">${esc(data.name || 'Your Name')}</div>
            ${data.title ? `<div style="font-size:11pt;color:${color};font-weight:600;margin-bottom:10px;">${esc(data.title)}</div>` : ''}
            ${renderContactLine(data)}
        </div>

        <!-- Summary -->
        ${data.summary ? `
        <div style="margin-bottom:20px;">
            ${sectionTitle('Professional Summary', color, 'underline')}
            <p style="font-size:9.5pt;color:#333;line-height:1.75;">${esc(data.summary)}</p>
        </div>` : ''}

        <!-- Dynamic Sections -->
        ${sections}
    </div>`;
}

function renderClassicExperience(data, color) {
    const items = getSectionData('experience', data);
    if (!items.length) return '';
    return `<div style="margin-bottom:18px;">
        ${sectionTitle('Work Experience', color, 'underline')}
        ${items.map(e => `
        <div style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:1px;">
                <span style="font-weight:700;font-size:10.5pt;color:#111;">${esc(e.role)}</span>
                <span style="font-size:8.5pt;color:#555;font-style:italic;">${esc(e.startDate)}${e.startDate||e.endDate?' – ':''}${esc(e.endDate||'Present')}</span>
            </div>
            <div style="font-size:9.5pt;font-style:italic;color:${color};margin-bottom:5px;">${esc(e.company)}</div>
            <div style="font-size:9pt;color:#333;line-height:1.65;">${renderBullets(e.description)}</div>
        </div>`).join('')}
    </div>`;
}

function renderClassicEducation(data, color) {
    const items = getSectionData('education', data);
    if (!items.length) return '';
    return `<div style="margin-bottom:18px;">
        ${sectionTitle('Education', color, 'underline')}
        ${items.map(e => `
        <div style="margin-bottom:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px;">
            <div>
                <div style="font-weight:700;font-size:10pt;color:#111;">${esc(e.degree)}${e.field?' in '+esc(e.field):''}</div>
                <div style="font-size:9pt;font-style:italic;color:${color};">${esc(e.school)}</div>
                ${e.honors ? `<div style="font-size:8.5pt;color:#555;">${esc(e.honors)}</div>` : ''}
            </div>
            <div style="text-align:right;">
                <div style="font-size:8.5pt;color:#555;">${esc(e.startDate)}${e.startDate||e.endDate?' – ':''}${esc(e.endDate)}</div>
                ${e.gpa ? `<div style="font-size:8.5pt;color:#555;">GPA: ${esc(e.gpa)}</div>` : ''}
            </div>
        </div>`).join('')}
    </div>`;
}

function renderClassicSkills(data, color) {
    const items = getSectionData('skills', data);
    if (!items.length) return '';

    const groups = {};
    items.forEach(s => {
        const cat = s.category || 'Technical';
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(s.name);
    });

    return `<div style="margin-bottom:18px;">
        ${sectionTitle('Skills', color, 'underline')}
        ${Object.entries(groups).map(([cat, names]) => `
        <div style="margin-bottom:5px;font-size:9pt;">
            <strong style="color:#111;">${esc(cat)}:</strong>
            <span style="color:#333;"> ${names.map(n => esc(n)).join(' • ')}</span>
        </div>`).join('')}
    </div>`;
}

function renderClassicProjects(data, color) {
    const items = getSectionData('projects', data);
    if (!items.length) return '';
    return `<div style="margin-bottom:18px;">
        ${sectionTitle('Projects', color, 'underline')}
        ${items.map(p => `
        <div style="margin-bottom:10px;">
            <div style="font-weight:700;font-size:10pt;color:#111;">${esc(p.name)}${p.tech?` <span style="font-weight:400;font-size:8.5pt;font-style:italic;color:#666;">(${esc(p.tech)})</span>`:''}</div>
            <div style="font-size:9pt;color:#333;line-height:1.6;">${esc(p.description)}</div>
            ${p.url?`<div style="font-size:8.5pt;color:${color};">${esc(p.url)}</div>`:''}
        </div>`).join('')}
    </div>`;
}

// ============================================================
// TEMPLATE 3: MINIMAL (clean, spacious, typographic)
// ============================================================
function templateMinimal(data, color, font) {
    const sectionOrder = (state && state.sectionOrder) ? state.sectionOrder : ['experience','education','skills','projects'];

    const sections = sectionOrder.map(key => {
        if (key === 'experience') return renderMinimalExperience(data, color);
        if (key === 'education')  return renderMinimalEducation(data, color);
        if (key === 'skills')     return renderMinimalSkills(data, color);
        if (key === 'projects')   return renderMinimalProjects(data, color);
        return '';
    }).join('');

    return `<div style="padding:40px 48px;font-family:'${esc(font)}',system-ui,sans-serif;min-height:1123px;color:#1a1a1a;">

        <!-- HEADER: name huge, contact small -->
        <div style="margin-bottom:28px;">
            ${data.avatar ? `<div style="float:right;margin-left:16px;">${avatarTag(data.avatar, data.name, 64)}</div>` : ''}
            <div style="font-size:26pt;font-weight:900;letter-spacing:-0.03em;line-height:1;color:#0d0d0d;margin-bottom:5px;">${esc(data.name || 'Your Name')}</div>
            ${data.title ? `<div style="font-size:11pt;font-weight:400;color:${color};margin-bottom:10px;letter-spacing:0.02em;">${esc(data.title)}</div>` : ''}
            ${renderContactLine(data, 'light')}
            <div style="clear:both;"></div>
        </div>

        ${data.summary ? `
        <div style="margin-bottom:24px;border-left:3px solid ${color};padding-left:14px;font-size:9.5pt;color:#444;line-height:1.8;">
            ${esc(data.summary)}
        </div>` : ''}

        ${sections}
    </div>`;
}

function renderMinimalExperience(data, color) {
    const items = getSectionData('experience', data);
    if (!items.length) return '';
    return `<div style="margin-bottom:22px;">
        <div style="font-size:7.5pt;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:${color};margin-bottom:10px;">${'—  EXPERIENCE  —'}</div>
        ${items.map(e => `
        <div style="margin-bottom:16px;padding-left:0;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;">
                <span style="font-weight:700;font-size:10.5pt;">${esc(e.role)}</span>
                <span style="font-size:8.5pt;color:#888;">${esc(e.startDate)}${e.startDate||e.endDate?' – ':''}${esc(e.endDate||'Present')}</span>
            </div>
            <div style="font-size:9pt;color:#666;margin-bottom:4px;">${esc(e.company)}${e.location?' · '+esc(e.location):''}</div>
            <div style="font-size:9pt;color:#333;line-height:1.7;">${renderBullets(e.description)}</div>
        </div>`).join('')}
    </div>`;
}

function renderMinimalEducation(data, color) {
    const items = getSectionData('education', data);
    if (!items.length) return '';
    return `<div style="margin-bottom:22px;">
        <div style="font-size:7.5pt;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:${color};margin-bottom:10px;">${'—  EDUCATION  —'}</div>
        ${items.map(e => `
        <div style="margin-bottom:10px;display:flex;justify-content:space-between;flex-wrap:wrap;">
            <div>
                <div style="font-weight:700;font-size:10pt;">${esc(e.degree)}${e.field?' in '+esc(e.field):''}</div>
                <div style="font-size:9pt;color:#666;">${esc(e.school)}${e.gpa?' · GPA '+esc(e.gpa):''}</div>
                ${e.honors?`<div style="font-size:8.5pt;color:#888;">${esc(e.honors)}</div>`:''}
            </div>
            <div style="font-size:8.5pt;color:#888;text-align:right;">${esc(e.startDate)}${e.startDate||e.endDate?' – ':''}${esc(e.endDate)}</div>
        </div>`).join('')}
    </div>`;
}

function renderMinimalSkills(data, color) {
    const items = getSectionData('skills', data);
    if (!items.length) return '';

    // Grouped skill chips
    const groups = {};
    items.forEach(s => {
        const cat = s.category || 'Skills';
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(s.name);
    });

    return `<div style="margin-bottom:22px;">
        <div style="font-size:7.5pt;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:${color};margin-bottom:10px;">${'—  SKILLS  —'}</div>
        ${Object.entries(groups).map(([cat, names]) => `
        <div style="margin-bottom:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:8pt;font-weight:700;color:#777;min-width:80px;">${esc(cat)}</span>
            ${names.map(n => `<span style="background:${hexToRgba(color,0.1)};color:${color};padding:2px 8px;border-radius:20px;font-size:8.5pt;font-weight:500;">${esc(n)}</span>`).join('')}
        </div>`).join('')}
    </div>`;
}

function renderMinimalProjects(data, color) {
    const items = getSectionData('projects', data);
    if (!items.length) return '';
    return `<div style="margin-bottom:22px;">
        <div style="font-size:7.5pt;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:${color};margin-bottom:10px;">${'—  PROJECTS  —'}</div>
        ${items.map(p => `
        <div style="margin-bottom:12px;">
            <div style="font-weight:700;font-size:10pt;">${esc(p.name)}${p.tech?`<span style="font-weight:400;font-size:8.5pt;color:#888;"> · ${esc(p.tech)}</span>`:''}</div>
            <div style="font-size:9pt;color:#444;line-height:1.65;">${esc(p.description)}</div>
            ${p.url?`<div style="font-size:8.5pt;color:${color};">${esc(p.url)}</div>`:''}
        </div>`).join('')}
    </div>`;
}

// ============================================================
// COLOR UTILITIES
// ============================================================

function shadeColor(hex, amount) {
    let usePound = false;
    if (hex[0] == "#") { hex = hex.slice(1); usePound = true; }
    const num = parseInt(hex, 16);
    let r = (num >> 16) + amount;
    let g = ((num >> 8) & 0x00FF) + amount;
    let b = (num & 0x0000FF) + amount;
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));
    return (usePound ? '#' : '') + ((r<<16)|(g<<8)|b).toString(16).padStart(6,'0');
}

function hexToRgba(hex, alpha) {
    let r = 0, g = 0, b = 0;
    hex = hex.replace('#','');
    if (hex.length === 3) hex = hex.split('').map(c=>c+c).join('');
    r = parseInt(hex.substr(0,2),16);
    g = parseInt(hex.substr(2,2),16);
    b = parseInt(hex.substr(4,2),16);
    return `rgba(${r},${g},${b},${alpha})`;
}
