<?php
/**
 * api/auth.php
 * Handles: signup, login, logout, check-session
 */
session_start();
header('Content-Type: application/json');

require_once __DIR__ . '/../config/db.php';

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed');
}

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    jsonResponse(false, 'Invalid JSON');
}

$action = trim($input['action'] ?? '');

switch ($action) {

    // ---- SIGNUP ----
    case 'signup':
        $name     = trim($input['name']     ?? '');
        $email    = strtolower(trim($input['email']    ?? ''));
        $password = $input['password'] ?? '';

        if (!$name || !$email || !$password) {
            jsonResponse(false, 'All fields are required.');
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(false, 'Invalid email address.');
        }
        if (strlen($password) < 6) {
            jsonResponse(false, 'Password must be at least 6 characters.');
        }

        $db = getDB();

        // Check duplicate
        $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            jsonResponse(false, 'An account with this email already exists.');
        }

        $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 11]);
        $stmt = $db->prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
        $stmt->execute([$name, $email, $hash]);
        $userId = (int)$db->lastInsertId();

        $_SESSION['user_id']   = $userId;
        $_SESSION['user_name'] = $name;
        $_SESSION['user_email']= $email;

        jsonResponse(true, 'Account created successfully.', ['user_id' => $userId, 'name' => $name]);
        break;

    // ---- LOGIN ----
    case 'login':
        $email    = strtolower(trim($input['email']    ?? ''));
        $password = $input['password'] ?? '';

        if (!$email || !$password) {
            jsonResponse(false, 'Email and password are required.');
        }

        $db = getDB();
        $stmt = $db->prepare('SELECT id, name, email, password FROM users WHERE email = ?');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            jsonResponse(false, 'Invalid email or password.');
        }

        $_SESSION['user_id']    = (int)$user['id'];
        $_SESSION['user_name']  = $user['name'];
        $_SESSION['user_email'] = $user['email'];

        jsonResponse(true, 'Logged in.', ['user_id' => $user['id'], 'name' => $user['name']]);
        break;

    // ---- LOGOUT ----
    case 'logout':
        session_destroy();
        jsonResponse(true, 'Logged out.');
        break;

    default:
        jsonResponse(false, 'Unknown action.');
}
