<?php

namespace App\Http\Requests;

use App\Enums\PaymentMethod;
use App\Rules\PakistaniPhone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PlaceOrderRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'checkout_key' => ['required', 'uuid'],
            'customer_name' => ['required', 'string', 'max:120'],
            'phone' => ['required', new PakistaniPhone],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['required', 'string', 'max:500'],
            'city' => ['required', 'string', 'max:80'],
            'payment_method' => ['required', Rule::enum(PaymentMethod::class)],
            'customer_note' => ['nullable', 'string', 'max:2000'],
            // The total the customer saw. If a price has changed since, they are asked to check again.
            'expected_total' => ['required', 'integer', 'min:0'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.product_id' => ['required', 'integer', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'between:1,99'],
        ];
    }

    public function messages(): array
    {
        return [
            'customer_name.required' => 'Enter your full name.',
            'address.required' => 'Enter the delivery or installation address.',
            'city.required' => 'Enter your city or area.',
            'items.required' => 'Your cart is empty.',
        ];
    }
}
