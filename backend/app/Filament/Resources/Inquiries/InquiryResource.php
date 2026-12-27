<?php

namespace App\Filament\Resources\Inquiries;

use App\Models\Inquiry;
use Filament\Actions\DeleteAction;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class InquiryResource extends Resource
{
    protected static ?string $model = Inquiry::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-envelope';

    protected static string|\UnitEnum|null $navigationGroup = 'Sales';

    protected static ?int $navigationSort = 2;

    public static function getNavigationBadge(): ?string
    {
        return ((string) Inquiry::where('is_handled', false)->count()) ?: null;
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->columns(2)->components([
            TextEntry::make('name'),
            TextEntry::make('phone')->url(fn (Inquiry $record) => "tel:{$record->phone}")->copyable(),
            TextEntry::make('email')->placeholder('Not given'),
            TextEntry::make('area')->placeholder('Not given'),
            TextEntry::make('interest')->placeholder('Not given'),
            TextEntry::make('created_at')->label('Received')->dateTime('d M Y, h:i A'),
            TextEntry::make('message')->columnSpanFull()->extraAttributes(['style' => 'white-space: pre-line']),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('id', 'desc')
            ->columns([
                TextColumn::make('created_at')->label('Received')->dateTime('d M Y, h:i A')->sortable(),
                TextColumn::make('name')->searchable()->description(fn (Inquiry $record) => $record->phone),
                TextColumn::make('interest')->placeholder('Not given')->wrap(),
                TextColumn::make('area')->placeholder('Not given'),
                TextColumn::make('message')->limit(60)->wrap()->searchable(),
                ToggleColumn::make('is_handled')->label('Dealt with'),
            ])
            ->filters([TernaryFilter::make('is_handled')->label('Dealt with')])
            ->recordAction('view')
            ->recordActions([ViewAction::make(), DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => Pages\ListInquiries::route('/')];
    }
}
