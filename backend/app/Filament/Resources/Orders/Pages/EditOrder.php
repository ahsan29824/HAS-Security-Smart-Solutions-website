<?php

namespace App\Filament\Resources\Orders\Pages;

use App\Filament\Resources\Orders\OrderResource;
use Filament\Actions\Action;
use Filament\Resources\Pages\EditRecord;

class EditOrder extends EditRecord
{
    protected static string $resource = OrderResource::class;

    protected function getHeaderActions(): array
    {
        return [
            OrderResource::invoiceAction(),
            Action::make('whatsapp')->label('WhatsApp customer')->color('success')
                ->url(fn () => OrderResource::whatsappUrl($this->record), shouldOpenInNewTab: true),
        ];
    }
}
