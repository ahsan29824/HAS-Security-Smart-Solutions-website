<?php

namespace App\Filament\Resources\Orders;

use App\Enums\OrderStatus;
use App\Enums\PaymentMethod;
use App\Models\Order;
use Filament\Actions\Action;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\SelectColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class OrderResource extends Resource
{
    protected static ?string $model = Order::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-shopping-cart';

    protected static string|\UnitEnum|null $navigationGroup = 'Sales';

    protected static ?int $navigationSort = 1;

    protected static ?string $recordTitleAttribute = 'number';

    public static function getNavigationBadge(): ?string
    {
        return ((string) Order::where('status', OrderStatus::Pending)->count()) ?: null;
    }

    /** Orders come from the shop only. */
    public static function canCreate(): bool
    {
        return false;
    }

    public static function whatsappUrl(Order $order): string
    {
        $phone = preg_replace('/^0/', '92', $order->phone);

        return "https://wa.me/{$phone}?text=".rawurlencode("Assalam o Alaikum {$order->customer_name}, this is HAS Security about your order {$order->number}.");
    }

    public static function invoiceAction(): Action
    {
        return Action::make('invoice')->label('Invoice')->icon('heroicon-o-printer')->color('gray')
            ->url(fn (Order $record) => route('filament.admin.invoice', $record), shouldOpenInNewTab: true);
    }

    public static function form(Schema $schema): Schema
    {
        $rupees = fn ($state) => 'Rs. '.number_format((int) $state);

        return $schema->columns(3)->components([
            Section::make('Items')->columnSpan(['lg' => 2])->schema([
                RepeatableEntry::make('items')->hiddenLabel()->columns(4)->schema([
                    TextEntry::make('product_name')->label('Product')->columnSpan(2),
                    TextEntry::make('quantity'),
                    TextEntry::make('unit_price')->label('Each')->formatStateUsing($rupees),
                ]),
                TextEntry::make('total')->formatStateUsing($rupees)->weight('bold')->size('lg'),
                TextEntry::make('customer_note')->placeholder('No note'),
            ]),
            Section::make('Customer')->schema([
                TextEntry::make('customer_name')->label('Name'),
                TextEntry::make('phone')->url(fn (Order $record) => "tel:{$record->phone}")->copyable(),
                TextEntry::make('email')->placeholder('Not given'),
                TextEntry::make('address'),
                TextEntry::make('city'),
                TextEntry::make('payment_method')->label('Payment'),
                TextEntry::make('created_at')->label('Ordered')->dateTime('d M Y, h:i A'),
            ]),
            Section::make('Progress')->columnSpanFull()->schema([
                Select::make('status')->options(OrderStatus::class)->required()->selectablePlaceholder(false)
                    ->helperText('The customer gets an email when this changes, if we have their address.'),
                Textarea::make('admin_note')->label('Private note')->rows(3)->maxLength(2000)->helperText('Only you can see this.'),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('id', 'desc')
            ->columns([
                TextColumn::make('number')->searchable(),
                TextColumn::make('created_at')->label('Ordered')->dateTime('d M Y, h:i A')->sortable(),
                TextColumn::make('customer_name')->label('Customer')->searchable()->description(fn (Order $record) => $record->phone),
                TextColumn::make('phone')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('payment_method')->label('Payment'),
                TextColumn::make('total')->formatStateUsing(fn (int $state) => 'Rs. '.number_format($state))->sortable(),
                SelectColumn::make('status')->options(OrderStatus::class)->selectablePlaceholder(false),
            ])
            ->filters([
                SelectFilter::make('status')->options(OrderStatus::class),
                SelectFilter::make('payment_method')->label('Payment')->options(PaymentMethod::class),
            ])
            ->recordActions([
                Action::make('whatsapp')->iconButton()->tooltip('WhatsApp')->label('WhatsApp')->icon('heroicon-o-chat-bubble-left-right')->color('success')
                    ->url(fn (Order $record) => static::whatsappUrl($record), shouldOpenInNewTab: true),
                static::invoiceAction()->iconButton()->tooltip('Invoice'),
                EditAction::make()->label('Open')->iconButton()->tooltip('Open'),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListOrders::route('/'),
            'edit' => Pages\EditOrder::route('/{record}/edit'),
        ];
    }
}
