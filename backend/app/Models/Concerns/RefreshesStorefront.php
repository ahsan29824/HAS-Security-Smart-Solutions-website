<?php

namespace App\Models\Concerns;

use App\Support\Storefront;

trait RefreshesStorefront
{
    protected static function bootRefreshesStorefront(): void
    {
        static::saved(fn () => Storefront::refresh());
        static::deleted(fn () => Storefront::refresh());
    }
}
