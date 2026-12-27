<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\View\View;

/** A page the owner can print or save as PDF. Only reachable from the admin panel. */
class InvoiceController extends Controller
{
    public function __invoke(Order $order): View
    {
        return view('invoice', ['order' => $order->load('items')]);
    }
}
