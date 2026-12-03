#!/usr/bin/env bash
# ---------------------------------------------------------------------------------------------
# Installation of the FastDevWeb admin on a new VPS (Ubuntu 24.04), in one command:
#
#   sudo bash install-vps.sh admin.fastdevweb.com vous@fastdevweb.com https://github.com/<vous>/fastdevweb-admin.git
#
#   1st argument : domain of the admin (its DNS A record must already point to this server)
#   2nd argument : your email (HTTPS certificate + first admin account)
#   3rd argument : Git repository of the admin (private repo: use a URL with a token, or leave
#                  empty if the code is already in /var/www/fastdevweb-admin)
#
# Installs Nginx, PHP 8.3, MySQL 8, Node 22, Composer, Supervisor, Certbot, the firewall,
# creates the database, configures .env, imports the 17 articles, enables HTTPS, the queue
# worker, the scheduler and the daily backup. Run it once; for updates use deploy/update.sh.
# ---------------------------------------------------------------------------------------------
set -euo pipefail

DOMAIN=${1:?Usage: sudo bash install-vps.sh admin.fastdevweb.com vous@fastdevweb.com [repo-url]}
EMAIL=${2:?Indiquez votre email (certificat HTTPS et compte admin)}
REPO=${3:-}
APP=/var/www/fastdevweb-admin
DB=fastdevweb_admin
DB_USER=fastdevweb

[ "$(id -u)" -eq 0 ] || { echo "Lancez ce script avec sudo."; exit 1; }
step() { echo; echo "==> $*"; }

step "Vérification du DNS de $DOMAIN"
SERVER_IP=$(curl -fsS --max-time 10 https://api.ipify.org || true)
DNS_IP=$(getent ahostsv4 "$DOMAIN" | awk 'NR==1{print $1}' || true)
if [ -z "$DNS_IP" ]; then
  echo "Le domaine $DOMAIN ne pointe nulle part. Créez l'enregistrement DNS A « admin » vers $SERVER_IP, attendez quelques minutes, puis relancez."
  exit 1
elif [ -n "$SERVER_IP" ] && [ "$DNS_IP" != "$SERVER_IP" ]; then
  echo "Attention : $DOMAIN pointe vers $DNS_IP, ce serveur est $SERVER_IP (normal seulement si le proxy Cloudflare est activé)."
fi

step "Paquets système (Nginx, PHP 8.3, MySQL, Supervisor, Certbot)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q nginx mysql-server supervisor git unzip curl ufw certbot python3-certbot-nginx \
  php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl php8.3-gd \
  php8.3-intl php8.3-zip php8.3-bcmath composer

step "Node.js 22 (compilation de l'interface)"
if ! command -v node >/dev/null || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y -q nodejs
fi

step "Pare-feu : SSH, HTTP et HTTPS seulement"
ufw allow OpenSSH >/dev/null
ufw allow 'Nginx Full' >/dev/null
ufw --force enable >/dev/null

step "PHP : envoi d'images jusqu'à 10 Mo"
for ini in /etc/php/8.3/fpm/php.ini /etc/php/8.3/cli/php.ini; do
  sed -i 's/^upload_max_filesize.*/upload_max_filesize = 10M/; s/^post_max_size.*/post_max_size = 12M/' "$ini"
done
systemctl restart php8.3-fpm

step "Base MySQL (accessible uniquement depuis le serveur)"
DB_PASS=$(openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c 28)
mysql -e "CREATE DATABASE IF NOT EXISTS \`$DB\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -e "CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASS';"
mysql -e "ALTER USER '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASS'; GRANT ALL ON \`$DB\`.* TO '$DB_USER'@'localhost'; FLUSH PRIVILEGES;"

step "Code de l'admin"
if [ -n "$REPO" ] && [ ! -d "$APP/.git" ]; then
  git clone "$REPO" "$APP"
fi
[ -f "$APP/artisan" ] || { echo "Code introuvable dans $APP : donnez l'URL du dépôt ou copiez le projet (scp/WinSCP)."; exit 1; }
cd "$APP"

step "Dépendances PHP et compilation de l'interface"
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader --no-interaction
npm ci --no-audit --no-fund
npm run build

step "Fichier .env"
[ -f .env ] || cp .env.example .env
setenv() { if grep -q "^$1=" .env; then sed -i "s#^$1=.*#$1=$2#" .env; else echo "$1=$2" >> .env; fi; }
setenv APP_ENV production
setenv APP_DEBUG false
setenv APP_URL "https://$DOMAIN"
setenv DB_CONNECTION mysql
setenv DB_HOST 127.0.0.1
setenv DB_DATABASE "$DB"
setenv DB_USERNAME "$DB_USER"
setenv DB_PASSWORD "$DB_PASS"
setenv REQUIRE_ADMIN_2FA true
grep -q "^APP_KEY=base64" .env || php artisan key:generate --force

step "Tables, 17 articles, plan de mots-clés"
php artisan migrate --force
php artisan storage:link || true
php artisan blog:import
php artisan db:seed --force

step "Droits des fichiers"
chown -R www-data:www-data "$APP"
chmod -R ug+rwX storage bootstrap/cache

step "Nginx + HTTPS ($DOMAIN)"
sed "s#server_name admin.fastdevweb.com;#server_name $DOMAIN;#" deploy/nginx.conf > /etc/nginx/sites-available/fastdevweb-admin
ln -sf /etc/nginx/sites-available/fastdevweb-admin /etc/nginx/sites-enabled/fastdevweb-admin
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
certbot --nginx -d "$DOMAIN" -m "$EMAIL" --agree-tos --non-interactive --redirect

step "File d'attente (Supervisor), tâches planifiées et sauvegarde quotidienne"
cp deploy/supervisor.conf /etc/supervisor/conf.d/fastdevweb-admin.conf
supervisorctl reread && supervisorctl update
chmod +x deploy/backup.sh deploy/update.sh
mkdir -p /var/backups/fastdevweb-admin && chown www-data:www-data /var/backups/fastdevweb-admin
crontab -u www-data deploy/crontab

step "Caches de production"
sudo -u www-data php artisan config:cache
sudo -u www-data php artisan route:cache
sudo -u www-data php artisan view:cache

step "Votre compte administrateur ($EMAIL)"
sudo -u www-data php artisan admin:create "$EMAIL" --name="Admin"

cat <<EOF

Installation terminée : https://$DOMAIN
- Connectez-vous, activez la double authentification (obligatoire pour les administrateurs).
- Paramètres : jeton GitHub, clé Search Console, puis « Créer le jeton » de lecture pour le site.
- Mot de passe MySQL : enregistré dans $APP/.env (DB_PASSWORD).
- Mise à jour du code plus tard : sudo bash $APP/deploy/update.sh
EOF
