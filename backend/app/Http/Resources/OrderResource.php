<?php

namespace App\Http\Resources;

use App\Enums\PaymentMethod;
use App\Models\Order;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Order */
class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'number' => $this->number,
            'token' => $this->public_token,
            'status' => $this->status->value,
            'payment_method' => $this->payment_method->value,
            'payment_label' => $this->payment_method->getLabel(),
            'customer_name' => $this->customer_name,
            'phone' => $this->phone,
            'address' => $this->address,
            'city' => $this->city,
            'total' => $this->total,
            'created_at' => $this->created_at,
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'name' => $item->product_name,
                'unit_price' => $item->unit_price,
                'quantity' => $item->quantity,
                'line_total' => $item->lineTotal(),
            ])),
            'bank_details' => $this->when(
                $this->payment_method === PaymentMethod::BankTransfer,
                fn () => Setting::get('bank_details'),
            ),
        ];
    }
}
