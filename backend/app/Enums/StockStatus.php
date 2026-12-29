<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum StockStatus: string implements HasColor, HasLabel
{
    case InStock = 'in_stock';
    case OnOrder = 'on_order';
    case OutOfStock = 'out_of_stock';

    public function getLabel(): string
    {
        return match ($this) {
            self::InStock => 'In stock',
            self::OnOrder => 'Available on order',
            self::OutOfStock => 'Out of stock',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::InStock => 'success',
            self::OnOrder => 'warning',
            self::OutOfStock => 'danger',
        };
    }
}
