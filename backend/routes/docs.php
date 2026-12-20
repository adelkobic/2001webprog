<?php

$serveOpenApi = function () {
    Flight::set('status_code', 200);
    Logger::request();
    $yaml = file_get_contents(__DIR__ . '/../../openapi.yaml');
    header('Content-Type: application/yaml');
    header('Access-Control-Allow-Origin: ' . Flight::get('config')['frontend_url']);
    echo $yaml;
};

Flight::route('GET /openapi.yaml', $serveOpenApi);
Flight::route('GET /api/openapi.yaml', $serveOpenApi);
