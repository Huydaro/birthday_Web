
<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed.'
    ], 405);
}

$data = json_decode(file_get_contents('php://input'), true);

if (!is_array($data)) {
    jsonResponse([
        'success' => false,
        'message' => 'Invalid request.'
    ], 400);
}

$name = trim($data['name'] ?? '');
$message = trim($data['message'] ?? '');
$wishes = trim($data['wishes'] ?? '');
$memory = trim($data['memory'] ?? '');

if ($name === '' || $message === '') {
    jsonResponse([
        'success' => false,
        'message' => 'Name and message are required.'
    ], 422);
}

try {
    $stmt = $pdo->prepare(
        "INSERT INTO girlfriend_messages
        (girlfriend_name, message, new_year_wishes, favorite_memory)
        VALUES (?, ?, ?, ?)"
    );

    $stmt->execute([
        $name,
        $message,
        $wishes,
        $memory
    ]);

    jsonResponse([
        'success' => true,
        'message' => 'Your beautiful message has been saved ❤️'
    ], 201);

} catch (Throwable $e) {
    error_log($e->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Unable to save your message.'
    ], 500);
}
