# Putting the website live

The website has two parts: the storefront (`frontend`, Next.js) and the admin panel with the database (`backend`, Laravel). Both run on one Ubuntu 24.04 VPS with 2 GB RAM or more. Basic shared hosting without Node.js is not enough.

| Address | Shows |
| --- | --- |
| `https://example.com` | Storefront |
| `https://api.example.com/admin` | Admin panel (`example.com/admin` also takes you there) |

Replace `example.com` everywhere below with your domain.

## 1. Domain

Add three DNS `A` records pointing to the VPS IP: `@`, `www` and `api`.

## 2. Server software

```bash
sudo apt update
sudo apt install -y nginx mysql-server composer certbot python3-certbot-nginx \
  php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-intl php8.3-gd php8.3-bcmath
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

In `/etc/php/8.3/fpm/php.ini` set `upload_max_filesize = 8M` and `post_max_size = 32M`.

## 3. Code and database

Upload the project to `/var/www/has-security`. Leave out `.local`, `node_modules`, `vendor`, `.next` and every `.env` file from your own computer.

```sql
CREATE DATABASE has_security CHARACTER SET utf8mb4;
CREATE USER 'has_app'@'localhost' IDENTIFIED BY 'a-long-password';
GRANT ALL ON has_security.* TO 'has_app'@'localhost';
```

## 4. Settings

`cp backend/.env.example backend/.env`, then change:

```ini
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.example.com
FRONTEND_URL=https://example.com
REVALIDATE_SECRET=     # output of: openssl rand -hex 32
DB_PORT=3306
DB_USERNAME=has_app
DB_PASSWORD=           # from step 3
SESSION_SECURE_COOKIE=true
LOG_LEVEL=warning
MAIL_MAILER=smtp
MAIL_USERNAME=hasanansarisolution@gmail.com
MAIL_PASSWORD=         # Gmail app password, 16 letters without spaces
```

The Gmail app password comes from Google Account > Security > 2-Step Verification > App passwords. Your normal Gmail password does not work. Until this is set, orders and enquiries are still saved in the admin panel but no email is sent.

`cp frontend/.env.example frontend/.env.production`, then change:

```ini
NEXT_PUBLIC_SITE_URL=https://example.com
BACKEND_PUBLIC_URL=https://api.example.com
API_URL=http://127.0.0.1:8080/api/v1
REVALIDATE_SECRET=     # the same value as in backend/.env
```

## 5. Start it

```bash
cd /var/www/has-security
sudo sed -i 's/example.com/YOUR-DOMAIN/g' deploy/nginx.conf
sudo cp deploy/nginx.conf /etc/nginx/sites-available/has-security
sudo ln -s /etc/nginx/sites-available/has-security /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo cp deploy/has-storefront.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable has-storefront
sudo nginx -t && sudo systemctl reload nginx

cd backend
sudo composer install --no-dev --no-interaction
sudo php artisan key:generate
sudo php artisan migrate --force
sudo php artisan db:seed --force      # starter products, only on an empty shop
sudo php artisan admin:create         # your admin login, choose a new password

cd ..
sudo bash deploy/deploy.sh
sudo certbot --nginx -d YOUR-DOMAIN -d www.YOUR-DOMAIN -d api.YOUR-DOMAIN
```

Certbot installs the SSL certificate and renews it by itself.

Daily clean-up of old logins and password links:

```bash
echo '* * * * * www-data cd /var/www/has-security/backend && php artisan schedule:run >/dev/null 2>&1' | sudo tee /etc/cron.d/has-security
```

## 6. Check

1. Place a test order and send the survey form. Both should appear in the admin panel and in the Gmail inbox. Use your own email in the order, and check that the customer email arrives too.
2. Change a price in the admin panel and refresh the product page.
3. In the admin panel, enter your bank account under Settings and check every sample price and specification.
4. Add `https://YOUR-DOMAIN/sitemap.xml` in Google Search Console.

## Later

- New code: upload it, then run `sudo bash deploy/deploy.sh`.
- Backup, daily: `mysqldump has_security` and the folder `backend/storage/app/public`. Keep a copy off the server.
- Forgot the admin password: run `php artisan admin:create` again with the same email.

## Photo sources

Product photos come from the shop's own posters, except four free photos from Unsplash (free for commercial use, no credit needed): manual call point (`photo-1713332854655-5add6fe8b9aa`), road barrier (`photo-1707948949601-197b6c818e16`), swing gate (`photo-1645005049035-c35644b627ba`) and control room (`photo-1708807472445-d33589e6b090`).
