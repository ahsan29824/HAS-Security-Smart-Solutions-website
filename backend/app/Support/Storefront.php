<?php

namespace App\Support;

use Illuminate\Support\Facades\Http;
use Throwable;

class Storefront
{
    private static bool $queued = false;

    public static function url(string $path = ''): string
    {
        return rtrim(config('app.frontend_url'), '/').'/'.ltrim($path, '/');
    }

    /** Ask Next.js to drop its cached catalogue. Runs once, after the response is sent. */
    public static function refresh(): void
    {
        if (self::$queued || blank(config('app.revalidate_secret'))) {
            return;
        }

        self::$queued = true;

        defer(function () {
            self::$queued = false;

            try {
                Http::timeout(5)
                    ->withToken(config('app.revalidate_secret'))
                    ->post(self::url('/api/revalidate'))
                    ->throw();
            } catch (Throwable $e) {
                // The storefront refreshes by itself within a minute, so an edit must not fail here.
                report($e);
            }
        });
    }
}
