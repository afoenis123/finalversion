# Diwans Wrapping Studio

Premium car-wrapping website with full multilingual (NL/EN/FR) public site and admin CMS.

**Live admin login**
- URL: `/admin/login`
- Credentials: see `/app/memory/test_credentials.md` (change them via the **Account** tab after first login).

## Stack

- **Backend** — FastAPI + Motor (MongoDB) + JWT auth (bcrypt password hashing)
- **Frontend** — React 19 + Tailwind + shadcn/ui + lucide icons + sonner toasts
- **Database** — MongoDB (any version ≥ 5.0)
- **Languages** — Nederlands · English · Français (browser-persisted choice)

## Folder layout

```
/app
├── backend/
│   ├── server.py         # all FastAPI routes + startup seed
│   ├── requirements.txt  # python deps
│   ├── .env              # MONGO_URL / DB_NAME / JWT_SECRET / ADMIN_* (NOT in git)
│   └── .env.example      # template
├── frontend/
│   ├── src/              # React app (pages, components, lib)
│   ├── public/           # index.html, robots.txt, sitemap.xml
│   ├── package.json
│   ├── .env              # REACT_APP_BACKEND_URL (NOT in git)
│   └── .env.example
├── deploy/
│   ├── nginx.conf.example
│   └── diwans-backend.service.example
└── memory/
    ├── PRD.md
    └── test_credentials.md
```

## Features

### Public site (`/`)
- Cinematic hero with bold Anton typography and parallax wrapped-car background
- About strip with feature badges
- 4-step process timeline
- Services bento grid (5 services)
- Why-Diwans 4-up
- Pricing matrix (3 sizes × 3 finishes)
- Videos section (1 featured + thumbnail switcher)
- Socials hub (Instagram, Facebook, TikTok cards)
- FAQ accordion
- Contact form + Google Maps embed
- Floating WhatsApp button
- Scroll-progress gold bar
- Animated stats counters
- Full SEO: per-page `<title>` / `<meta description>`, Open Graph + Twitter cards, JSON-LD `AutoBodyShop` schema, `robots.txt`, `sitemap.xml`

### Admin panel (`/admin`)
- Site content editor (logo, hero, about, contact info — all i18n)
- Services CRUD (image upload, i18n)
- Pricing matrix editor
- Gallery (multi-upload via base64 data-URLs)
- Videos (YouTube links — paste any URL)
- **Custom pages CMS** with block editor (heading / paragraph / two-column / table / image), live at `/p/<slug>`
- Contact messages inbox (read/unread/delete)
- Account tab — change username & password

## Local development

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # then edit
uvicorn server:app --reload --port 8000

# Frontend (in another terminal)
cd frontend
cp .env.example .env  # then edit REACT_APP_BACKEND_URL
yarn install
yarn start
```

## Production hosting on a private server

You have **two paths** to host this on your own server. Pick the one that fits.

### A · One-command Docker deploy (recommended)

This builds and runs MongoDB + backend + nginx (serving the React build) as 3 containers.

```bash
# 1. Install Docker + compose plugin on the server (Debian/Ubuntu)
curl -fsSL https://get.docker.com | sudo sh

# 2. Pull the code
git clone <your-repo-url> /var/www/diwans
cd /var/www/diwans

# 3. Generate .env (creates JWT_SECRET automatically, then asks you to edit it)
bash scripts/setup.sh
nano .env   # set ADMIN_PASSWORD and REACT_APP_BACKEND_URL

# 4. Build & start (~3 min first time)
bash scripts/setup.sh

# 5. (recommended) Put nginx + Let's Encrypt in front for HTTPS
sudo apt install -y nginx certbot python3-certbot-nginx
sudo cp deploy/nginx.conf.example /etc/nginx/sites-available/diwans
sudo sed -i 's/yourdomain.tld/diwanswrapping.be/g' /etc/nginx/sites-available/diwans
# Change root + remove /api/ block (the docker container already serves both)
# OR easier: change the docker-compose 'frontend' port mapping to 127.0.0.1:8080:80
# and proxy_pass everything to http://127.0.0.1:8080 in nginx
sudo ln -s /etc/nginx/sites-available/diwans /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d diwanswrapping.be -d www.diwanswrapping.be

# Useful commands
docker compose ps                # status
docker compose logs -f backend   # tail backend logs
docker compose restart backend   # restart one service
docker compose down              # stop everything
docker compose pull && docker compose up -d --build   # update after git pull

# Automated daily MongoDB backup (add to root crontab)
# 0 3 * * *   cd /var/www/diwans && bash scripts/backup-mongo.sh >> backups/cron.log 2>&1
```

### B · Bare-metal deploy (no Docker)

The site is plain server-side. Below is a Debian/Ubuntu setup with **nginx + systemd + MongoDB + Let's Encrypt**.

### 1. Prerequisites

```bash
sudo apt update
sudo apt install -y nginx mongodb python3-venv python3-pip nodejs certbot python3-certbot-nginx
# (Recent Ubuntu: install MongoDB via the official .deb)
# Yarn:
sudo npm install -g yarn
```

### 2. Pull the code

```bash
sudo mkdir -p /var/www/diwans
sudo chown -R $USER:$USER /var/www/diwans
git clone <your-repo-url> /var/www/diwans
cd /var/www/diwans
```

### 3. Backend (FastAPI)

```bash
cd /var/www/diwans/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Edit the values:
#   MONGO_URL="mongodb://localhost:27017"
#   DB_NAME="diwans_wrapping"
#   JWT_SECRET="<openssl rand -hex 32>"
#   ADMIN_USERNAME="admin"
#   ADMIN_PASSWORD="<strong-password>"
nano .env
```

Run the systemd unit:

```bash
sudo cp /var/www/diwans/deploy/diwans-backend.service.example /etc/systemd/system/diwans-backend.service
sudo systemctl daemon-reload
sudo systemctl enable --now diwans-backend
sudo systemctl status diwans-backend
```

### 4. Frontend (production build)

```bash
cd /var/www/diwans/frontend
cp .env.example .env
# Edit REACT_APP_BACKEND_URL to your real domain (e.g. https://diwanswrapping.be)
nano .env

yarn install
yarn build
# Output goes to /var/www/diwans/frontend/build/
```

### 5. Nginx

```bash
sudo cp /var/www/diwans/deploy/nginx.conf.example /etc/nginx/sites-available/diwans
sudo sed -i 's/yourdomain.tld/diwanswrapping.be/g' /etc/nginx/sites-available/diwans
sudo ln -s /etc/nginx/sites-available/diwans /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### 6. SSL certificate

```bash
sudo certbot --nginx -d diwanswrapping.be -d www.diwanswrapping.be
sudo systemctl reload nginx
```

Certbot will auto-renew via its own systemd timer.

### 7. Final checks

```bash
curl -i https://diwanswrapping.be/                  # 200, HTML
curl -i https://diwanswrapping.be/api/              # 200, JSON
curl -i https://diwanswrapping.be/robots.txt        # 200
curl -i https://diwanswrapping.be/sitemap.xml       # 200
```

Log in at `https://diwanswrapping.be/admin/login` → Account tab → change the password.

### 8. Updates / redeploys

```bash
cd /var/www/diwans
git pull
# Backend
cd backend && source .venv/bin/activate && pip install -r requirements.txt
sudo systemctl restart diwans-backend
# Frontend
cd ../frontend && yarn install && yarn build
sudo systemctl reload nginx
```

## Domain & SEO checklist

After the site is live, update these references with your real domain in the source:

- `/app/frontend/public/index.html` → `og:image`, `canonical`, JSON-LD `@id` & `url`
- `/app/frontend/public/sitemap.xml` → all `<loc>` URLs
- `/app/frontend/public/robots.txt` → `Sitemap:` URL

Then:

1. Register your domain at [Google Search Console](https://search.google.com/search-console) and submit `https://diwanswrapping.be/sitemap.xml`.
2. Claim/create your **Google Business Profile** with the same address, phone and opening hours used in the JSON-LD. This is the single biggest ranking factor for local service businesses.
3. Add the same business profile to **Bing Places** and **Apple Business Connect**.
4. Encourage every customer to leave a Google review — local 5★ count drives the map pack.

## Support

The admin panel is the source of truth for all editable content. Anything you can't change there (services list structure, block-types, etc.) lives in `backend/server.py` and `frontend/src/lib/i18n.js`.
systemctl reload nginx
```

## Domain & SEO checklist

After the site is live, update these references with your real domain in the source:

- `/app/frontend/public/index.html` → `og:image`, `canonical`, JSON-LD `@id` & `url`
- `/app/frontend/public/sitemap.xml` → all `<loc>` URLs
- `/app/frontend/public/robots.txt` → `Sitemap:` URL

Then:

1. Register your domain at [Google Search Console](https://search.google.com/search-console) and submit `https://diwanswrapping.be/sitemap.xml`.
2. Claim/create your **Google Business Profile** with the same address, phone and opening hours used in the JSON-LD. This is the single biggest ranking factor for local service businesses.
3. Add the same business profile to **Bing Places** and **Apple Business Connect**.
4. Encourage every customer to leave a Google review — local 5★ count drives the map pack.

## Support

The admin panel is the source of truth for all editable content. Anything you can't change there (services list structure, block-types, etc.) lives in `backend/server.py` and `frontend/src/lib/i18n.js`.
