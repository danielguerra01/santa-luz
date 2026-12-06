<?php
declare(strict_types=1);

// Newsletter signup (the footer form): validates the email and stores it in MySQL.
// Same deployment as contact.php (public_html/api/, same config.php); the table is
// created by schema.sql. Submitting an address that is already subscribed answers
// "success" too, so nobody can use the form to find out who is on the list.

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

// Honeypot: a hidden field real visitors never fill in. If it's set, this is
// almost certainly a bot, so pretend success.
if (!empty($input['website'])) {
    echo json_encode(['success' => true]);
    exit;
}

$email = strtolower(trim((string)($input['email'] ?? '')));
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 255) {
    http_response_code(422);
    echo json_encode(['error' => 'Please enter a valid email.']);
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

    // Basic rate limit: one signup per IP every 10 seconds.
    if ($ip !== null) {
        $check = $pdo->prepare(
            'SELECT 1 FROM newsletter_subscribers
             WHERE ip_address = :ip AND created_at > (NOW() - INTERVAL 10 SECOND)
             LIMIT 1'
        );
        $check->execute([':ip' => $ip]);
        if ($check->fetchColumn()) {
            http_response_code(429);
            echo json_encode(['error' => 'Please wait a moment before trying again.']);
            exit;
        }
    }

    // INSERT IGNORE: the email column is UNIQUE, so a repeat is silently skipped.
    $stmt = $pdo->prepare('INSERT IGNORE INTO newsletter_subscribers (email, ip_address) VALUES (:email, :ip)');
    $stmt->execute([':email' => $email, ':ip' => $ip]);

    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Something went wrong on our end. Please try again later.']);
}
