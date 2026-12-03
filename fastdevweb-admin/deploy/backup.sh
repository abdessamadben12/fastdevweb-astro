#!/usr/bin/env bash
# Daily backup: MySQL dump + uploaded images, kept 14 days.
# Copy the backups off the server too (rclone to Google Drive / S3, or scp to another machine):
# a backup on the same disk does not survive a lost server.
set -euo pipefail
APP=/var/www/fastdevweb-admin
DEST=${BACKUP_DIR:-/var/backups/fastdevweb-admin}
STAMP=$(date +%Y-%m-%d_%H%M)
mkdir -p "$DEST"

# Database settings are read from .env
get() { grep -E "^$1=" "$APP/.env" | head -1 | cut -d= -f2- | tr -d '"'; }
DB=$(get DB_DATABASE); USER=$(get DB_USERNAME); PASS=$(get DB_PASSWORD); HOST=$(get DB_HOST)

MYSQL_PWD="$PASS" mysqldump --single-transaction --routines --no-tablespaces -h "$HOST" -u "$USER" "$DB" | gzip > "$DEST/db_$STAMP.sql.gz"
tar -czf "$DEST/media_$STAMP.tar.gz" -C "$APP/storage/app" public

find "$DEST" -type f -mtime +14 -delete
echo "$(date) sauvegarde OK : $DEST/db_$STAMP.sql.gz"
# Restore: gunzip < db_XXXX.sql.gz | mysql -u USER -p DB  &&  tar -xzf media_XXXX.tar.gz -C storage/app
