<?php

namespace App\Filament\Pages;

use App\Models\Setting;
use App\Support\Storefront;
use Filament\Actions\Action;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Actions;
use Filament\Schemas\Components\EmbeddedSchema;
use Filament\Schemas\Components\Form;
use Filament\Schemas\Schema;

class ShopSettings extends Page
{
    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-cog-6-tooth';

    protected static string|\UnitEnum|null $navigationGroup = 'Shop';

    protected static ?int $navigationSort = 4;

    protected static ?string $title = 'Settings';

    /** @var array<string, mixed>|null */
    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill(['show_prices' => Setting::showsPrices(), 'bank_details' => Setting::get('bank_details')]);
    }

    public function form(Schema $schema): Schema
    {
        return $schema->statePath('data')->components([
            Toggle::make('show_prices')->label('Show prices in the shop')
                ->helperText('Off: customers see "Inquire now" on every product and cannot order online. Your prices stay saved here. On: prices, cart and checkout come back.'),
            Textarea::make('bank_details')->label('Bank account details')->rows(6)->maxLength(1000)
                ->helperText('Shown to customers after they place a bank transfer order. Leave empty to share it by phone.'),
        ]);
    }

    public function content(Schema $schema): Schema
    {
        return $schema->components([
            Form::make([EmbeddedSchema::make('form')])->id('form')->livewireSubmitHandler('save')->footer([
                Actions::make([Action::make('save')->label('Save settings')->submit('save')]),
            ]),
        ]);
    }

    public function save(): void
    {
        $data = $this->form->getState();
        Setting::put('show_prices', $data['show_prices'] ? '1' : '0');
        Setting::put('bank_details', $data['bank_details'] ?? null);
        Storefront::refresh();
        Notification::make()->success()->title('Settings saved')->send();
    }
}
