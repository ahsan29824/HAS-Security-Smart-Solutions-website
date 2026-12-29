<?php

namespace App\Filament\Resources\Products\Pages;

use App\Filament\Resources\Products\ProductResource;
use App\Models\Product;
use App\Support\Csv;
use App\Support\Storefront;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListProducts extends ListRecords
{
    protected static string $resource = ProductResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('export')->label('Download for Excel')->icon('heroicon-o-arrow-down-tray')->color('gray')
                ->action(fn () => Csv::download(
                    'products',
                    ['Title', 'Model / SKU', 'Category', 'Brand', 'Price (Rs.)', 'Stock', 'In shop', 'Link'],
                    $this->getFilteredSortedTableQuery()->lazy()->map(fn (Product $product) => [
                        $product->name, $product->sku, $product->category->name, $product->brand?->name, $product->price,
                        $product->stock_status->getLabel(), $product->is_active ? 'Yes' : 'No', Storefront::url("product/{$product->slug}"),
                    ]),
                )),
            CreateAction::make(),
        ];
    }
}
