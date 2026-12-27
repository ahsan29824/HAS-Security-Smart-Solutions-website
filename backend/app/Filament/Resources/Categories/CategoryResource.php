<?php

namespace App\Filament\Resources\Categories;

use App\Models\Category;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;

class CategoryResource extends Resource
{
    protected static ?string $model = Category::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-squares-2x2';

    protected static string|\UnitEnum|null $navigationGroup = 'Shop';

    protected static ?int $navigationSort = 2;

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(2)->components([
            TextInput::make('name')->required()->maxLength(120)->columnSpanFull(),
            TextInput::make('short_description')->maxLength(255)->columnSpanFull()->helperText('Shown on the home page card.'),
            Textarea::make('description')->rows(3)->maxLength(1000)->columnSpanFull()->helperText('Shown at the top of the category page.'),
            TagsInput::make('includes')->label('What it covers')->placeholder('Type an item and press Enter')->reorderable()->columnSpanFull(),
            Select::make('icon')->options(Category::ICONS)->default('shield')->required()->selectablePlaceholder(false),
            Toggle::make('is_active')->label('Show in shop')->default(true)->inline(false),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('sort_order')
            ->reorderable('sort_order')
            ->columns([
                TextColumn::make('name')->searchable()->wrap(),
                TextColumn::make('products_count')->counts('products')->label('Products'),
                ToggleColumn::make('is_active')->label('In shop'),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make()->before(function (DeleteAction $action, Category $record) {
                    if ($record->products()->doesntExist()) {
                        return;
                    }

                    Notification::make()->danger()->title('This category still has products')
                        ->body('Move or delete its products first, or switch it off to hide it.')->send();
                    $action->cancel();
                }),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => Pages\ManageCategories::route('/')];
    }
}
