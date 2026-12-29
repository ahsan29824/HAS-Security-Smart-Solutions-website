<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Orders\OrderResource;
use App\Models\Order;
use App\Models\Setting;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class LatestOrders extends TableWidget
{
    protected static ?int $sort = 4;

    protected int|string|array $columnSpan = 'full';

    /** Orders only come in while prices are shown. */
    public static function canView(): bool
    {
        return Setting::showsPrices();
    }

    public function table(Table $table): Table
    {
        return $table
            ->heading('Latest orders')
            ->query(fn () => Order::query()->latest('id')->limit(6))
            ->paginated(false)
            ->emptyStateHeading('No orders yet')
            ->recordUrl(fn (Order $record) => OrderResource::getUrl('edit', ['record' => $record]))
            ->columns([
                TextColumn::make('number'),
                TextColumn::make('customer_name')->label('Customer')->description(fn (Order $record) => $record->phone),
                TextColumn::make('total')->formatStateUsing(fn (int $state) => 'Rs. '.number_format($state)),
                TextColumn::make('status')->badge(),
                TextColumn::make('created_at')->label('Ordered')->since(),
            ]);
    }
}
