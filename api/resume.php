<?php
/**
 * api/resume.php
 * Handles: list, get, save, delete resumes
 */
session_start();
header('Content-Type: application/json');

require_once __DIR__ . '/../config/db.php';

$userId = requireAuth();
$method = $_SERVER['REQUEST_METHOD'];
$input  = [];

if ($method === 'POST' || $method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
}

$action = $_GET['action'] ?? $input['action'] ?? '';

switch ($action) {

    // ---- LIST all resumes for user ----
    case 'list':
        $db   = getDB();
        $stmt = $db->prepare(
            'SELECT id, title, template_type, theme_color, font_family, created_at, updated_at
             FROM resumes WHERE user_id = ? ORDER BY updated_at DESC'
        );
        $stmt->execute([$userId]);
        $rows = $stmt->fetchAll();
        jsonResponse(true, '', ['resumes' => $rows]);
        break;

    // ---- GET single resume ----
    case 'get':
        $id   = (int)($_GET['id'] ?? $input['id'] ?? 0);
        if (!$id) jsonResponse(false, 'Resume ID required.');

        $db   = getDB();
        $stmt = $db->prepare('SELECT * FROM resumes WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
        $row  = $stmt->fetch();

        if (!$row) jsonResponse(false, 'Resume not found.');
        $row['resume_data']   = json_decode($row['resume_data'],   true);
        $row['section_order'] = json_decode($row['section_order'] ?? '[]', true);
        jsonResponse(true, '', ['resume' => $row]);
        break;

    // ---- SAVE (create or update) ----
    case 'save':
        $id           = (int)($input['id'] ?? 0);
        $title        = trim($input['title']        ?? 'My Resume');
        $resumeData   = $input['resume_data']        ?? [];
        $templateType = $input['template_type']      ?? 'modern';
        $themeColor   = $input['theme_color']        ?? '#2563eb';
        $fontFamily   = $input['font_family']        ?? 'Inter';
        $sectionOrder = $input['section_order']      ?? [];

        // Validate template
        $validTemplates = ['modern', 'classic', 'minimal'];
        if (!in_array($templateType, $validTemplates)) $templateType = 'modern';

        $dataJson  = json_encode($resumeData,   JSON_UNESCAPED_UNICODE);
        $orderJson = json_encode($sectionOrder, JSON_UNESCAPED_UNICODE);

        $db = getDB();

        if ($id) {
            // Update existing - verify ownership
            $check = $db->prepare('SELECT id FROM resumes WHERE id = ? AND user_id = ?');
            $check->execute([$id, $userId]);
            if (!$check->fetch()) jsonResponse(false, 'Resume not found or access denied.');

            $stmt = $db->prepare(
                'UPDATE resumes SET title=?, resume_data=?, template_type=?, theme_color=?,
                 font_family=?, section_order=?, updated_at=NOW()
                 WHERE id = ? AND user_id = ?'
            );
            $stmt->execute([$title, $dataJson, $templateType, $themeColor, $fontFamily, $orderJson, $id, $userId]);
            jsonResponse(true, 'Resume updated.', ['id' => $id]);
        } else {
            // Create new
            $stmt = $db->prepare(
                'INSERT INTO resumes (user_id, title, resume_data, template_type, theme_color, font_family, section_order)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([$userId, $title, $dataJson, $templateType, $themeColor, $fontFamily, $orderJson]);
            $newId = (int)$db->lastInsertId();
            jsonResponse(true, 'Resume created.', ['id' => $newId]);
        }
        break;

    // ---- DELETE ----
    case 'delete':
        $id = (int)($input['id'] ?? $_GET['id'] ?? 0);
        if (!$id) jsonResponse(false, 'Resume ID required.');

        $db   = getDB();
        $stmt = $db->prepare('DELETE FROM resumes WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);

        if ($stmt->rowCount() === 0) jsonResponse(false, 'Resume not found.');
        jsonResponse(true, 'Resume deleted.');
        break;

    default:
        jsonResponse(false, 'Unknown action.');
}
