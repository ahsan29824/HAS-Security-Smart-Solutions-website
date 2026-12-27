<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class OrderPlaced extends Mailable
{
    public function __construct(public Order $order) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "New order {$this->order->number}: {$this->order->payment_method->getLabel()}",
            replyTo: $this->order->email ? [new Address($this->order->email, $this->order->customer_name)] : [],
        );
    }

    public function content(): Content
    {
        return new Content(view: 'mail.order-placed');
    }
}
