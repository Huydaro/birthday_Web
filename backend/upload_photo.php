
<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed.'
    ], 405);
}

if (!isset($_FILES['photo'])) {
    jsonResponse([
        'success' => false,
        'message' => 'No photo received.'
    ], 400);
}

$file = $_FILES['photo'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    $errors = [
        UPLOAD_ERR_INI_SIZE => 'Photo exceeds PHP upload limit.',
        UPLOAD_ERR_FORM_SIZE => 'Photo exceeds form upload limit.',
        UPLOAD_ERR_PARTIAL => 'Photo was partially uploaded.',
        UPLOAD_ERR_NO_FILE => 'No photo selected.',
        UPLOAD_ERR_NO_TMP_DIR => 'Temporary folder is missing.',
        UPLOAD_ERR_CANT_WRITE => 'Cannot write uploaded photo.',
        UPLOAD_ERR_EXTENSION => 'PHP extension stopped upload.'
    ];

    jsonResponse([
        'success' => false,
        'message' => $errors[$file['error']] ?? 'Unknown upload error.',
        'error_code' => $file['error']
    ], 400);
}

// Maximum 50 MB per photo
if ($file['size'] > 50 * 1024 * 1024) {
    jsonResponse([
        'success' => false,
        'message' => 'Maximum photo size is 50 MB.'
    ], 422);
}

try {
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);

    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp'
    ];

    if (
        !isset($allowed[$mime]) ||
        getimagesize($file['tmp_name']) === false
    ) {
        jsonResponse([
            'success' => false,
            'message' => 'Only JPG, PNG and WebP images are allowed.'
        ], 422);
    }

    $directory = dirname(__DIR__) . '/uploads';

    if (!is_dir($directory) &&
        !mkdir($directory, 0755, true)) {
        jsonResponse([
            'success' => false,
            'message' => 'Upload directory unavailable.'
        ], 500);
    }

    $filename = bin2hex(random_bytes(16)) . '.' . $allowed[$mime];

    if (!move_uploaded_file(
        $file['tmp_name'],
        $directory . '/' . $filename
    )) {
        jsonResponse([
            'success' => false,
            'message' => 'Upload failed.'
        ], 500);
    }

    jsonResponse([
        'success' => true,
        'url' => 'uploads/' . $filename
    ], 201);

} catch (Throwable $e) {
    error_log($e->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Photo upload failed.'
    ], 500);
}
