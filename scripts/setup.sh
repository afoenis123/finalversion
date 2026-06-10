#!/usr/bin/env bash
# One-shot setup helper for a fresh private server.
# Usage:  bash scripts/setup.sh
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
    if [ ! -f .env.example ]; then
        echo "Missing .env.example" >&2; exit 1
    fi
    cp .env.example .env
    SECRET=$(openssl rand -hex 32 2>/dev/null || head -c 32 /dev/urandom | xxd -p)
    sed -i "s|replace_with_openssl_rand_hex_32|${SECRET}|" .env
    echo
    echo "==> Created .env with a random JWT_SECRET."
    echo "    Now edit it and set ADMIN_PASSWORD and REACT_APP_BACKEND_URL:"
    echo "        \$ nano .env"
    echo
    exit 0
fi

# .env present — verify required vars
need=(JWT_SECRET ADMIN_PASSWORD REACT_APP_BACKEND_URL)
missing=()
for k in "${need[@]}"; do
    v=$(grep -E "^${k}=" .env | head -1 | cut -d= -f2-)
    if [ -z "${v}" ] || echo "${v}" | grep -qE "^(replace_|change_me|https://yourdomain)"; then
        missing+=("$k")
    fi
done
if [ ${#missing[@]} -gt 0 ]; then
    echo "Please set these variables in .env first: ${missing[*]}" >&2
    exit 1
fi

echo "==> Building containers (this can take ~3 min the first time)…"
docker compose build

echo "==> Starting stack…"
docker compose up -d

echo
echo "==> Stack started. Waiting 10 s for backend health…"
sleep 10
docker compose ps

echo
echo "==> Site should be live now."
echo "    Admin login at: \${REACT_APP_BACKEND_URL}/admin/login"
echo "    Username:        admin (or your ADMIN_USERNAME from .env)"
echo "    Password:        what you set in .env as ADMIN_PASSWORD"
echo
echo "    Tail logs with: docker compose logs -f backend"
