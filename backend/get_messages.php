
<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$adminPassword = getenv('ROMANTIC_ADMIN_PASSWORD');
$provided = $_SERVER['HTTP_X_ADMIN_PASSWORD'] ?? '';

if (!$adminPassword || !hash_equals($adminPassword, $provided)) {
    jsonResponse(['success' => false, 'message' => 'Unauthorized.'], 401);
}

try {
    $stmt = $pdo->query(
        'SELECT id, girlfriend_name, message, new_year_wishes,
                favorite_memory, created_at
         FROM girlfriend_messages
         ORDER BY created_at DESC
         LIMIT 100'
    );

    jsonResponse([
        'success' => true,
        'messages' => $stmt->fetchAll()
    ]);

} catch (PDOException $e) {
    error_log($e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Unable to retrieve messages.'], 500);
}