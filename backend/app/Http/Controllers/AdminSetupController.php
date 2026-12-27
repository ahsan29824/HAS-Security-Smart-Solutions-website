<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

/** The owner opens a private link once and picks the password for the first admin account. */
class AdminSetupController extends Controller
{
    public static function cacheKey(string $token): string
    {
        return 'admin-setup:'.hash('sha256', $token);
    }

    public function show(string $token)
    {
        $email = $this->emailFor($token);

        return response()
            ->view('admin-setup', ['email' => $email])
            ->withHeaders(['Cache-Control' => 'no-store', 'Referrer-Policy' => 'no-referrer', 'X-Frame-Options' => 'DENY', 'X-Robots-Tag' => 'noindex']);
    }

    public function store(Request $request, string $token)
    {
        $email = $this->emailFor($token);
        $data = $request->validate(['password' => ['required', 'string', 'min:10', 'max:72', 'confirmed']]);

        // The email is stored with the link, so nobody can change it in the form.
        $user = User::firstOrNew(['email' => $email]);
        abort_if($user->exists, 409, 'This email already belongs to a customer account.');
        $user->fill(['name' => 'HAS Admin', 'password' => $data['password']])->forceFill(['is_admin' => true])->save();
        Cache::forget(self::cacheKey($token));

        return redirect('/admin/login');
    }

    private function emailFor(string $token): string
    {
        $email = Cache::get(self::cacheKey($token));
        abort_if($email === null || User::where('is_admin', true)->exists(), 404);

        return $email;
    }
}
