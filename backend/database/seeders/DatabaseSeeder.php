<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Starter catalogue. Prices and specifications are samples for the owner to check in /admin.
 * It only runs on an empty shop, so running it again never touches real products.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (Category::exists()) {
            $this->command?->warn('The shop already has categories. Nothing was changed.');

            return;
        }

        foreach (glob(__DIR__.'/images/*.webp') as $file) {
            Storage::disk('public')->put('products/photos/'.basename($file), file_get_contents($file));
        }

        DB::transaction(function () {
            $categories = [];

            foreach (require __DIR__.'/data/categories.php' as $position => $category) {
                $categories[$category['icon']] = Category::create([...$category, 'sort_order' => $position + 1])->id;
            }

            $brands = [];

            foreach (['Hikvision', 'Dahua'] as $name) {
                $brands[$name] = Brand::create(['name' => $name])->id;
            }

            // Added last to first, so the shop, which lists the newest first, follows the order of the file.
            foreach (array_reverse(require __DIR__.'/data/products.php') as $product) {
                [$icon, $brand, $name, $sku, $short, $price, $images, $specifications, $intro, $features] = $product;

                Product::create([
                    'category_id' => $categories[$icon],
                    'brand_id' => $brand ? $brands[$brand] : null,
                    'name' => $name,
                    'sku' => $sku,
                    'short_description' => $short,
                    'price' => $price,
                    'images' => array_map(fn ($image) => "products/photos/{$image}.webp", $images),
                    'specifications' => $specifications,
                    'description' => "<p>{$intro}</p><h3>Why choose it</h3><ul>"
                        .implode('', array_map(fn ($f) => "<li>{$f}</li>", $features)).'</ul>',
                    'is_featured' => $product[10] ?? false,
                ]);
            }
        });
    }
}
