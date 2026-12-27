<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\InquiryController;
use App\Http\Controllers\Api\OrderController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('categories', [CatalogController::class, 'categories']);
    Route::get('products', [CatalogController::class, 'products']);
    Route::get('products/{slug}', [CatalogController::class, 'show'])->name('products.show');
    Route::get('products/{slug}/related', [CatalogController::class, 'related']);
    Route::get('filters', [CatalogController::class, 'filters']);
    Route::get('sitemap', [CatalogController::class, 'sitemap']);

    Route::post('cart', [OrderController::class, 'cart']);
    Route::get('orders/{token}', [OrderController::class, 'show'])->where('token', '[A-Za-z0-9]{40}');

    Route::middleware('throttle:forms')->group(function () {
        Route::post('orders', [OrderController::class, 'store']);
        Route::post('inquiries', [InquiryController::class, 'store']);
    });

    Route::prefix('auth')->group(function () {
        Route::middleware('throttle:auth')->group(function () {
            Route::post('register', [AuthController::class, 'register']);
            Route::post('login', [AuthController::class, 'login']);
            Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
            Route::post('reset-password', [AuthController::class, 'resetPassword']);
        });

        Route::middleware('auth:sanctum')->group(function () {
            Route::post('logout', [AuthController::class, 'logout']);
            Route::get('me', [AuthController::class, 'me']);
            Route::put('me', [AuthController::class, 'update']);
            Route::get('orders', [OrderController::class, 'mine']);
        });
    });
});
