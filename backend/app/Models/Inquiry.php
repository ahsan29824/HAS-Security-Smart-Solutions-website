<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'phone', 'email', 'interest', 'area', 'message', 'is_handled'])]
class Inquiry extends Model
{
    protected function casts(): array
    {
        return ['is_handled' => 'boolean'];
    }
}
