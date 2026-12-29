<?php

namespace App\Filament\Resources\Inquiries;

use App\Enums\InquiryStatus;
use App\Models\Inquiry;
use App\Rules\PakistaniPhone;
use App\Support\Phone;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\SelectColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class InquiryResource extends Resource
{
    protected static ?string $model = Inquiry::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-envelope';

    protected static string|\UnitEnum|null $navigationGroup = 'Sales';

    protected static ?int $navigationSort = 2;

    public static function getNavigationBadge(): ?string
    {
        return ((string) Inquiry::where('status', InquiryStatus::New)->count()) ?: null;
    }

    public static function whatsappAction(): Action
    {
        return Action::make('whatsapp')->label('WhatsApp')->icon('heroicon-o-chat-bubble-left-right')->color('success')
            ->url(fn (Inquiry $record) => Phone::whatsappUrl($record->phone, "Assalam o Alaikum {$record->name}, this is HAS Security about your inquiry".($record->interest ? ": {$record->interest}." : '.')), shouldOpenInNewTab: true);
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(2)->components([
            TextInput::make('name')->required()->maxLength(120),
            TextInput::make('phone')->tel()->required()->rule(new PakistaniPhone)->dehydrateStateUsing(fn (?string $state) => Phone::normalize($state)),
            TextInput::make('email')->email()->maxLength(255),
            TextInput::make('area')->maxLength(120),
            TextInput::make('interest')->label('Interested in')->maxLength(180)->columnSpanFull(),
            Textarea::make('message')->label('What they need')->required()->rows(3)->maxLength(3000)->columnSpanFull(),
            Select::make('status')->options(InquiryStatus::class)->default(InquiryStatus::New)->required()->selectablePlaceholder(false),
            DatePicker::make('follow_up_on')->label('Call back on')->helperText('It shows on the dashboard from that day.'),
            Textarea::make('admin_note')->label('Private note')->rows(3)->maxLength(2000)->columnSpanFull()->helperText('Only you can see this. For example the price you gave.'),
        ]);
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->columns(2)->components([
            TextEntry::make('name'),
            TextEntry::make('phone')->url(fn (Inquiry $record) => "tel:{$record->phone}")->copyable(),
            TextEntry::make('email')->url(fn (Inquiry $record) => $record->email ? "mailto:{$record->email}" : null)->placeholder('Not given'),
            TextEntry::make('area')->placeholder('Not given'),
            TextEntry::make('interest')->placeholder('Not given'),
            TextEntry::make('created_at')->label('Received')->dateTime('d M Y, h:i A'),
            TextEntry::make('message')->columnSpanFull()->extraAttributes(['style' => 'white-space: pre-line']),
            TextEntry::make('status')->badge(),
            TextEntry::make('follow_up_on')->label('Call back on')->date('d M Y')->placeholder('Not set'),
            TextEntry::make('admin_note')->label('Private note')->placeholder('No note')->columnSpanFull()->extraAttributes(['style' => 'white-space: pre-line']),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('id', 'desc')
            ->columns([
                TextColumn::make('created_at')->label('Received')->dateTime('d M Y, h:i A')->sortable(),
                TextColumn::make('name')->searchable(['name', 'phone'])->description(fn (Inquiry $record) => $record->phone),
                TextColumn::make('interest')->label('Interested in')->placeholder('Not given')->wrap()->searchable(),
                TextColumn::make('area')->placeholder('Not given')->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('message')->limit(60)->wrap()->searchable(),
                SelectColumn::make('status')->options(InquiryStatus::class)->selectablePlaceholder(false),
                TextColumn::make('follow_up_on')->label('Call back')->date('d M Y')->placeholder('Not set')->sortable()
                    ->color(fn (Inquiry $record) => $record->isDue() ? 'danger' : null),
            ])
            ->filters([
                SelectFilter::make('status')->options(InquiryStatus::class)->multiple(),
                Filter::make('due')->label('Call back due')->toggle()->query(fn (Builder $query) => $query->due()),
            ])
            ->recordAction('view')
            ->recordActions([
                static::whatsappAction()->iconButton()->tooltip('WhatsApp'),
                ViewAction::make()->iconButton(),
                EditAction::make()->label('Update')->iconButton()->tooltip('Update'),
                DeleteAction::make()->iconButton(),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => Pages\ListInquiries::route('/')];
    }
}
