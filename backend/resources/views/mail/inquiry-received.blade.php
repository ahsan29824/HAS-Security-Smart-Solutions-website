<!doctype html>
<html lang="en">
<body style="font-family:Arial,sans-serif;color:#071226;font-size:15px;line-height:1.5">
<h1 style="font-size:20px">New website enquiry</h1>
<table cellpadding="6" style="border-collapse:collapse">
@foreach (['Name' => $inquiry->name, 'Phone' => $inquiry->phone, 'Email' => $inquiry->email, 'Interested in' => $inquiry->interest, 'Area' => $inquiry->area] as $label => $value)
@if ($value)
<tr><td style="color:#5b6b82">{{ $label }}</td><td><strong>{{ $value }}</strong></td></tr>
@endif
@endforeach
</table>
<p style="white-space:pre-line;border-left:3px solid #D4AF37;padding-left:12px">{{ $inquiry->message }}</p>
<p><a href="{{ url('/admin/inquiries') }}">Open enquiries in the admin panel</a></p>
</body>
</html>
