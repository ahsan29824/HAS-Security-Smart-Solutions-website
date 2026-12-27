<?php

namespace App\Console\Commands;

use App\Http\Controllers\AdminSetupController;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class AdminSetupLink extends Command
{
    protected $signature = 'admin:link {email}';

    protected $description = 'Print a private link, valid for 24 hours, to set the password of the first admin';

    public function handle(): int
    {
        if (User::where('is_admin', true)->exists()) {
            $this->error('An admin already exists. Use admin:create to set a new password.');

            return self::FAILURE;
        }

        $token = Str::random(40);
        Cache::put(AdminSetupController::cacheKey($token), $this->argument('email'), now()->addDay());
        $this->line(route('admin.setup', $token));

        return self::SUCCESS;
    }
}
