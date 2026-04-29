/**
 * export.js
 * PDF export via html2canvas + jsPDF
 * DOCX export via docx.js
 */

// ============================================================
// PDF EXPORT
// ============================================================
async function exportPDF() {
    showToast('Generating PDF...', '');

    const preview = document.getElementById('resume-preview');

    // Temporarily set zoom to 1 for clean render
    const wrapper = document.getElementById('preview-wrapper');
    const origTransform = wrapper.style.transform;
    wrapper.style.transform = 'scale(1)';

    // Small delay for render
    await new Promise(r => setTimeout(r, 200));

    try {
        const canvas = await html2canvas(preview, {
            scale: 2,           // 2x for crisp output
            useCORS: true,
            allowTaint: false,
            backgroundColor: '#ffffff',
            logging: false,
            width:  preview.scrollWidth,
            height: preview.scrollHeight
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const { jsPDF }  = window.jspdf;

        // A4 dimensions in mm
        const pageW = 210;
        const pageH = 297;
        const imgW  = pageW;
        const imgH  = (canvas.height * pageW) / canvas.width;

        const pdf = new jsPDF({
            orientation: imgH > pageH ? 'portrait' : 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        let y = 0;
        let remaining = imgH;

        while (remaining > 0) {
            pdf.addImage(imgData, 'JPEG', 0, -y, imgW, imgH, '', 'FAST');
            remaining -= pageH;
            if (remaining > 0) {
                pdf.addPage();
                y += pageH;
            }
        }

        const name = (state.data.name || 'resume').replace(/\s+/g, '_');
        pdf.save(`${name}_resume.pdf`);
        showToast('PDF downloaded!', 'success');

    } catch(e) {
        console.error(e);
        showToast('PDF export failed: ' + e.message, 'error');
    } finally {
        wrapper.style.transform = origTransform;
    }
}

// ============================================================
// DOCX EXPORT
// ============================================================
async function exportDocx() {
    showToast('Generating Word document...', '');

    try {
        const { Document, Packer, Paragraph, TextRun, HeadingLevel,
                AlignmentType, BorderStyle, Table, TableRow, TableCell,
                WidthType, ShadingType, UnderlineType } = docx;

        const d = state.data;
        const color = (state.themeColor || '#2563eb').replace('#','');

        const children = [];

        // ---- NAME ----
        children.push(new Paragraph({
            children: [new TextRun({ text: d.name || 'Your Name', bold: true, size: 40, color: '111111' })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 }
        }));

        // ---- TITLE ----
        if (d.title) {
            children.push(new Paragraph({
                children: [new TextRun({ text: d.title, size: 24, color: color, italics: true })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 80 }
            }));
        }

        // ---- CONTACT ----
        const contactParts = [d.email, d.phone, d.location, d.linkedin, d.website].filter(Boolean);
        if (contactParts.length) {
            children.push(new Paragraph({
                children: [new TextRun({ text: contactParts.join('  |  '), size: 18, color: '555555' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 160 },
                border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: color } }
            }));
        }

        // ---- SUMMARY ----
        if (d.summary) {
            children.push(sectionHeadingDocx('Professional Summary', color, Document, Paragraph, TextRun));
            children.push(new Paragraph({
                children: [new TextRun({ text: d.summary, size: 20 })],
                spacing: { after: 120 }
            }));
        }

        // ---- EXPERIENCE ----
        const exp = (d.experience || []).filter(e => e.role || e.company);
        if (exp.length) {
            children.push(sectionHeadingDocx('Work Experience', color, Document, Paragraph, TextRun));
            exp.forEach(e => {
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: e.role || '', bold: true, size: 22 }),
                        new TextRun({ text: '  —  ' + (e.company || ''), size: 20, color: color }),
                        new TextRun({ text: '  ' + (e.startDate||'') + (e.endDate?' – '+e.endDate:''), size: 18, color: '777777' })
                    ],
                    spacing: { before: 80, after: 30 }
                }));
                if (e.description) {
                    e.description.split('\n').filter(l=>l.trim()).forEach(line => {
                        children.push(new Paragraph({
                            children: [new TextRun({ text: '• ' + line.replace(/^•\s*/,''), size: 19, color: '333333' })],
                            spacing: { after: 20 }
                        }));
                    });
                }
            });
            children.push(spacer(Paragraph));
        }

        // ---- EDUCATION ----
        const edu = (d.education || []).filter(e => e.school);
        if (edu.length) {
            children.push(sectionHeadingDocx('Education', color, Document, Paragraph, TextRun));
            edu.forEach(e => {
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: (e.degree||'') + (e.field?' in '+e.field:''), bold: true, size: 22 }),
                        new TextRun({ text: '  –  ' + (e.school||''), size: 20, color: color })
                    ],
                    spacing: { before: 80, after: 20 }
                }));
                if (e.gpa || e.honors) {
                    children.push(new Paragraph({
                        children: [new TextRun({ text: [e.gpa?'GPA: '+e.gpa:'', e.honors].filter(Boolean).join('  '), size: 19, color: '555555', italics: true })],
                        spacing: { after: 40 }
                    }));
                }
            });
            children.push(spacer(Paragraph));
        }

        // ---- SKILLS ----
        const skills = (d.skills || []).filter(s => s.name);
        if (skills.length) {
            children.push(sectionHeadingDocx('Skills', color, Document, Paragraph, TextRun));
            const groups = {};
            skills.forEach(s => { const c = s.category||'Skills'; if(!groups[c]) groups[c]=[]; groups[c].push(s.name); });
            Object.entries(groups).forEach(([cat, names]) => {
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: cat + ': ', bold: true, size: 20 }),
                        new TextRun({ text: names.join(' • '), size: 20, color: '333333' })
                    ],
                    spacing: { after: 40 }
                }));
            });
            children.push(spacer(Paragraph));
        }

        // ---- PROJECTS ----
        const projs = (d.projects || []).filter(p => p.name);
        if (projs.length) {
            children.push(sectionHeadingDocx('Projects', color, Document, Paragraph, TextRun));
            projs.forEach(p => {
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: p.name, bold: true, size: 22 }),
                        p.tech ? new TextRun({ text: '  (' + p.tech + ')', size: 19, italics: true, color: '666666' }) : new TextRun({ text: '' })
                    ],
                    spacing: { before: 80, after: 20 }
                }));
                if (p.description) {
                    children.push(new Paragraph({
                        children: [new TextRun({ text: p.description, size: 19, color: '333333' })],
                        spacing: { after: 20 }
                    }));
                }
                if (p.url) {
                    children.push(new Paragraph({
                        children: [new TextRun({ text: p.url, size: 18, color: color })],
                        spacing: { after: 40 }
                    }));
                }
            });
        }

        // ---- BUILD DOC ----
        const doc = new Document({
            sections: [{ properties: {
                page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } }
            }, children }]
        });

        const blob = await Packer.toBlob(doc);
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        const name = (d.name || 'resume').replace(/\s+/g,'_');
        a.href = url;
        a.download = `${name}_resume.docx`;
        a.click();
        URL.revokeObjectURL(url);

        showToast('Word document downloaded!', 'success');

    } catch(e) {
        console.error(e);
        showToast('DOCX export failed: ' + e.message, 'error');
    }
}

// Helpers for DOCX
function sectionHeadingDocx(text, color, Document, Paragraph, TextRun) {
    return new Paragraph({
        children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 22, color: color })],
        border: { bottom: { style: 'single', size: 6, color: color } },
        spacing: { before: 160, after: 80 }
    });
}

function spacer(Paragraph) {
    return new Paragraph({ children: [], spacing: { after: 80 } });
}
