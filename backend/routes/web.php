<?php

use Illuminate\Support\Facades\Route;

// This address only serves the API and the admin panel.
Route::redirect('/', '/admin');
