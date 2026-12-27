<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Enums\PaymentMethod;
use App\Mail\OrderUpdate;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

#[Fillable([
    'checkout_key', 'customer_name', 'phone', 'email', 'address', 'city', 'payment_method', 'status',
    'customer_note', 'admin_note', 'total',
])]
class Order extends Model
{
    protected $attributes = ['status' => 'pending'];

    protected static function booted(): void
    {
        static::creating(fn (self $order) => $order->public_token = Str::random(40));
        static::created(fn (self $order) => $order->forceFill(['number' => 'HAS-'.(1000 + $order->id)])->saveQuietly());
        static::updated(function (self $order) {
            if ($order->wasChanged('status') && $order->status !== OrderStatus::Pending) {
                $order->notifyCustomer();
            }
        });
    }

    /** Email the customer about the current status. Does nothing when no email is known. */
    public function notifyCustomer(): void
    {
        $email = $this->email ?: $this->loadMissing('user')->user?->email;

        if ($email) {
            defer(fn () => Mail::to($email)->send(new OrderUpdate($this->loadMissing('items'))));
        }
    }

    /** Orders that count as sales. */
    public function scopeSales(Builder $query): void
    {
        $query->whereNot('status', OrderStatus::Cancelled)->whereNot('payment_method', PaymentMethod::Quote);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    protected function casts(): array
    {
        return [
            'status' => OrderStatus::class,
            'payment_method' => PaymentMethod::class,
            'total' => 'integer',
        ];
    }
}
