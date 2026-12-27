<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

/** The owner opens a private link once and picks the password for the first admin account. */
class AdminSetupController extends Controller
{
    public function show(Request $request)
    {
        $this->onlyWithoutAdmin();

        return response()
            ->view('admin-setup', ['email' => $request->query('email')])
            ->withHeaders(['Cache-Control' => 'no-store', 'Referrer-Policy' => 'no-referrer', 'X-Frame-Options' => 'DENY', 'X-Robots-Tag' => 'noindex']);
    }

    public function store(Request $request)
    {
        $this->onlyWithoutAdmin();
        $data = $request->validate(['password' => ['required', 'string', 'min:10', 'max:72', 'confirmed']]);

        // The email comes from the signed link, so nobody can change it in the form.
        $user = User::firstOrNew(['email' => $request->query('email')]);
        abort_if($user->exists, 409, 'This email already belongs to a customer account.');
        $user->fill(['name' => 'HAS Admin', 'password' => $data['password']])->forceFill(['is_admin' => true])->save();

        return redirect('/admin/login');
    }

    private function onlyWithoutAdmin(): void
    {
        abort_if(User::where('is_admin', true)->exists(), 404);
    }
}
