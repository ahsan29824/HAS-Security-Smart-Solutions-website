<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum PaymentMethod: string implements HasLabel
{
    case Cod = 'cod';
    case BankTransfer = 'bank_transfer';
    case Quote = 'quote';

    public function getLabel(): string
    {
        return match ($this) {
            self::Cod => 'Cash on delivery',
            self::BankTransfer => 'Bank transfer',
            self::Quote => 'Installation quote request',
        };
    }
}
