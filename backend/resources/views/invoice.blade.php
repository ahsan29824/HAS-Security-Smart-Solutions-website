@php($title = $order->payment_method === App\Enums\PaymentMethod::Quote ? 'Quote request' : 'Invoice')
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{{ $title }} {{ $order->number }}</title>
<style>
@page { size: A4; margin: 16mm; }
* { box-sizing: border-box; }
body { margin: 0; background: #e9eff6; color: #071226; font: 15px/1.5 Arial, sans-serif; }
main { max-width: 50rem; margin: 1.5rem auto; padding: 3rem; background: #fff; }
header, .two { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1.5rem; }
header { padding-bottom: 1.5rem; border-bottom: 4px solid #f5c542; }
svg { display: block; height: 3.4rem; }
h1 { margin: 0; font-size: 1.9rem; line-height: 1.1; }
h2 { margin: 0 0 .25rem; font-size: 1rem; }
p { margin: 0; }
.two { margin: 1.75rem 0; }
.two > div { max-width: 24rem; }
.right { text-align: right; }
.soft { color: #4a5b73; }
table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
th { background: #0b192c; color: #fff; font-weight: 600; text-align: left; }
th, td { padding: .65rem .75rem; }
td { border-bottom: 1px solid #dbe3ee; }
tr { break-inside: avoid; }
.total td { border: 0; font-size: 1.2rem; font-weight: 700; }
footer { margin-top: 2.5rem; padding-top: 1rem; border-top: 1px solid #dbe3ee; }
.print { display: block; margin: 1.5rem auto 0; padding: .8rem 1.6rem; border: 0; border-radius: .4rem; background: #0b192c; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
@media (max-width: 40rem) { main { padding: 1.25rem; margin: 1rem 0; } .right { text-align: left; } td.right, th.right { text-align: right; } }
@media print { body { background: #fff; } main { margin: 0; padding: 0; max-width: none; } .print { display: none; } th { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
</style>
</head>
<body>
<button class="print" type="button" onclick="window.print()">Print or save as PDF</button>
<main>
<header>
<div>
<svg viewBox="4 2 298 124" role="img" aria-label="HAS">
<path d="M8 60 94 5l68 44h-20L94 18z" fill="#dba520"/><path d="M121 6h15v25l-15-10z" fill="#dba520"/>
<path d="M44 48l18-11v33h32V50h18v54H94V86H62v18H44z" fill="#0b192c"/><path d="M150 50h20l34 54h-21l-23-38-23 38h-21z" fill="#0b192c"/>
<path d="M288 50l-5 13h-44c-6 0-6 8 0 8h24c26 0 24 33-2 33h-53l5-13h45c7 0 7-8 0-8h-23c-26 0-25-33 2-33z" fill="#0b192c"/>
<path d="M14 100c34 24 102 16 154-9 46-22 88-25 132-19-50 4-82 15-122 34-56 26-134 26-164-6z" fill="#dba520" stroke="#fff" stroke-width="5"/>
</svg>
<p><strong>HAS Security Smart Solutions</strong></p>
<p class="soft">Karachi, Pakistan<br>0371-2456183<br>{{ config('app.notify_email') }}</p>
</div>
<div class="right">
<h1>{{ $title }}</h1>
<p><strong>{{ $order->number }}</strong></p>
<p class="soft">{{ $order->created_at->format('d F Y') }}</p>
</div>
</header>
<div class="two">
<div><h2>Customer</h2><p>{{ $order->customer_name }}<br>{{ $order->phone }}<br>{{ $order->address }}, {{ $order->city }}</p></div>
<div class="right"><h2>Payment</h2><p>{{ $order->payment_method->getLabel() }}</p></div>
</div>
<table>
<thead><tr><th>Product</th><th class="right">Price</th><th class="right">Quantity</th><th class="right">Amount</th></tr></thead>
<tbody>
@foreach ($order->items as $item)
<tr><td>{{ $item->product_name }}</td><td class="right">Rs. {{ number_format($item->unit_price) }}</td><td class="right">{{ $item->quantity }}</td><td class="right">Rs. {{ number_format($item->lineTotal()) }}</td></tr>
@endforeach
<tr class="total"><td colspan="3" class="right">Total</td><td class="right">Rs. {{ number_format($order->total) }}</td></tr>
</tbody>
</table>
<footer class="soft">Delivery and fitting charges are not included unless listed above. Thank you for choosing HAS Security.</footer>
</main>
</body>
</html>
