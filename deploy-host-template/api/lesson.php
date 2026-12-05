<?php
/**
 * Authenticated Lesson Package Streamer (`api/lesson.php`)
 * Serves files inside `lessons/` ONLY to authenticated teachers with strict path validation.
 */
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Strict',
    'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
]);
session_start();

if (empty($_SESSION['myin_teacher_email'])) {
    http_response_code(401);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
    exit;
}

$reqPath = str_replace('\\', '/', trim($_GET['path'] ?? ''));
$lessonsRoot = realpath(__DIR__ . '/../lessons');
$targetFile = $lessonsRoot ? realpath(__DIR__ . '/../' . ltrim($reqPath, '/')) : false;

if (!$lessonsRoot || !$targetFile || strpos($targetFile, $lessonsRoot . DIRECTORY_SEPARATOR) !== 0 || !is_file($targetFile)) {
    http_response_code(404);
    exit('Not found');
}

$ext = strtolower(pathinfo($targetFile, PATHINFO_EXTENSION));
$mimeMap = [
    'json' => 'application/json; charset=utf-8',
    'html' => 'text/html; charset=utf-8',
    'js'   => 'application/javascript; charset=utf-8',
    'css'  => 'text/css; charset=utf-8',
    'svg'  => 'image/svg+xml',
    'png'  => 'image/png',
    'jpg'  => 'image/jpeg',
    'jpeg' => 'image/jpeg',
    'webp' => 'image/webp',
    'gif'  => 'image/gif',
    'woff' => 'font/woff',
    'woff2'=> 'font/woff2',
];

header('Content-Type: ' . ($mimeMap[$ext] ?? 'application/octet-stream'));
header('Cache-Control: private, no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');
readfile($targetFile);
