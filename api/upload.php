<?php
/**
 * api/upload.php
 * Handles profile picture upload
 */
session_start();
header('Content-Type: application/json');

require_once __DIR__ . '/../config/db.php';

$userId = requireAuth();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed');
}

if (!isset($_FILES['avatar'])) {
    jsonResponse(false, 'No file uploaded.');
}

$file      = $_FILES['avatar'];
$maxSize   = 3 * 1024 * 1024; // 3MB
$allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    jsonResponse(false, 'Upload error: ' . $file['error']);
}
if ($file['size'] > $maxSize) {
    jsonResponse(false, 'File too large. Max 3MB.');
}

// Verify MIME type
$finfo    = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if (!in_array($mimeType, $allowedTypes)) {
    jsonResponse(false, 'Invalid file type. Use JPG, PNG, GIF or WebP.');
}

// Create upload directory
$uploadDir = __DIR__ . '/../uploads/avatars/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Unique filename
$ext      = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = 'avatar_' . $userId . '_' . time() . '.' . strtolower($ext);
$dest     = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    jsonResponse(false, 'Failed to save file.');
}

// Store path in DB
$db   = getDB();
$path = 'uploads/avatars/' . $filename;
$stmt = $db->prepare('UPDATE users SET avatar = ? WHERE id = ?');
$stmt->execute([$path, $userId]);

jsonResponse(true, 'Avatar uploaded.', ['path' => $path]);
