<?php

namespace App\Filament\Widgets;

use App\Enums\InquiryStatus;
use App\Enums\OrderStatus;
use App\Enums\StockStatus;
use App\Filament\Resources\Inquiries\InquiryResource;
use App\Filament\Resources\Orders\OrderResource;
use App\Filament\Resources\Products\ProductResource;
use App\Models\Inquiry;
use App\Models\Order;
use App\Models\Product;
use App\Models\Setting;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class ShopStats extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $inquiries = [
            Stat::make('New inquiries', Inquiry::where('status', InquiryStatus::New)->count())->url(InquiryResource::getUrl()),
            Stat::make('Call back due', Inquiry::due()->count())->url(InquiryResource::getUrl(parameters: ['filters' => ['due' => ['isActive' => true]]])),
        ];
        $outOfStock = Stat::make('Out of stock', Product::where('stock_status', StockStatus::OutOfStock)->count())->url(ProductResource::getUrl());

        // Nobody can order while prices are hidden, so the inquiries are the sales.
        if (! Setting::showsPrices()) {
            return [
                ...$inquiries,
                Stat::make('Inquiries this month', Inquiry::where('created_at', '>=', now()->startOfMonth())->count())
                    ->description(Inquiry::where('created_at', '>=', now()->startOfMonth())->where('status', InquiryStatus::Won)->count().' sold'),
                $outOfStock,
            ];
        }

        $sales = Order::sales()->where('created_at', '>=', now()->startOfMonth())->sum('total');

        return [
            Stat::make('Orders to confirm', Order::where('status', OrderStatus::Pending)->count())->url(OrderResource::getUrl()),
            ...$inquiries,
            Stat::make('Orders this month', 'Rs. '.number_format($sales))->description('Without cancelled orders and quotes'),
            $outOfStock,
        ];
    }
}
