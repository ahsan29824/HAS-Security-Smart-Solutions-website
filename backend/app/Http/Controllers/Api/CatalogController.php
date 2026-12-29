<?php

namespace App\Http\Controllers\Api;

use App\Enums\StockStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\ProductResource;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\Setting;
use Illuminate\Http\Request;

class CatalogController extends Controller
{
    public function categories()
    {
        return CategoryResource::collection(
            Category::where('is_active', true)
                ->withCount(['products' => fn ($q) => $q->where('is_active', true)])
                ->orderBy('sort_order')->orderBy('name')->get(),
        );
    }

    public function products(Request $request)
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:140'],
            'brand' => ['nullable', 'string', 'max:400'],
            'min_price' => ['nullable', 'integer', 'min:0'],
            'max_price' => ['nullable', 'integer', 'min:0'],
            'sort' => ['nullable', 'in:newest,price_asc,price_desc'],
            'featured' => ['nullable', 'boolean'],
            'in_stock' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'between:1,48'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        // With prices hidden, sorting or filtering by price would still give them away.
        if (! Setting::showsPrices()) {
            unset($filters['min_price'], $filters['max_price'], $filters['sort']);
        }

        $query = Product::query()->visible()->with(['brand', 'category'])
            ->when($filters['search'] ?? null, fn ($q, $term) => $q->search($term))
            ->when($filters['category'] ?? null, fn ($q, $slug) => $q->whereRelation('category', 'slug', $slug))
            ->when($filters['brand'] ?? null, fn ($q, $slugs) => $q->whereHas('brand', fn ($b) => $b->whereIn('slug', explode(',', $slugs))))
            ->when($filters['min_price'] ?? null, fn ($q, $min) => $q->where('price', '>=', $min))
            ->when($filters['max_price'] ?? null, fn ($q, $max) => $q->where('price', '<=', $max))
            ->when($request->boolean('featured'), fn ($q) => $q->where('is_featured', true))
            ->when($request->boolean('in_stock'), fn ($q) => $q->where('stock_status', StockStatus::InStock));

        match ($filters['sort'] ?? 'newest') {
            // Products without a price go last in both directions.
            'price_asc' => $query->orderByRaw('price is null')->orderBy('price'),
            'price_desc' => $query->orderByRaw('price is null')->orderByDesc('price'),
            default => $query->latest(),
        };

        return ProductResource::collection($query->orderByDesc('id')->paginate($filters['per_page'] ?? 12));
    }

    public function filters(Request $request)
    {
        $category = $request->validate(['category' => ['nullable', 'string', 'max:140']])['category'] ?? null;
        $scope = fn ($q) => $q->visible()->when($category, fn ($p) => $p->whereRelation('category', 'slug', $category));

        return ['data' => [
            'brands' => Brand::whereHas('products', $scope)->withCount(['products' => $scope])
                ->orderBy('name')->get(['id', 'name', 'slug'])
                ->map->only('name', 'slug', 'products_count'),
            'max_price' => Setting::showsPrices() ? (int) $scope(Product::query())->max('price') : 0,
            'prices' => Setting::showsPrices(),
        ]];
    }

    public function show(string $slug)
    {
        return new ProductResource(
            Product::visible()->with(['brand', 'category'])->where('slug', $slug)->firstOrFail(),
        );
    }

    public function related(string $slug)
    {
        $product = Product::visible()->where('slug', $slug)->firstOrFail();

        return ProductResource::collection(
            Product::visible()->with(['brand', 'category'])
                ->where('category_id', $product->category_id)
                ->whereKeyNot($product->id)
                ->orderByDesc('is_featured')->latest()->orderByDesc('id')->limit(4)->get(),
        );
    }

    public function sitemap()
    {
        return ['data' => [
            'categories' => Category::where('is_active', true)->get(['slug', 'updated_at']),
            'products' => Product::visible()->get(['slug', 'updated_at']),
        ]];
    }
}
