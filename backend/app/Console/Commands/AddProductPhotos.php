<?php

namespace App\Console\Commands;

use App\Models\Product;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

/** Gives each product without a photo the file named after its web address, such as "hikvision-c6n.webp". */
class AddProductPhotos extends Command
{
    protected $signature = 'shop:add-photos {folder : Folder with the .webp files}';

    protected $description = 'Add photos from a folder to the products that have none';

    public function handle(): int
    {
        $folder = rtrim($this->argument('folder'), '/\\');

        if (! is_dir($folder)) {
            $this->error("There is no folder {$folder}");

            return self::FAILURE;
        }

        $added = 0;
        $missing = 0;

        foreach (Product::orderBy('id')->get() as $product) {
            if ($product->images) {
                continue;
            }

            $file = "{$folder}/{$product->slug}.webp";

            if (! is_file($file)) {
                $missing++;

                continue;
            }

            $path = "products/photos/{$product->slug}.webp";
            Storage::disk('public')->put($path, file_get_contents($file));
            $product->update(['images' => [$path]]);
            $added++;
        }

        $this->info("{$added} photos added. {$missing} products still have no photo.");

        return self::SUCCESS;
    }
}
