<?php
// Private, read-only page for the client: contact messages and newsletter
// subscribers, with CSV download. Lives at /api/admin.php.
//
// It needs 'admin_user' and 'admin_password' (12+ characters) in config.php on
// the server; without them the page stays closed. It only ever runs SELECTs.

declare(strict_types=1);

const MAX_TRIES_PER_IP = 5;
const MAX_TRIES_TOTAL = 40;
const LOCK_SECONDS = 900;
const IDLE_SECONDS = 1800;
const ROWS_ON_SCREEN = 500;

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
if (!$https) {
    header('Location: https://' . ($_SERVER['HTTP_HOST'] ?? 'santaluzfilms.com') . '/api/admin.php', true, 301);
    exit;
}

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");

$configFile = __DIR__ . '/config.php';
$config = is_file($configFile) ? require $configFile : [];
$adminUser = (string)($config['admin_user'] ?? '');
$adminPassword = (string)($config['admin_password'] ?? '');
$configured = $adminUser !== '' && strlen($adminPassword) >= 12;

session_name('sl_admin');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/api/',
    'secure' => true,
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function e(?string $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

// Failed sign-ins are counted in a small file per key, so guessing the password is slow.
function triesFile(string $key): string
{
    return sys_get_temp_dir() . '/sl_admin_' . hash('sha256', __DIR__ . '|' . $key);
}

function recentTries(string $key): int
{
    $file = triesFile($key);
    if (!is_file($file) || time() - (int)filemtime($file) > LOCK_SECONDS) {
        return 0;
    }
    return (int)file_get_contents($file);
}

function addTry(string $key): void
{
    $count = recentTries($key) + 1;
    file_put_contents(triesFile($key), (string)$count, LOCK_EX);
}

$ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
// Changing the password in config.php signs everyone out.
$fingerprint = hash('sha256', $adminUser . "\0" . $adminPassword);
$error = '';

$signedIn = $configured
    && hash_equals($fingerprint, (string)($_SESSION['auth'] ?? ''))
    && time() - (int)($_SESSION['seen'] ?? 0) <= IDLE_SECONDS;

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $validToken = hash_equals($_SESSION['csrf'], (string)($_POST['csrf'] ?? ''));

    if (isset($_POST['logout']) && $validToken) {
        $_SESSION = [];
        session_destroy();
        header('Location: admin.php', true, 303);
        exit;
    }

    if (!$configured) {
        $error = 'This page is not set up yet.';
    } elseif (!$validToken) {
        $error = 'The page expired. Please try again.';
    } elseif (recentTries($ip) >= MAX_TRIES_PER_IP || recentTries('all') >= MAX_TRIES_TOTAL) {
        http_response_code(429);
        $error = 'Too many attempts. Please wait 15 minutes.';
    } else {
        $userOk = hash_equals($adminUser, trim((string)($_POST['user'] ?? '')));
        $passwordOk = hash_equals($adminPassword, (string)($_POST['password'] ?? ''));
        if ($userOk && $passwordOk) {
            session_regenerate_id(true);
            $_SESSION['auth'] = $fingerprint;
            $_SESSION['seen'] = time();
            @unlink(triesFile($ip));
            header('Location: admin.php', true, 303);
            exit;
        }
        addTry($ip);
        addTry('all');
        $error = 'Wrong user or password.';
    }
}

$lists = [
    'contact' => [
        'title' => 'Contact messages',
        'table' => 'contact_submissions',
        'columns' => [
            'created_at' => 'Date',
            'name' => 'Name',
            'email' => 'Email',
            'organization' => 'Organization',
            'message' => 'Message',
        ],
    ],
    'newsletter' => [
        'title' => 'Newsletter subscribers',
        'table' => 'newsletter_subscribers',
        'columns' => [
            'created_at' => 'Date',
            'email' => 'Email',
        ],
    ],
];

$view = ($_GET['view'] ?? '') === 'newsletter' ? 'newsletter' : 'contact';
$list = $lists[$view];
$rows = [];
$total = 0;

if ($signedIn) {
    $_SESSION['seen'] = time();
    try {
        $pdo = new PDO(
            "mysql:host={$config['db_host']};dbname={$config['db_name']};charset=utf8mb4",
            $config['db_user'],
            $config['db_pass'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        // Table and column names come from the fixed list above, never from the visitor.
        $columns = implode(', ', array_keys($list['columns']));
        $select = "SELECT {$columns} FROM {$list['table']} ORDER BY created_at DESC, id DESC";

        if (isset($_GET['download'])) {
            header('Content-Type: text/csv; charset=utf-8');
            header('Content-Disposition: attachment; filename="santa-luz-' . $view . '-' . date('Y-m-d') . '.csv"');
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // so Excel reads accents correctly
            fputcsv($out, array_values($list['columns']), ',', '"', '\\');
            foreach ($pdo->query($select) as $row) {
                $line = [];
                foreach (array_keys($list['columns']) as $column) {
                    $value = (string)$row[$column];
                    // Visitors typed these: stop a spreadsheet from running them as formulas.
                    if (preg_match('/^[=+\-@\t\r]/', $value)) {
                        $value = "'" . $value;
                    }
                    $line[] = $value;
                }
                fputcsv($out, $line, ',', '"', '\\');
            }
            exit;
        }

        $total = (int)$pdo->query("SELECT COUNT(*) FROM {$list['table']}")->fetchColumn();
        $rows = $pdo->query($select . ' LIMIT ' . ROWS_ON_SCREEN)->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $ex) {
        error_log('admin.php: ' . $ex->getMessage());
        $error = 'The database could not be read. Please try again later.';
    }
}
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Santa Luz — Inbox</title>
<style>
  body { margin: 0; padding: 32px 20px; background: #fff6e7; color: #4b2323; font: 15px/1.45 system-ui, sans-serif; }
  main { max-width: 1100px; margin: 0 auto; }
  h1 { margin: 0 0 20px; font-size: 24px; }
  a { color: #4b2323; }
  nav { display: flex; flex-wrap: wrap; gap: 20px; align-items: center; margin-bottom: 20px; }
  nav a[aria-current] { font-weight: 700; }
  nav form { margin-left: auto; }
  input { display: block; box-sizing: border-box; width: 100%; margin: 6px 0 14px; padding: 10px 12px; border: 1px solid #4b2323; border-radius: 8px; background: #fff; font: inherit; }
  button, .button { display: inline-block; padding: 9px 18px; border: 0; border-radius: 999px; background: #4b2323; color: #fff6e7; font: inherit; text-decoration: none; cursor: pointer; }
  .login { max-width: 340px; margin: 60px auto; }
  .error { padding: 10px 14px; border-radius: 10px; background: #9b0000; color: #fff6e7; }
  .scroll { overflow-x: auto; margin-top: 16px; }
  table { width: 100%; border-collapse: collapse; background: #fff; }
  th, td { padding: 10px 12px; border-bottom: 1px solid #eadfce; text-align: left; vertical-align: top; }
  td.message { min-width: 280px; white-space: pre-wrap; overflow-wrap: anywhere; }
  td.date { white-space: nowrap; }
</style>
</head>
<body>
<main>
<?php if (!$signedIn): ?>
  <div class="login">
    <h1>Santa Luz — Inbox</h1>
    <?php if (!$configured): ?>
      <p>This page is not set up yet.</p>
    <?php else: ?>
      <?php if ($error): ?><p class="error"><?= e($error) ?></p><?php endif; ?>
      <form method="post" action="admin.php">
        <input type="hidden" name="csrf" value="<?= e($_SESSION['csrf']) ?>">
        <label>User<input type="text" name="user" autocomplete="username" required></label>
        <label>Password<input type="password" name="password" autocomplete="current-password" required></label>
        <button type="submit">Sign in</button>
      </form>
    <?php endif; ?>
  </div>
<?php else: ?>
  <h1>Santa Luz — Inbox</h1>
  <nav>
    <?php foreach ($lists as $key => $item): ?>
      <a href="admin.php?view=<?= e($key) ?>"<?= $key === $view ? ' aria-current="page"' : '' ?>><?= e($item['title']) ?></a>
    <?php endforeach; ?>
    <form method="post" action="admin.php">
      <input type="hidden" name="csrf" value="<?= e($_SESSION['csrf']) ?>">
      <button type="submit" name="logout" value="1">Sign out</button>
    </form>
  </nav>

  <?php if ($error): ?>
    <p class="error"><?= e($error) ?></p>
  <?php else: ?>
    <p><?= $total ?> in total<?= $total > ROWS_ON_SCREEN ? ' (showing the latest ' . ROWS_ON_SCREEN . '; the download has all of them)' : '' ?></p>
    <a class="button" href="admin.php?view=<?= e($view) ?>&amp;download=1">Download CSV</a>
    <div class="scroll">
      <table>
        <thead><tr><?php foreach ($list['columns'] as $label): ?><th><?= e($label) ?></th><?php endforeach; ?></tr></thead>
        <tbody>
        <?php foreach ($rows as $row): ?>
          <tr>
          <?php foreach (array_keys($list['columns']) as $column): ?>
            <?php if ($column === 'email'): ?>
              <td><a href="mailto:<?= e($row[$column]) ?>"><?= e($row[$column]) ?></a></td>
            <?php else: ?>
              <td class="<?= $column === 'message' ? 'message' : ($column === 'created_at' ? 'date' : '') ?>"><?= e($row[$column]) ?></td>
            <?php endif; ?>
          <?php endforeach; ?>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
<?php endif; ?>
</main>
</body>
</html>
