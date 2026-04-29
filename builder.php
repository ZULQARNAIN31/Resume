<?php
session_start();
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php');
    exit;
}
$resumeId = (int)($_GET['id'] ?? 0);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Resume Builder — ResumeForge</title>
    <link rel="stylesheet" href="css/builder.css">
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@300;400;500;600&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Source+Sans+3:wght@300;400;600&display=swap" rel="stylesheet">
    <!-- jsPDF for PDF export -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <!-- docx for Word export -->
    <script src="https://unpkg.com/docx@7.8.0/build/index.js"></script>
</head>
<body>

<!-- ===== TOP BAR ===== -->
<header class="builder-topbar">
    <div class="topbar-left">
        <a href="dashboard.php" class="back-btn">← Back</a>
        <span class="divider">|</span>
        <input type="text" id="resume-title" class="title-input" value="My Resume" maxlength="100" placeholder="Resume title...">
    </div>
    <div class="topbar-center">
        <div class="template-switcher">
            <button class="tpl-btn active" data-tpl="modern" onclick="switchTemplate('modern')">Modern</button>
            <button class="tpl-btn" data-tpl="classic" onclick="switchTemplate('classic')">Classic</button>
            <button class="tpl-btn" data-tpl="minimal" onclick="switchTemplate('minimal')">Minimal</button>
        </div>
    </div>
    <div class="topbar-right">
        <div class="customizer-group">
            <label>Color</label>
            <input type="color" id="theme-color" value="#2563eb" onchange="updateThemeColor(this.value)" title="Theme Color">
        </div>
        <div class="customizer-group">
            <label>Font</label>
            <select id="font-select" onchange="updateFont(this.value)">
                <option value="DM Sans">DM Sans</option>
                <option value="Libre Baskerville">Baskerville</option>
                <option value="Source Sans 3">Source Sans</option>
                <option value="Georgia">Georgia</option>
            </select>
        </div>
        <button class="save-btn" onclick="saveResume()">
            <span id="save-label">Save</span>
        </button>
        <div class="export-dropdown">
            <button class="export-btn">Export ▾</button>
            <div class="dropdown-menu">
                <button onclick="exportPDF()">📄 Download PDF</button>
                <button onclick="exportDocx()">📝 Download Word (.docx)</button>
            </div>
        </div>
    </div>
</header>

<!-- ===== MAIN SPLIT LAYOUT ===== -->
<div class="builder-layout">

    <!-- LEFT: FORM PANEL -->
    <aside class="form-panel" id="form-panel">
        <div class="panel-scroll">

            <!-- Section: Profile -->
            <div class="form-section" data-section="profile">
                <div class="section-header">
                    <h3>👤 Profile</h3>
                </div>
                <div class="section-body">
                    <div class="avatar-upload-area">
                        <img id="avatar-preview" src="https://ui-avatars.com/api/?name=Your+Name&background=e0ddd8&color=7a7570&size=80" alt="Avatar">
                        <div class="avatar-controls">
                            <label class="upload-label" for="avatar-input">Upload Photo</label>
                            <input type="file" id="avatar-input" accept="image/*" style="display:none" onchange="uploadAvatar(this)">
                            <small>JPG, PNG — Max 3MB</small>
                        </div>
                    </div>
                    <div class="form-row two-col">
                        <div class="field-group">
                            <label>Full Name *</label>
                            <input type="text" id="f-name" placeholder="John Doe" oninput="updatePreview()">
                        </div>
                        <div class="field-group">
                            <label>Job Title</label>
                            <input type="text" id="f-title" placeholder="Software Engineer" oninput="updatePreview()">
                        </div>
                    </div>
                    <div class="field-group">
                        <label>Professional Summary</label>
                        <textarea id="f-summary" rows="4" placeholder="Brief professional summary..." oninput="updatePreview()"></textarea>
                    </div>
                    <div class="form-row two-col">
                        <div class="field-group">
                            <label>Email</label>
                            <input type="email" id="f-email" placeholder="john@example.com" oninput="updatePreview()">
                        </div>
                        <div class="field-group">
                            <label>Phone</label>
                            <input type="tel" id="f-phone" placeholder="+1 (555) 000-0000" oninput="updatePreview()">
                        </div>
                    </div>
                    <div class="form-row two-col">
                        <div class="field-group">
                            <label>Location</label>
                            <input type="text" id="f-location" placeholder="New York, NY" oninput="updatePreview()">
                        </div>
                        <div class="field-group">
                            <label>LinkedIn</label>
                            <input type="url" id="f-linkedin" placeholder="linkedin.com/in/johndoe" oninput="updatePreview()">
                        </div>
                    </div>
                    <div class="field-group">
                        <label>Website / Portfolio</label>
                        <input type="url" id="f-website" placeholder="https://yourportfolio.com" oninput="updatePreview()">
                    </div>
                </div>
            </div>

            <!-- Draggable Sections Container -->
            <div id="draggable-sections">

                <!-- Experience -->
                <div class="form-section draggable-section" data-section="experience">
                    <div class="section-header draggable-handle">
                        <span class="drag-icon">⠿</span>
                        <h3>💼 Experience</h3>
                        <button class="add-item-btn" onclick="addItem('experience')">+ Add</button>
                    </div>
                    <div class="section-body">
                        <div id="experience-items" class="items-container"></div>
                    </div>
                </div>

                <!-- Education -->
                <div class="form-section draggable-section" data-section="education">
                    <div class="section-header draggable-handle">
                        <span class="drag-icon">⠿</span>
                        <h3>🎓 Education</h3>
                        <button class="add-item-btn" onclick="addItem('education')">+ Add</button>
                    </div>
                    <div class="section-body">
                        <div id="education-items" class="items-container"></div>
                    </div>
                </div>

                <!-- Skills -->
                <div class="form-section draggable-section" data-section="skills">
                    <div class="section-header draggable-handle">
                        <span class="drag-icon">⠿</span>
                        <h3>⚡ Skills</h3>
                        <button class="add-item-btn" onclick="addItem('skills')">+ Add</button>
                    </div>
                    <div class="section-body">
                        <div id="skills-items" class="items-container"></div>
                    </div>
                </div>

                <!-- Projects -->
                <div class="form-section draggable-section" data-section="projects">
                    <div class="section-header draggable-handle">
                        <span class="drag-icon">⠿</span>
                        <h3>🚀 Projects</h3>
                        <button class="add-item-btn" onclick="addItem('projects')">+ Add</button>
                    </div>
                    <div class="section-body">
                        <div id="projects-items" class="items-container"></div>
                    </div>
                </div>

            </div><!-- /draggable-sections -->

        </div><!-- /panel-scroll -->
    </aside>

    <!-- RIGHT: PREVIEW PANEL -->
    <section class="preview-panel">
        <div class="preview-toolbar">
            <span class="preview-label">Live Preview</span>
            <div class="zoom-controls">
                <button onclick="changeZoom(-0.1)">−</button>
                <span id="zoom-label">100%</span>
                <button onclick="changeZoom(0.1)">+</button>
            </div>
        </div>
        <div class="preview-scroll">
            <div class="preview-wrapper" id="preview-wrapper">
                <div id="resume-preview" class="resume-paper template-modern">
                    <!-- Rendered by JS -->
                </div>
            </div>
        </div>
    </section>

</div>

<!-- Toast notification -->
<div id="toast" class="toast" style="display:none"></div>

<script>
const RESUME_ID = <?= $resumeId ?>;
</script>
<script src="js/builder.js"></script>
<script src="js/templates.js"></script>
<script src="js/drag.js"></script>
<script src="js/export.js"></script>
</body>
</html>
