<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Orders\OrderResource;
use App\Models\Order;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class LatestOrders extends TableWidget
{
    protected static ?int $sort = 3;

    protected int|string|array $columnSpan = 'full';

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
