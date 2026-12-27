<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

use function Laravel\Prompts\password;
use function Laravel\Prompts\text;

class CreateAdmin extends Command
{
    protected $signature = 'admin:create {--name=} {--email=} {--password=}';

    protected $description = 'Create the owner account for /admin, or set a new password for it';

    public function handle(): int
    {
        $data = [
            'name' => $this->option('name') ?? text('Name', required: true),
            'email' => $this->option('email') ?? text('Email', required: true),
            'password' => $this->option('password') ?? password('Password (at least 10 characters)', required: true),
        ];

        $validator = Validator::make($data, ['name' => 'required|max:120', 'email' => 'required|email', 'password' => 'required|min:10']);

        if ($validator->fails()) {
            $this->error($validator->errors()->first());

            return self::FAILURE;
        }

        $user = User::firstOrNew(['email' => $data['email']]);

        if ($user->exists && ! $user->is_admin) {
            $this->error('This email already belongs to a customer account. Use a different email.');

            return self::FAILURE;
        }

        $user->fill($data)->forceFill(['is_admin' => true])->save();
        $this->info('Admin ready. Log in at '.url('/admin'));

        return self::SUCCESS;
    }
}
