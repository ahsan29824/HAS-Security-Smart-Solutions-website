<?php

namespace App\Providers;

use App\Support\PatientMySqlConnector;
use App\Support\Phone;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Middleware\TrustProxies;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind('db.connector.mysql', PatientMySqlConnector::class);
    }

    public function boot(): void
    {
        Model::preventLazyLoading(! $this->app->isProduction());
        TrustProxies::at(config('app.trusted_proxies'));

        if (str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }

        RateLimiter::for('forms', fn (Request $request) => Limit::perMinute(8)->by($request->ip()));

        RateLimiter::for('auth', fn (Request $request) => [
            Limit::perMinute(20)->by('ip:'.$request->ip()),
            Limit::perMinute(6)->by('login:'.$this->loginKey($request).'|'.$request->ip()),
        ]);
    }

    private function loginKey(Request $request): string
    {
        $login = $request->input('login') ?? $request->input('email');
        $login = is_string($login) ? strtolower(trim($login)) : '';

        return str_contains($login, '@') ? $login : Phone::normalize($login);
    }
}
