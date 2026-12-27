<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\URL;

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

        $this->line(rtrim(config('app.url'), '/').URL::temporarySignedRoute('admin.setup', now()->addDay(), ['email' => $this->argument('email')], absolute: false));

        return self::SUCCESS;
    }
}
