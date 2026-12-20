<?php

class LogMiddleware {
    public function before($params) {
        Flight::set('request_started', microtime(true));
    }

    public function after($output) {
        Logger::request();
    }
}
