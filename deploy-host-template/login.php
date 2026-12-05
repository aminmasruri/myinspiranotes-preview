<?php
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Strict',
    'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
]);
session_start();

$configFile = __DIR__ . '/auth-config.php';
$config = file_exists($configFile) ? require $configFile : ['teachers' => []];
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim($_POST['email'] ?? ''));
    $pass = $_POST['password'] ?? '';
    $teachers = $config['teachers'] ?? [];

    if ($email !== '' && isset($teachers[$email]) && password_verify($pass, $teachers[$email])) {
        session_regenerate_id(true);
        $_SESSION['myin_teacher_email'] = $email;
        header('Location: index.php');
        exit;
    }
    $error = 'Invalid teacher email or password.';
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Teacher Sign In — MyInspiraNotes</title>
  <style>
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; font-family:'Open Sans',system-ui,sans-serif; background:#f4f8fb; color:#142a38; }
    .card { width:380px; max-width:92vw; background:#fff; border:1.5px solid #d8e5ee; border-radius:16px; padding:28px; box-shadow:0 16px 40px rgba(12,53,77,0.12); }
    h1 { font-size:19px; margin:0 0 6px; color:#0c354d; }
    p { font-size:13px; color:#4a6375; margin:0 0 18px; }
    label { display:block; font-size:12px; font-weight:700; margin-bottom:12px; color:#0c354d; }
    input { width:100%; box-sizing:border-box; margin-top:5px; padding:9px 11px; border:1.5px solid #cbd5e1; border-radius:8px; font-size:14px; }
    button { width:100%; padding:10px; border:0; border-radius:9px; background:#20719c; color:#fff; font-weight:700; font-size:14px; cursor:pointer; }
    button:hover { background:#195c80; }
    .err { background:#fce8f2; border:1px solid #e38ab3; color:#8f184e; padding:8px 10px; border-radius:8px; font-size:12.5px; font-weight:700; margin-bottom:12px; }
  </style>
</head>
<body>
  <form class="card" method="post" autocomplete="on">
    <img src="logo_full_blue.png" alt="MyInspiraNotes" style="height:30px; margin-bottom:14px;" />
    <h1>Teacher Classroom Access</h1>
    <p>Sign in with your approved teacher account to launch interactive presentations.</p>
    <?php if ($error): ?><div class="err"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></div><?php endif; ?>
    <label>Teacher Email<input type="email" name="email" required autofocus /></label>
    <label>Password<input type="password" name="password" required /></label>
    <button type="submit">Sign In &rarr;</button>
  </form>
</body>
</html>
