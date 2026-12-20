<?php

class Logger {
    public static function request() {
        $started = Flight::get('request_started');
        $elapsed = $started ? (int) round((microtime(true) - $started) * 1000) : 0;
        $user = Flight::get('user');
        $method = $_SERVER['REQUEST_METHOD'] ?? '-';
        $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        $status = (int) (Flight::get('status_code') ?: 200);

        self::write(
            'info.log',
            'INFO',
            sprintf(
                '%s %s %d user=%s role=%s %dms',
                $method,
                $path,
                $status,
                $user['id'] ?? '-',
                $user['role'] ?? '-',
                $elapsed
            )
        );
    }

    public static function info($message) {
        self::write('info.log', 'INFO', $message);
    }

    public static function error($message) {
        self::write('error.log', 'ERROR', $message);
    }

    private static function write($file, $level, $message) {
        $directory = __DIR__ . '/../logs';
        if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
            error_log('Unable to create backend log directory.');
            return;
        }

        $path = $directory . '/' . $file;
        $line = '[' . date('Y-m-d H:i:s') . '] ' . $level . ' ' . $message . PHP_EOL;
        if (file_put_contents($path, $line, FILE_APPEND | LOCK_EX) === false) {
            error_log('Unable to write backend log: ' . $file);
        }
    }
}
