<?php

namespace App\Models;

use App\Enums\StockStatus;
use App\Models\Concerns\HasSlug;
use App\Models\Concerns\RefreshesStorefront;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'category_id', 'brand_id', 'name', 'slug', 'sku', 'short_description', 'description', 'price', 'stock_status',
    'specifications', 'images', 'meta_title', 'meta_description', 'is_featured', 'is_active',
])]
class Product extends Model
{
    use HasSlug, RefreshesStorefront;

    protected $attributes = ['stock_status' => 'in_stock', 'is_active' => true];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    /** Shown in the shop: the product and its category are both switched on. */
    public function scopeVisible(Builder $query): void
    {
        $query->where('is_active', true)->whereRelation('category', 'is_active', true);
    }

    public function scopeSearch(Builder $query, string $term): void
    {
        foreach (array_slice(preg_split('/\s+/', trim($term), -1, PREG_SPLIT_NO_EMPTY), 0, 6) as $word) {
            $like = '%'.addcslashes($word, '%_\\').'%';

            $query->where(fn (Builder $q) => $q
                ->where('name', 'like', $like)
                ->orWhere('sku', 'like', $like)
                ->orWhere('short_description', 'like', $like)
                ->orWhereRelation('brand', 'name', 'like', $like)
                ->orWhereRelation('category', 'name', 'like', $like));
        }
    }

    public function isPurchasable(): bool
    {
        return Setting::showsPrices() && $this->is_active && $this->category->is_active
            && $this->price !== null && $this->stock_status === StockStatus::InStock;
    }

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'stock_status' => StockStatus::class,
            'specifications' => 'array',
            'images' => 'array',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
