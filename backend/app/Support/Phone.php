<?php

namespace App\Support;

/** Pakistani numbers are stored one way (03XXXXXXXXX) so login and lookups always match. */
class Phone
{
    public static function normalize(?string $value): string
    {
        $digits = preg_replace('/\D+/', '', (string) $value);
        $digits = preg_replace('/^(00)?92(?=\d{9,10}$)/', '0', $digits);

        return preg_match('/^3\d{9}$/', $digits) ? "0{$digits}" : $digits;
    }

    /** Opens a WhatsApp chat with the message already typed. */
    public static function whatsappUrl(string $phone, string $message): string
    {
        return 'https://wa.me/'.preg_replace('/^0/', '92', $phone).'?text='.rawurlencode($message);
    }
}
