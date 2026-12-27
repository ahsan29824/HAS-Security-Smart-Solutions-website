<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\InquiryReceived;
use App\Models\Inquiry;
use App\Rules\PakistaniPhone;
use App\Support\Phone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class InquiryController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', new PakistaniPhone],
            'email' => ['nullable', 'email', 'max:255'],
            'interest' => ['nullable', 'string', 'max:180'],
            'area' => ['nullable', 'string', 'max:120'],
            'message' => ['required', 'string', 'max:3000'],
        ], [
            'name.required' => 'Enter your name.',
            'message.required' => 'Tell us what you need.',
        ]);

        // Hidden field that only bots fill in. They get a normal answer and nothing is stored.
        if ($request->filled('website')) {
            return response()->json(['message' => 'Received'], 201);
        }

        $inquiry = Inquiry::create([...$data, 'phone' => Phone::normalize($data['phone'])]);

        defer(fn () => Mail::to(config('app.notify_email'))->send(new InquiryReceived($inquiry)));

        return response()->json(['message' => 'Received'], 201);
    }
}
