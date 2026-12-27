<?php

namespace App\Filament\Widgets;

use App\Enums\OrderStatus;
use App\Enums\StockStatus;
use App\Filament\Resources\Inquiries\InquiryResource;
use App\Filament\Resources\Orders\OrderResource;
use App\Filament\Resources\Products\ProductResource;
use App\Models\Inquiry;
use App\Models\Order;
use App\Models\Product;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class ShopStats extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $sales = Order::sales()->where('created_at', '>=', now()->startOfMonth())->sum('total');

        return [
            Stat::make('Orders to confirm', Order::where('status', OrderStatus::Pending)->count())->url(OrderResource::getUrl()),
            Stat::make('New enquiries', Inquiry::where('is_handled', false)->count())->url(InquiryResource::getUrl()),
            Stat::make('Orders this month', 'Rs. '.number_format($sales))->description('Without cancelled orders and quotes'),
            Stat::make('Out of stock', Product::where('stock_status', StockStatus::OutOfStock)->count())->url(ProductResource::getUrl()),
        ];
    }
}
