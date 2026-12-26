
<?php

header('Content-Type: application/json; charset=utf-8');

function jsonResponse(array $data, int $statusCode = 200): void
{
    http_response_code($statusCode);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );

    exit;
}

// Visitor Token

function visitorToken(): string
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    // Database visitor_token is CHAR(36)
    if (
        empty($_SESSION['visitor_token']) ||
        strlen($_SESSION['visitor_token']) !== 36
    ) {
        $bytes = random_bytes(16);

        // UUID version 4
        $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
        $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);

        $hex = bin2hex($bytes);

        $_SESSION['visitor_token'] =
            substr($hex, 0, 8) . '-' .
            substr($hex, 8, 4) . '-' .
            substr($hex, 12, 4) . '-' .
            substr($hex, 16, 4) . '-' .
            substr($hex, 20, 12);
    }

    return $_SESSION['visitor_token'];
}


// Database Configuration
$host = '127.0.0.1';
$dbname = 'romantic_newyear';
$username = 'root';
$password = getenv('DB_PASSWORD') ?: '';

try {
    $pdo = new PDO(
        "mysql:host=$host;port=3306;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );

} catch (PDOException $e) {
    error_log($e->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Database connection failed.'
    ], 500);
}
