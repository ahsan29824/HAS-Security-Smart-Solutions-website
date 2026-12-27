<?php

// Router for the local PHP server. It does what "php artisan serve" does, but lets us switch on opcache for speed.
chdir(__DIR__.'/../backend/public');

return require __DIR__.'/../backend/vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php';
