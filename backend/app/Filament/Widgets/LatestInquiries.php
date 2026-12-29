<?php

namespace App\Filament\Widgets;

use App\Enums\InquiryStatus;
use App\Filament\Resources\Inquiries\InquiryResource;
use App\Models\Inquiry;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;
use Illuminate\Database\Eloquent\Builder;

class LatestInquiries extends TableWidget
{
    protected static ?int $sort = 2;

    protected int|string|array $columnSpan = 'full';

    public function table(Table $table): Table
    {
        return $table
            ->heading('Inquiries to answer')
            ->description('New ones and the ones you planned to call back by today')
            // Grouped, because "new or due" must not spill into anything the table adds.
            ->query(fn () => Inquiry::query()
                ->where(fn (Builder $query) => $query->where('status', InquiryStatus::New)->orWhere(fn (Builder $due) => $due->due()))
                ->latest('id')->limit(8))
            ->paginated(false)
            ->emptyStateHeading('Nothing to answer')
            ->emptyStateDescription('New inquiries from the website show up here.')
            ->recordUrl(fn () => InquiryResource::getUrl())
            ->columns([
                TextColumn::make('name')->description(fn (Inquiry $record) => $record->phone),
                TextColumn::make('interest')->label('Interested in')->placeholder('Not given')->wrap(),
                TextColumn::make('status')->badge(),
                TextColumn::make('follow_up_on')->label('Call back')->date('d M Y')->placeholder('Not set')
                    ->color(fn (Inquiry $record) => $record->isDue() ? 'danger' : null),
                TextColumn::make('created_at')->label('Received')->since(),
            ])
            ->recordActions([InquiryResource::whatsappAction()->iconButton()->tooltip('WhatsApp')]);
    }
}
