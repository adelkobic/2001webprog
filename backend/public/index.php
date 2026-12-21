<?php

require __DIR__ . '/../../vendor/autoload.php';

$configFile = __DIR__ . '/../config/config.php';
if (!file_exists($configFile)) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'message' => 'Copy backend/config/config.example.php to backend/config/config.php.',
    ]);
    exit;
}

$config = require $configFile;
Flight::set('config', $config);

spl_autoload_register(function ($class) {
    foreach (['dao', 'services', 'middleware'] as $folder) {
        $path = __DIR__ . '/../' . $folder . '/' . $class . '.php';
        if (file_exists($path)) {
            require $path;
            return;
        }
    }
});

require __DIR__ . '/../functions.php';

(new ErrorMiddleware())->register();

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    Flight::set('request_started', microtime(true));
    Flight::set('status_code', 204);
    Logger::request();
    header('Access-Control-Allow-Origin: ' . $config['frontend_url']);
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    http_response_code(204);
    exit;
}

require __DIR__ . '/../routes/auth.php';
require __DIR__ . '/../routes/genres.php';
require __DIR__ . '/../routes/books.php';
require __DIR__ . '/../routes/users.php';
require __DIR__ . '/../routes/rentals.php';
require __DIR__ . '/../routes/reviews.php';
require __DIR__ . '/../routes/docs.php';

Flight::start();
