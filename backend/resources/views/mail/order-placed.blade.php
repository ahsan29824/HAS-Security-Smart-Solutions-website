<!doctype html>
<html lang="en">
<body style="font-family:Arial,sans-serif;color:#071226;font-size:15px;line-height:1.5">
<h1 style="font-size:20px">New order {{ $order->number }}</h1>
<p><strong>{{ $order->customer_name }}</strong><br>{{ $order->phone }}<br>{{ $order->address }}, {{ $order->city }}<br>{{ $order->payment_method->getLabel() }}</p>
<table cellpadding="8" style="border-collapse:collapse">
@foreach ($order->items as $item)
<tr style="border-bottom:1px solid #dde4ee"><td>{{ $item->product_name }}</td><td>x {{ $item->quantity }}</td><td align="right">Rs. {{ number_format($item->lineTotal()) }}</td></tr>
@endforeach
<tr><td colspan="2"><strong>Total</strong></td><td align="right"><strong>Rs. {{ number_format($order->total) }}</strong></td></tr>
</table>
@if ($order->customer_note)
<p style="white-space:pre-line;border-left:3px solid #D4AF37;padding-left:12px">{{ $order->customer_note }}</p>
@endif
<p><a href="{{ url('/admin/orders/'.$order->id.'/edit') }}">Open this order in the admin panel</a></p>
</body>
</html>
