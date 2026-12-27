<?php

use App\Http\Controllers\AdminSetupController;
use Illuminate\Support\Facades\Route;

// This address only serves the API and the admin panel.
Route::redirect('/', '/admin');

Route::middleware(['signed:relative', 'throttle:20,1'])->controller(AdminSetupController::class)->group(function () {
    Route::get('setup/admin', 'show')->name('admin.setup');
    Route::post('setup/admin', 'store');
});
