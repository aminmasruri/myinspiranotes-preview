<?php
/**
 * Protected Entry Point (`index.php`)
 * Rename your static `index.html` to `app-shell.html` and place this file as `index.php`.
 */
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Strict',
    'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
]);
session_start();

if (empty($_SESSION['myin_teacher_email'])) {
    header('Location: login.php');
    exit;
}

header('Cache-Control: private, no-store, no-cache, must-revalidate');
header('X-Frame-Options: DENY');

$shell = file_get_contents(__DIR__ . '/app-shell.html');
$inject = sprintf(
    "<script>window.MYIN_GATEWAY_URL='api/lesson.php';window.MYIN_AUTH_USER=%s;</script>\n</head>",
    json_encode($_SESSION['myin_teacher_email'])
);
echo str_replace('</head>', $inject, $shell);
