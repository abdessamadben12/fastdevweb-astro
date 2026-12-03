#!/usr/bin/env bash
# Update of the admin after a change of the code: sudo bash /var/www/fastdevweb-admin/deploy/update.sh
set -euo pipefail
APP=/var/www/fastdevweb-admin
cd "$APP"

sudo -u www-data php artisan down --retry=30 || true
git pull --ff-only
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader --no-interaction
npm ci --no-audit --no-fund && npm run build
chown -R www-data:www-data "$APP"
sudo -u www-data php artisan migrate --force
sudo -u www-data php artisan config:cache
sudo -u www-data php artisan route:cache
sudo -u www-data php artisan view:cache
sudo -u www-data php artisan queue:restart
sudo -u www-data php artisan up
echo "Admin à jour."
