<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Rules\PakistaniPhone;
use App\Support\Phone;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $this->normalizePhone($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255', 'unique:users'],
            'phone' => ['required', new PakistaniPhone, 'unique:users'],
            'password' => $this->passwordRules(),
        ], [
            'email.unique' => 'This email already has an account. Log in instead.',
            'phone.unique' => 'This phone number already has an account. Log in instead.',
        ]);

        try {
            $user = User::create($data);
        } catch (UniqueConstraintViolationException) {
            // A double click: the other request created the account a moment ago.
            throw ValidationException::withMessages(['email' => 'This email or phone already has an account. Log in instead.']);
        }

        return $this->withToken($user, 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'login' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string'],
        ]);

        $user = str_contains($data['login'], '@')
            ? User::firstWhere('email', $data['login'])
            : User::firstWhere('phone', Phone::normalize($data['login']));

        // The owner signs in at /admin only, never through the shop.
        if (! $user || $user->is_admin || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['login' => 'That email or phone and password do not match.']);
        }

        return $this->withToken($user);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }

    public function me(Request $request)
    {
        return new UserResource($request->user());
    }

    public function update(Request $request)
    {
        $this->normalizePhone($request);

        $request->user()->update($request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', new PakistaniPhone, Rule::unique('users')->ignore($request->user())],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:80'],
        ]));

        return new UserResource($request->user());
    }

    public function forgotPassword(Request $request)
    {
        $data = $request->validate(['email' => ['required', 'email']]);

        defer(fn () => Password::sendResetLink([...$data, 'is_admin' => false]));

        // Same answer whether or not the account exists.
        return response()->json(['message' => 'If this email has an account, a reset link is on its way.']);
    }

    public function resetPassword(Request $request)
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => $this->passwordRules(),
        ]);

        $status = Password::reset([...$data, 'is_admin' => false], function (User $user, string $password) {
            $user->forceFill(['password' => $password])->save();
            $user->tokens()->delete();
        });

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['password' => 'This reset link has expired. Request a new one.']);
        }

        return response()->json(['message' => 'Password changed. You can log in now.']);
    }

    private function withToken(User $user, int $status = 200)
    {
        return response()->json([
            'data' => new UserResource($user),
            'token' => $user->createToken('storefront')->plainTextToken,
        ], $status);
    }

    /**
     * Bcrypt reads 72 characters at most and refuses a null byte.
     *
     * @return array<int, mixed>
     */
    private function passwordRules(): array
    {
        return ['required', 'string', 'confirmed', PasswordRule::min(8)->max(72), 'not_regex:/\x00/'];
    }

    private function normalizePhone(Request $request): void
    {
        if (is_string($request->input('phone'))) {
            $request->merge(['phone' => Phone::normalize($request->input('phone'))]);
        }
    }
}
