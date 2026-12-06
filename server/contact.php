<?php
declare(strict_types=1);

// Contact form handler: validates input, stores it in MySQL, then emails a
// notification over authenticated SMTP (via the vendored PHPMailer/ folder).
// Deploy this whole `server/` folder to Hostinger as `public_html/api/`
// (rename config.example.php -> config.php with real credentials first —
// see config.example.php for where to find them).

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as PHPMailerException;

require __DIR__ . '/PHPMailer/Exception.php';
require __DIR__ . '/PHPMailer/PHPMailer.php';
require __DIR__ . '/PHPMailer/SMTP.php';

$config = require __DIR__ . '/config.php';

header('Content-Type: application/json');

// --- CORS: only allow requests from the site's own origin ---
$allowedOrigin = $config['allowed_origin'];
if (isset($_SERVER['HTTP_ORIGIN']) && $_SERVER['HTTP_ORIGIN'] === $allowedOrigin) {
    header("Access-Control-Allow-Origin: $allowedOrigin");
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$input = json_decode($raw, true);
if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid request body']);
    exit;
}

// Honeypot: a hidden field real visitors never fill in. If it's set, this
// is almost certainly a bot — pretend success so it doesn't learn to adapt.
if (!empty($input['website'])) {
    echo json_encode(['success' => true]);
    exit;
}

$name = trim((string)($input['name'] ?? ''));
$email = trim((string)($input['email'] ?? ''));
$organization = trim((string)($input['organization'] ?? ''));
$message = trim((string)($input['message'] ?? ''));

$errors = [];
if ($name === '' || mb_strlen($name) > 255) {
    $errors[] = 'name';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 255) {
    $errors[] = 'email';
}
// Optional field — only its length is bounded, blank is fine.
if (mb_strlen($organization) > 255) {
    $errors[] = 'organization';
}
if ($message === '' || mb_strlen($message) > 5000) {
    $errors[] = 'message';
}
if ($errors) {
    http_response_code(422);
    echo json_encode(['error' => 'Please check the highlighted fields.', 'fields' => $errors]);
    exit;
}

$ip = $_SERVER['REMOTE_ADDR'] ?? null;

try {
    $pdo = new PDO(
        "mysql:host={$config['db_host']};dbname={$config['db_name']};charset=utf8mb4",
        $config['db_user'],
        $config['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    // Basic rate limit: block a second submission from the same IP within
    // 30 seconds (guards against accidental double-submits and light spam).
    if ($ip !== null) {
        $check = $pdo->prepare(
            'SELECT 1 FROM contact_submissions
             WHERE ip_address = :ip AND created_at > (NOW() - INTERVAL 30 SECOND)
             LIMIT 1'
        );
        $check->execute([':ip' => $ip]);
        if ($check->fetchColumn()) {
            http_response_code(429);
            echo json_encode(['error' => 'Please wait a moment before sending again.']);
            exit;
        }
    }

    $stmt = $pdo->prepare(
        'INSERT INTO contact_submissions (name, email, organization, message, ip_address)
         VALUES (:name, :email, :organization, :message, :ip)'
    );
    $stmt->execute([
        ':name' => $name,
        ':email' => $email,
        ':organization' => $organization !== '' ? $organization : null,
        ':message' => $message,
        ':ip' => $ip,
    ]);

    // The database row is the durable record — a failed notification email
    // should never fail the whole request, so this is best-effort only.
    // (Its return value is deliberately ignored: any send failure here has
    // no way to reach the client, by design — see notifyByEmail's docblock.)
    notifyByEmail($config, $name, $email, $organization, $message);

    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Something went wrong on our end. Please try again later.']);
    // Details intentionally not sent to the client. To debug on the server,
    // temporarily log $e->getMessage() to a file outside the web root.
}

/**
 * Emails the team when a submission comes in, authenticated over SMTP as a
 * real mailbox (not PHP's raw mail(), which Hostinger's own filter flags as
 * spam since it can't prove domain ownership — no DKIM, unaligned SPF).
 * Reply-To is set to the visitor's own address, so replying to the
 * notification goes straight to them — no copy-pasting needed.
 */
function notifyByEmail(array $config, string $name, string $email, string $organization, string $message): ?string
{
    // Defense in depth: filter_var(FILTER_VALIDATE_EMAIL) already rejects
    // embedded newlines in $email, but $name/$organization are free text —
    // strip any CR/LF before they're used anywhere, to rule out header
    // injection entirely. (PHPMailer sanitizes headers internally too —
    // this is a second layer.)
    $safeName = str_replace(["\r", "\n"], '', $name);
    $safeOrganization = str_replace(["\r", "\n"], '', $organization);

    $mail = new PHPMailer(true);

    try {
        $mail->isSMTP();
        $mail->Host = $config['smtp_host'];
        $mail->Port = $config['smtp_port'];
        $mail->SMTPAuth = true;
        $mail->Username = $config['smtp_username'];
        $mail->Password = $config['smtp_password'];
        $mail->SMTPSecure = $config['smtp_port'] === 465 ? 'ssl' : 'tls';
        $mail->CharSet = 'UTF-8';

        $mail->setFrom($config['from_email'], 'Santa Luz Website');
        $mail->addAddress($config['notify_email']);
        $mail->addReplyTo($email, $safeName);

        $mail->Subject = "New message from {$safeName} — santaluzfilms.com";
        $mail->Body = "You've got a new contact form submission.\n\n"
            . "Name: {$safeName}\n"
            . "Email: {$email}\n"
            . ($safeOrganization !== '' ? "Organization: {$safeOrganization}\n" : '')
            . "\nMessage:\n{$message}\n";

        $mail->send();
        return null;
    } catch (PHPMailerException $e) {
        // The database row is the durable record — a failed notification
        // never fails the whole request, so the caller intentionally ignores
        // this. Returned (rather than swallowed here) only so a send failure
        // can still be inspected by temporarily logging it if ever needed.
        return $mail->ErrorInfo !== '' ? $mail->ErrorInfo : $e->getMessage();
    }
}
