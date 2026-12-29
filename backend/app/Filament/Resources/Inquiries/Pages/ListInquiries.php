<?php

namespace App\Filament\Resources\Inquiries\Pages;

use App\Filament\Resources\Inquiries\InquiryResource;
use App\Models\Inquiry;
use App\Support\Csv;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListInquiries extends ListRecords
{
    protected static string $resource = InquiryResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('export')->label('Download for Excel')->icon('heroicon-o-arrow-down-tray')->color('gray')
                ->action(fn () => Csv::download(
                    'inquiries',
                    ['Received', 'Name', 'Phone', 'Email', 'Area', 'Interested in', 'Message', 'Status', 'Call back on', 'Private note'],
                    // The dash stops Excel from dropping the first zero of the number.
                    $this->getFilteredSortedTableQuery()->lazy()->map(fn (Inquiry $inquiry) => [
                        $inquiry->created_at->format('Y-m-d H:i'), $inquiry->name, substr_replace($inquiry->phone, '-', 4, 0), $inquiry->email, $inquiry->area,
                        $inquiry->interest, $inquiry->message, $inquiry->status->getLabel(), $inquiry->follow_up_on?->toDateString(), $inquiry->admin_note,
                    ]),
                )),
            CreateAction::make()->label('Add inquiry')->modalDescription('For people who called or sent a WhatsApp message.'),
        ];
    }
}
