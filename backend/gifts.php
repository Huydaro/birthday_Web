<?php
require_once __DIR__ . '/config.php';

$token = visitorToken();
$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        $pdo->beginTransaction();

        $check = $pdo->prepare(
            'SELECT COUNT(*) FROM gift_assignments WHERE visitor_token = ?'
        );
        $check->execute([$token]);

        if ((int)$check->fetchColumn() === 0) {
            $giftIds = $pdo->query('SELECT id FROM gifts')->fetchAll(PDO::FETCH_COLUMN);

            if (count($giftIds) !== 3) {
                throw new RuntimeException('Exactly three gifts must be configured.');
            }

            shuffle($giftIds);

            $insert = $pdo->prepare(
                'INSERT INTO gift_assignments
                (visitor_token, box_number, gift_id)
                VALUES (?, ?, ?)'
            );

            foreach ($giftIds as $index => $giftId) {
                $insert->execute([$token, $index + 1, $giftId]);
            }
        }

        $pdo->commit();

        $stmt = $pdo->prepare(
            'SELECT a.box_number, a.opened,
                    g.id AS gift_id, g.gift_name,
                    g.gift_description, g.romantic_message
             FROM gift_assignments a
             JOIN gifts g ON g.id = a.gift_id
             WHERE a.visitor_token = ?
             ORDER BY a.box_number'
        );

        $stmt->execute([$token]);

        jsonResponse(['success' => true, 'gifts' => $stmt->fetchAll()]);
    }

    if ($method === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        $box = filter_var($data['box'] ?? null, FILTER_VALIDATE_INT);

        if ($box === false || $box < 1 || $box > 3) {
            jsonResponse(['success' => false, 'message' => 'Invalid gift box.'], 422);
        }

        $pdo->beginTransaction();

        $stmt = $pdo->prepare(
            'SELECT a.gift_id, a.opened, g.gift_name,
                    g.gift_description, g.romantic_message
             FROM gift_assignments a
             JOIN gifts g ON g.id = a.gift_id
             WHERE a.visitor_token = ? AND a.box_number = ?
             FOR UPDATE'
        );

        $stmt->execute([$token, $box]);
        $gift = $stmt->fetch();

        if (!$gift) {
            $pdo->rollBack();
            jsonResponse(['success' => false, 'message' => 'Gift not found.'], 404);
        }

        if (!$gift['opened']) {
            $update = $pdo->prepare(
                'UPDATE gift_assignments SET opened = TRUE
                 WHERE visitor_token = ? AND box_number = ?'
            );
            $update->execute([$token, $box]);

            $history = $pdo->prepare(
                'INSERT IGNORE INTO gift_open_history
                 (visitor_token, gift_id) VALUES (?, ?)'
            );
            $history->execute([$token, $gift['gift_id']]);
        }

        $pdo->commit();

        jsonResponse([
            'success' => true,
            'gift' => [
                'name' => $gift['gift_name'],
                'description' => $gift['gift_description'],
                'message' => $gift['romantic_message']
            ]
        ]);
    }

    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);

} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log($e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Gift service error.'], 500);
}