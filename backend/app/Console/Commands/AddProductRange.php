<?php

namespace App\Console\Commands;

use App\Enums\StockStatus;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Adds the supplier range to a shop that is already running. A model that is in the shop is left
 * as it is, so the command can be run again without undoing what the owner changed in /admin.
 */
class AddProductRange extends Command
{
    protected $signature = 'shop:add-range';

    protected $description = 'Add the products in database/seeders/data/range.json that the shop does not have yet';

    public function handle(): int
    {
        $range = json_decode(file_get_contents(database_path('seeders/data/range.json')), true, flags: JSON_THROW_ON_ERROR);
        $added = DB::transaction(fn () => $this->add($range));
        $this->info("{$added} products added. ".(count($range['products']) - $added).' were already in the shop.');

        return self::SUCCESS;
    }

    private function add(array $range): int
    {
        foreach ($range['categories'] as $category) {
            Category::firstOrCreate(['slug' => $category['slug']], $category);
        }

        $categories = Category::pluck('id', 'slug');
        $brands = collect($range['products'])->pluck('brand')->filter()->unique()
            ->mapWithKeys(fn (string $name) => [$name => Brand::firstOrCreate(['name' => $name])->id]);
        $known = Product::whereNotNull('sku')->pluck('sku')->mapWithKeys(fn (string $sku) => [mb_strtolower($sku) => true]);
        // The shop lists the newest first. Products the owner added with photos stay in front of the range.
        $date = (Product::min('created_at') ? now()->parse(Product::min('created_at')) : now())->subDay();
        $added = 0;

        foreach (array_reverse($range['products']) as $item) {
            if ($known->has(mb_strtolower($item['sku'])) || ! $categories->has($item['category'])) {
                continue;
            }

            $product = new Product([
                'category_id' => $categories[$item['category']],
                'brand_id' => $brands[$item['brand']] ?? null,
                'name' => $item['name'],
                'sku' => $item['sku'],
                'short_description' => $item['short'],
                'description' => '<p>'.e($item['intro']).'</p><p>'.($item['discontinued']
                    ? 'The maker has stopped this model. Ask us for the model that replaces it.'
                    : 'Ask us for the price, delivery time and fitting in Karachi.').'</p>',
                'specifications' => $item['specs'],
                'stock_status' => $item['discontinued'] ? StockStatus::OutOfStock : StockStatus::OnOrder,
                'images' => [],
            ]);
            $product->created_at = $date;
            $product->save();
            $added++;
        }

        return $added;
    }
}
