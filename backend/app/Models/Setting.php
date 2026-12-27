<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Once;

#[Fillable(['key', 'value'])]
class Setting extends Model
{
    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public $incrementing = false;

    public static function get(string $key): ?string
    {
        return static::find($key)?->value;
    }

    /** Prices stay hidden in the shop until the owner switches them on under Settings. */
    public static function showsPrices(): bool
    {
        return once(fn () => static::get('show_prices') === '1');
    }

    public static function put(string $key, ?string $value): void
    {
        static::updateOrCreate(['key' => $key], ['value' => $value]);
        Once::flush();
    }
}
