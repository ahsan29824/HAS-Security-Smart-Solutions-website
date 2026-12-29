<?php

namespace App\Models;

use App\Enums\InquiryStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'phone', 'email', 'interest', 'area', 'message', 'status', 'follow_up_on', 'admin_note'])]
class Inquiry extends Model
{
    protected $attributes = ['status' => 'new'];

    /** Open inquiries the owner planned to call back by today. */
    public function scopeDue(Builder $query): void
    {
        $query->whereNotIn('status', InquiryStatus::CLOSED)->whereDate('follow_up_on', '<=', today());
    }

    public function isDue(): bool
    {
        return $this->follow_up_on?->lte(today()) && ! in_array($this->status, InquiryStatus::CLOSED, true);
    }

    protected function casts(): array
    {
        return ['status' => InquiryStatus::class, 'follow_up_on' => 'date'];
    }
}
