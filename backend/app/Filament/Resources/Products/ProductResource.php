<?php

namespace App\Filament\Resources\Products;

use App\Enums\StockStatus;
use App\Models\Category;
use App\Models\Product;
use App\Support\Storefront;
use Filament\Actions\Action;
use Filament\Actions\BulkAction;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\SelectColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\TextInputColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class ProductResource extends Resource
{
    protected static ?string $model = Product::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-cube';

    protected static string|\UnitEnum|null $navigationGroup = 'Shop';

    protected static ?int $navigationSort = 1;

    protected static ?string $recordTitleAttribute = 'name';

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Group::make([
                Section::make('Product')->columns(2)->schema([
                    TextInput::make('name')->label('Title')->required()->maxLength(180)->columnSpanFull(),
                    Textarea::make('short_description')->rows(2)->maxLength(255)->columnSpanFull()
                        ->helperText('One line shown on the product card.'),
                    RichEditor::make('description')->label('Detailed description')->columnSpanFull()
                        ->toolbarButtons([['bold', 'italic', 'link'], ['h2', 'h3'], ['bulletList', 'orderedList'], ['undo', 'redo']]),
                ]),
                Section::make('Photos')->schema([
                    FileUpload::make('images')->hiddenLabel()->multiple()->reorderable()->appendFiles()->image()
                        ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                        ->disk('public')->directory('products')->visibility('public')->maxSize(4096)->maxFiles(10)->panelLayout('grid')
                        ->helperText('JPG, PNG or WebP, up to 4 MB each. The first photo is the main one. Drag to reorder.'),
                ]),
                Section::make('Specifications')->schema([
                    KeyValue::make('specifications')->hiddenLabel()->keyLabel('Name')->valueLabel('Value')
                        ->keyPlaceholder('Resolution')->valuePlaceholder('2MP')->addActionLabel('Add specification')->reorderable(),
                ]),
                Section::make('Google search')->collapsed()->schema([
                    TextInput::make('meta_title')->maxLength(180)->helperText('Leave empty to use the product title.'),
                    Textarea::make('meta_description')->rows(2)->maxLength(255)->helperText('Leave empty to use the short description.'),
                ]),
            ])->columnSpan(['lg' => 2]),
            Group::make([
                Section::make('Price and stock')->schema([
                    TextInput::make('price')->numeric()->integer()->minValue(1)->maxValue(100000000)->prefix('Rs.')
                        ->helperText('Leave empty to show "Price on request".'),
                    Select::make('stock_status')->options(StockStatus::class)->default(StockStatus::InStock)->required()->selectablePlaceholder(false),
                    TextInput::make('sku')->label('Model / SKU')->maxLength(60)->unique(ignoreRecord: true),
                ]),
                Section::make('Where it appears')->schema([
                    Select::make('category_id')->label('Category')->relationship('category', 'name')->required()->searchable()->preload(),
                    Select::make('brand_id')->label('Brand')->relationship('brand', 'name')->searchable()->preload()
                        ->createOptionForm([TextInput::make('name')->required()->maxLength(80)->unique('brands', 'name')]),
                    Toggle::make('is_active')->label('Show in shop')->default(true),
                    Toggle::make('is_featured')->label('Show on home page'),
                ]),
            ])->columnSpan(['lg' => 1]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->description('Change a price, stock or visibility right here in the list. It saves as soon as you leave the field.')
            ->defaultSort('id', 'desc')
            ->modifyQueryUsing(fn (Builder $query) => $query->with(['category', 'brand']))
            ->columns([
                ImageColumn::make('images')->label('')->disk('public')->limit(1)->imageSize(48),
                TextColumn::make('name')->label('Title')->grow()->searchable(['name', 'sku'])->sortable()->wrap()->description(fn (Product $record) => $record->sku),
                TextColumn::make('category.name')->sortable()->wrap()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('brand.name')->sortable()->placeholder('None')->toggleable(isToggledHiddenByDefault: true),
                TextInputColumn::make('price')->label('Price (Rs.)')->type('number')->width('9rem')->sortable()
                    ->rules(['nullable', 'integer', 'min:1', 'max:100000000'])
                    ->updateStateUsing(fn (Product $record, $state) => tap($record)->update(['price' => blank($state) ? null : (int) $state])->price),
                SelectColumn::make('stock_status')->label('Stock')->options(StockStatus::class)->selectablePlaceholder(false),
                ToggleColumn::make('is_active')->label('In shop'),
                ToggleColumn::make('is_featured')->label('Home page')->toggleable(),
            ])
            ->filters([
                SelectFilter::make('category')->relationship('category', 'name')->preload(),
                SelectFilter::make('brand')->relationship('brand', 'name')->preload(),
                SelectFilter::make('stock_status')->label('Stock')->options(StockStatus::class),
                TernaryFilter::make('is_active')->label('Shown in shop'),
                TernaryFilter::make('price')->label('Price filled in')->nullable(),
            ])
            ->recordActions([
                Action::make('view')->label('View')->icon('heroicon-o-eye')->iconButton()->color('gray')
                    ->visible(fn (Product $record) => $record->is_active)
                    ->url(fn (Product $record) => Storefront::url("product/{$record->slug}"), shouldOpenInNewTab: true),
                EditAction::make()->iconButton(),
                DeleteAction::make()->iconButton(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    BulkAction::make('hide')->label('Hide from shop')->icon('heroicon-o-eye-slash')
                        ->action(fn (Collection $records) => $records->each->update(['is_active' => false]))->deselectRecordsAfterCompletion(),
                    BulkAction::make('show')->label('Show in shop')->icon('heroicon-o-eye')
                        ->action(fn (Collection $records) => $records->each->update(['is_active' => true]))->deselectRecordsAfterCompletion(),
                    BulkAction::make('stock')->label('Change stock')->icon('heroicon-o-archive-box')
                        ->schema([Select::make('stock_status')->label('Stock')->options(StockStatus::class)->required()])
                        ->action(fn (Collection $records, array $data) => $records->each->update($data))->deselectRecordsAfterCompletion(),
                    BulkAction::make('category')->label('Move to category')->icon('heroicon-o-folder-arrow-down')
                        ->schema([Select::make('category_id')->label('Category')->options(fn () => Category::orderBy('sort_order')->pluck('name', 'id'))->required()->searchable()])
                        ->action(fn (Collection $records, array $data) => $records->each->update($data))->deselectRecordsAfterCompletion(),
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListProducts::route('/'),
            'create' => Pages\CreateProduct::route('/create'),
            'edit' => Pages\EditProduct::route('/{record}/edit'),
        ];
    }
}
