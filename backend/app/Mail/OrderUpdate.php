<?php

namespace App\Mail;

use App\Enums\OrderStatus;
use App\Enums\PaymentMethod;
use App\Models\Order;
use App\Models\Setting;
use App\Support\Storefront;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** Tells the customer that the order arrived, and later that its status changed. */
class OrderUpdate extends Mailable
{
    public function __construct(public Order $order) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "{$this->headline()}: {$this->order->number}",
            replyTo: [new Address(config('app.notify_email'), 'HAS Security')],
        );
    }

    public function content(): Content
    {
        return new Content(view: 'mail.order-update', with: [
            'headline' => $this->headline(),
            'text' => $this->details(),
            'link' => Storefront::url("order/{$this->order->public_token}"),
            'bankDetails' => $this->order->payment_method === PaymentMethod::BankTransfer && $this->order->status === OrderStatus::Pending
                ? Setting::get('bank_details') : null,
        ]);
    }

    private function headline(): string
    {
        return match ($this->order->status) {
            OrderStatus::Pending => 'We received your order',
            OrderStatus::Confirmed => 'Your order is confirmed',
            OrderStatus::Dispatched => 'Your order is on its way',
            OrderStatus::Completed => 'Your order is complete',
            OrderStatus::Cancelled => 'Your order was cancelled',
        };
    }

    private function details(): string
    {
        return match ($this->order->status) {
            OrderStatus::Pending => 'We will call you soon to confirm the details and the delivery charges.',
            OrderStatus::Confirmed => 'We are getting it ready and will tell you when it leaves.',
            OrderStatus::Dispatched => 'Please keep your phone on, so our team can reach you.',
            OrderStatus::Completed => 'Thank you for choosing HAS Security. Call us any time if something needs attention.',
            OrderStatus::Cancelled => 'If this is a mistake, call us and we will put it right.',
        };
    }
}
