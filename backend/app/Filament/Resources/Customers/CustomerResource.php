<?php

namespace App\Filament\Resources\Customers;

use App\Enums\OrderStatus;
use App\Filament\Resources\Orders\OrderResource;
use App\Models\Order;
use App\Models\User;
use Filament\Actions\DeleteAction;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class CustomerResource extends Resource
{
    protected static ?string $model = User::class;

    protected static ?string $modelLabel = 'customer';

    protected static ?string $slug = 'customers';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-users';

    protected static string|\UnitEnum|null $navigationGroup = 'Sales';

    protected static ?int $navigationSort = 3;

    /** The owner account never appears here, so it cannot be deleted by mistake. */
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->where('is_admin', false);
    }

    /** Customers make their own accounts in the shop. */
    public static function canCreate(): bool
    {
        return false;
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->columns(2)->components([
            TextEntry::make('name'),
            TextEntry::make('phone')->url(fn (User $record) => $record->phone ? "tel:{$record->phone}" : null)->placeholder('Not given'),
            TextEntry::make('email')->copyable(),
            TextEntry::make('created_at')->label('Joined')->dateTime('d M Y'),
            TextEntry::make('address')->placeholder('Not given'),
            TextEntry::make('city')->placeholder('Not given'),
            RepeatableEntry::make('orders')->columnSpanFull()->columns(3)->placeholder('No orders yet')
                ->state(fn (User $record) => $record->orders()->latest('id')->limit(20)->get())
                ->schema([
                    TextEntry::make('number')->hiddenLabel()->weight('bold')->url(fn (Order $record) => OrderResource::getUrl('edit', ['record' => $record])),
                    TextEntry::make('total')->hiddenLabel()->formatStateUsing(fn (int $state) => 'Rs. '.number_format($state)),
                    TextEntry::make('status')->hiddenLabel()->badge(),
                ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->description('People who made an account in the shop. Orders placed without an account are under Orders.')
            ->defaultSort('id', 'desc')
            ->columns([
                TextColumn::make('name')->searchable()->sortable()->description(fn (User $record) => $record->phone),
                TextColumn::make('phone')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('email')->searchable()->copyable(),
                TextColumn::make('city')->placeholder('Not given'),
                TextColumn::make('orders_count')->counts('orders')->label('Orders')->sortable(),
                TextColumn::make('orders_sum_total')->label('Completed sales')->sortable()
                    ->sum(['orders' => fn (Builder $query) => $query->where('status', OrderStatus::Completed)], 'total')
                    ->formatStateUsing(fn ($state) => 'Rs. '.number_format((int) $state))->placeholder('Rs. 0'),
                TextColumn::make('created_at')->label('Joined')->date('d M Y')->sortable(),
            ])
            ->recordAction('view')
            ->recordActions([
                ViewAction::make(),
                DeleteAction::make()->modalDescription('The account is deleted. Its orders stay in your records.'),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => Pages\ListCustomers::route('/')];
    }
}
