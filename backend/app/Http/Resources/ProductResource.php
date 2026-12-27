<?php

namespace App\Http\Resources;

use App\Models\Product;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

/** @mixin Product */
class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'short_description' => $this->short_description,
            'price' => Setting::showsPrices() ? $this->price : null,
            'stock_status' => $this->stock_status->value,
            'purchasable' => $this->resource->isPurchasable(),
            'images' => array_map(fn (string $path) => Storage::disk('public')->url($path), array_values($this->images ?? [])),
            'brand' => $this->brand?->only('name', 'slug'),
            'category' => $this->category->only('name', 'slug', 'icon'),
            $this->mergeWhen($request->routeIs('products.show'), fn () => [
                // The editor stores HTML, so it is cleaned before the storefront prints it.
                'description' => str($this->description ?? '')->sanitizeHtml()->toString(),
                'specifications' => (object) ($this->specifications ?? []),
                'meta_title' => $this->meta_title,
                'meta_description' => $this->meta_description,
                'updated_at' => $this->updated_at,
            ]),
        ];
    }
}
