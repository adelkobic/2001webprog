<?php

class ErrorMiddleware {
    public function register() {
        Flight::map('error', function (Throwable $error) {
            $status = $error instanceof AppException ? $error->status : 500;
            $message = $error instanceof AppException ? $error->getMessage() : 'Something went wrong.';
            Flight::set('status_code', $status);

            if (!($error instanceof AppException)) {
                $detail = $error->getMessage() . ' (' . basename($error->getFile()) . ':' . $error->getLine() . ')';
                error_log($detail);
                Logger::error($detail);
            } elseif ($status === 401 || $status === 403 || $status >= 500) {
                Logger::error($message);
            }

            Logger::request();
            json_exit(['message' => $message], $status);
        });

        Flight::map('notFound', function () {
            Flight::set('status_code', 404);
            Logger::request();
            json_exit(['message' => 'That page was not found.'], 404);
        });
    }
}
