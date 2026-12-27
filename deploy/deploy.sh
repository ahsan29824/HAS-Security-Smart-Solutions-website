#!/usr/bin/env bash
# Run on the server after every upload of new code: sudo bash deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

cd backend
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
[ -L public/storage ] || php artisan storage:link
php artisan optimize
chown -R www-data:www-data storage bootstrap/cache
systemctl reload php8.3-fpm

# The build reads products from Laravel, so Laravel must be running by now.
cd ../frontend
npm ci
npm run build
chown -R www-data:www-data .next
systemctl restart has-storefront
echo "Done."
