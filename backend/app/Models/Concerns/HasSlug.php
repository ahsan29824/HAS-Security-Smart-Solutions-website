<?php

namespace App\Models\Concerns;

use Illuminate\Support\Str;

/** Creates a slug once. Renaming later keeps the old address, so shared links and Google results still work. */
trait HasSlug
{
    protected static function bootHasSlug(): void
    {
        static::creating(function (self $model) {
            $base = Str::slug(preg_replace('/(?<=\d)\.(?=\d)/', '-', $model->slug ?: $model->name)) ?: Str::lower(Str::random(8));
            $slug = $base;

            for ($n = 2; static::where('slug', $slug)->exists(); $n++) {
                $slug = "{$base}-{$n}";
            }

            $model->slug = $slug;
        });
    }
}
