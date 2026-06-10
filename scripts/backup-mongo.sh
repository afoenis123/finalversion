#!/usr/bin/env bash
# Daily MongoDB backup of the Diwans Wrapping Studio database.
# Stores compressed dumps in ./backups/ and keeps the latest 14 days.
# Usage:
#   bash scripts/backup-mongo.sh
# Schedule via cron:
#   0 3 * * *   cd /var/www/diwans && bash scripts/backup-mongo.sh >> backups/cron.log 2>&1
set -euo pipefail

cd "$(dirname "$0")/.."
mkdir -p backups

STAMP=$(date +%Y%m%d-%H%M%S)
OUT="backups/mongo-${STAMP}.archive.gz"

DB_NAME="${DB_NAME:-diwans_wrapping}"

if docker compose ps mongo --status running >/dev/null 2>&1; then
    docker compose exec -T mongo mongodump --archive --gzip --db "${DB_NAME}" > "$OUT"
else
    # Bare-metal mongo on host
    mongodump --archive="$OUT" --gzip --db "${DB_NAME}"
fi

# Rotate: keep last 14
ls -1t backups/mongo-*.archive.gz 2>/dev/null | tail -n +15 | xargs -r rm

echo "Backup OK -> $OUT  ($(du -h "$OUT" | cut -f1))"
