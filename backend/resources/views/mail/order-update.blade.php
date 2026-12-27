<!doctype html>
<html lang="en">
<body style="font-family:Arial,sans-serif;color:#071226;font-size:15px;line-height:1.5">
<h1 style="font-size:20px">{{ $headline }}</h1>
<p>Dear {{ $order->customer_name }},<br>{{ $text }}</p>
<p style="color:#5b6b82">Order <strong style="color:#071226">{{ $order->number }}</strong>, {{ $order->payment_method->getLabel() }}</p>
<table cellpadding="8" style="border-collapse:collapse">
@foreach ($order->items as $item)
<tr style="border-bottom:1px solid #dde4ee"><td>{{ $item->product_name }}</td><td>x {{ $item->quantity }}</td><td align="right">Rs. {{ number_format($item->lineTotal()) }}</td></tr>
@endforeach
<tr><td colspan="2"><strong>Total</strong></td><td align="right"><strong>Rs. {{ number_format($order->total) }}</strong></td></tr>
</table>
@if ($bankDetails)
<p><strong>Bank account</strong></p>
<p style="white-space:pre-line;border-left:3px solid #D4AF37;padding-left:12px">{{ $bankDetails }}</p>
@endif
<p><a href="{{ $link }}" style="display:inline-block;background:#0b192c;color:#ffffff;padding:11px 18px;border-radius:6px;text-decoration:none">See your order</a></p>
<p>HAS Security Smart Solutions, Karachi<br>Phone and WhatsApp: 0371-2456183</p>
</body>
</html>
