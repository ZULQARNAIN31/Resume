<?php
session_start();
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php');
    exit;
}
$userName = htmlspecialchars($_SESSION['user_name'] ?? 'User');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard — ResumeForge</title>
    <link rel="stylesheet" href="css/dashboard.css">
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>
    <header class="top-bar">
        <div class="bar-brand">
            <span class="logo-icon">◈</span>
            <span>ResumeForge</span>
        </div>
        <nav class="bar-nav">
            <span class="user-greeting">Hello, <?= $userName ?></span>
            <button class="logout-btn" onclick="handleLogout()">Sign Out</button>
        </nav>
    </header>

    <main class="dashboard-main">
        <div class="dash-header">
            <div>
                <h1>My Resumes</h1>
                <p>Create, edit and export professional resumes</p>
            </div>
            <button class="new-resume-btn" onclick="createNewResume()">
                <span class="plus-icon">+</span> New Resume
            </button>
        </div>

        <div id="resume-grid" class="resume-grid">
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Loading your resumes...</p>
            </div>
        </div>
    </main>

    <!-- Delete confirm modal -->
    <div id="delete-modal" class="modal-overlay" style="display:none">
        <div class="modal-box">
            <h3>Delete Resume?</h3>
            <p>This action cannot be undone.</p>
            <div class="modal-actions">
                <button onclick="closeDeleteModal()">Cancel</button>
                <button class="danger-btn" onclick="confirmDelete()">Delete</button>
            </div>
        </div>
    </div>

    <script>
        let deleteTargetId = null;

        async function loadResumes() {
            const grid = document.getElementById('resume-grid');
            try {
                const res = await fetch('api/resume.php?action=list');
                const data = await res.json();
                if (!data.success) throw new Error(data.message);

                if (data.resumes.length === 0) {
                    grid.innerHTML = `
                        <div class="empty-state">
                            <div class="empty-icon">◈</div>
                            <h3>No resumes yet</h3>
                            <p>Create your first resume to get started</p>
                            <button class="new-resume-btn" onclick="createNewResume()">+ New Resume</button>
                        </div>`;
                    return;
                }

                grid.innerHTML = data.resumes.map(r => `
                    <div class="resume-card">
                        <div class="card-template-badge ${r.template_type}">${r.template_type}</div>
                        <div class="card-body">
                            <h3>${escHtml(r.title)}</h3>
                            <div class="card-meta">
                                <span class="template-dot" style="background:${r.theme_color || '#2563eb'}"></span>
                                <span>Last edited ${formatDate(r.updated_at)}</span>
                            </div>
                        </div>
                        <div class="card-actions">
                            <button class="edit-btn" onclick="openResume(${r.id})">Edit</button>
                            <button class="del-btn" onclick="openDeleteModal(${r.id})">Delete</button>
                        </div>
                    </div>
                `).join('');
            } catch(e) {
                grid.innerHTML = `<div class="error-state">Failed to load resumes: ${e.message}</div>`;
            }
        }

        function createNewResume() {
            window.location.href = 'builder.php';
        }

        function openResume(id) {
            window.location.href = `builder.php?id=${id}`;
        }

        function openDeleteModal(id) {
            deleteTargetId = id;
            document.getElementById('delete-modal').style.display = 'flex';
        }

        function closeDeleteModal() {
            deleteTargetId = null;
            document.getElementById('delete-modal').style.display = 'none';
        }

        async function confirmDelete() {
            if (!deleteTargetId) return;
            const res = await fetch('api/resume.php?action=delete', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({action: 'delete', id: deleteTargetId})
            });
            const data = await res.json();
            closeDeleteModal();
            if (data.success) loadResumes();
        }

        async function handleLogout() {
            await fetch('api/auth.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({action: 'logout'})
            });
            window.location.href = 'index.php';
        }

        function escHtml(s) {
            return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        }

        function formatDate(dt) {
            const d = new Date(dt);
            return d.toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'});
        }

        loadResumes();
    </script>
</body>
</html>
