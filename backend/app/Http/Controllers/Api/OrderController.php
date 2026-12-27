<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PlaceOrderRequest;
use App\Http\Resources\OrderResource;
use App\Http\Resources\ProductResource;
use App\Mail\OrderPlaced;
use App\Models\Order;
use App\Models\Product;
use App\Support\Phone;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    /** Current name, price and stock for the products in a cart. */
    public function cart(Request $request)
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'max:50'],
            'ids.*' => ['integer'],
        ]);

        return ProductResource::collection(
            Product::visible()->with(['brand', 'category'])->whereKey($data['ids'])->get(),
        );
    }

    public function store(PlaceOrderRequest $request)
    {
        $data = $request->validated();

        if ($existing = Order::firstWhere('checkout_key', $data['checkout_key'])) {
            return new OrderResource($existing->load('items'));
        }

        try {
            $order = DB::transaction(fn () => $this->createOrder($request, $data));
        } catch (UniqueConstraintViolationException) {
            return new OrderResource(Order::where('checkout_key', $data['checkout_key'])->firstOrFail()->load('items'));
        }

        defer(fn () => Mail::to(config('app.notify_email'))->send(new OrderPlaced($order)));
        $order->notifyCustomer();

        return (new OrderResource($order))->response()->setStatusCode(201);
    }

    /** The token is a random 40-character string, so guests can follow their order without an account. */
    public function show(string $token)
    {
        return new OrderResource(Order::with('items')->where('public_token', $token)->firstOrFail());
    }

    public function mine(Request $request)
    {
        return OrderResource::collection($request->user()->orders()->with('items')->latest()->limit(100)->get());
    }

    private function createOrder(PlaceOrderRequest $request, array $data): Order
    {
        $quantities = collect($data['items'])->pluck('quantity', 'product_id');
        $products = Product::with('category')->whereKey($quantities->keys())->get()->filter->isPurchasable();

        if ($products->count() !== $quantities->count()) {
            throw ValidationException::withMessages([
                'items' => 'Some products in your cart are no longer available. Remove them and try again.',
            ]);
        }

        $total = $products->sum(fn (Product $p) => $p->price * $quantities[$p->id]);

        if ($total !== (int) $data['expected_total']) {
            throw ValidationException::withMessages([
                'expected_total' => 'A price in your cart has just changed. Check the new total, then place the order again.',
            ]);
        }

        $order = new Order([...$data, 'phone' => Phone::normalize($data['phone']), 'total' => $total]);
        $order->user()->associate($request->user('sanctum'));
        $order->save();

        $order->items()->createMany($products->map(fn (Product $p) => [
            'product_id' => $p->id,
            'product_name' => $p->name,
            'unit_price' => $p->price,
            'quantity' => $quantities[$p->id],
        ])->values());

        return $order->load('items');
    }
}
