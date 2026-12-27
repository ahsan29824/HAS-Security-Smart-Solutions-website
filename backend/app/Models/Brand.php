<?php

namespace App\Models;

use App\Models\Concerns\HasSlug;
use App\Models\Concerns\RefreshesStorefront;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug'])]
class Brand extends Model
{
    use HasSlug, RefreshesStorefront;

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
