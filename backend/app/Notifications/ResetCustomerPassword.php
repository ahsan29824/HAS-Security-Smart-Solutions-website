<?php

namespace App\Notifications;

use App\Support\Storefront;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ResetCustomerPassword extends Notification
{
    public function __construct(private readonly string $token) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $query = http_build_query(['token' => $this->token, 'email' => $notifiable->email]);

        return (new MailMessage)
            ->subject('Reset your HAS Security password')
            ->line('Use the button below to choose a new password. The link works for 60 minutes.')
            ->action('Choose a new password', Storefront::url('/reset-password?'.$query))
            ->line('If you did not ask for this, ignore this email. Your password stays the same.');
    }
}
