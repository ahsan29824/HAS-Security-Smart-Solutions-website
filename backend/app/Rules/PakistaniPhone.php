<?php

namespace App\Rules;

use App\Support\Phone;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class PakistaniPhone implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! preg_match('/^0\d{9,10}$/', Phone::normalize($value))) {
            $fail('Enter a Pakistani phone number, for example 0300 1234567.');
        }
    }
}
