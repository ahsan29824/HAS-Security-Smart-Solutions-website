<?php

use App\Http\Controllers\AdminSetupController;
use Illuminate\Support\Facades\Route;

// This address only serves the API and the admin panel.
Route::redirect('/', '/admin');

Route::middleware('throttle:20,1')->controller(AdminSetupController::class)->group(function () {
    Route::get('setup/{token}', 'show')->name('admin.setup');
    Route::post('setup/{token}', 'store');
});
