# Diwans Wrapping Studio — PRD

## Original problem statement
Klant wil een professionele, stoere car-wrapping website met:
- Diensten: Full Wraps, Partial Wraps, Window/Light Tinting, Dechroming/Chrome Delete, Wrap Removal & Onderhoud
- Admin panel om alles te beheren (logo, foto's, teksten, prijzen, gallery, contactberichten)
- 3 talen: Nederlands, Engels, Frans
- Contactformulier met berichten in admin panel
- Prijsmatrix (voertuiggrootte × afwerking)
- Kleuren: zwart/wit + goud (matchend met logo)
- Login: admin / admin123

## Architecture
- Backend: FastAPI + Motor (MongoDB) + bcrypt + PyJWT
- Frontend: React + Tailwind + shadcn/ui + sonner toasts + Anton/Manrope fonts
- Auth: JWT Bearer token (localStorage) — admin seeded on startup
- Image uploads: base64 data URLs stored in MongoDB documents

## What's been implemented (2026-02-05)
### Backend (`/app/backend/server.py`)
- Auth: `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/change-credentials`
- CMS singleton: `GET/PUT /api/content` (logo, hero, about, contact info)
- Services CRUD: `/api/services` (5 seeded)
- Pricing matrix: `GET/PUT /api/pricing` (3×3 with i18n labels)
- Gallery CRUD: `/api/gallery` (8 seeded)
- Videos CRUD: `/api/videos` (2 seeded YouTube URLs)
- Custom pages CMS: `/api/pages` (CRUD with block-based content: heading/paragraph/columns/table/image)
- Contact + Messages: `POST /api/contact`, `GET /api/messages`, `PATCH/DELETE /api/messages/{id}`, `GET /api/messages/unread-count`

### Frontend
- Public: `/`, `/services`, `/pricing`, `/gallery`, `/contact`, `/p/:slug` (custom pages) — black/gold theme, Anton hero typography, NL/EN/FR i18n
- Home sections: Hero, About, Process (4 steps), Services bento, Why Diwans, Pricing teaser, Videos (1 hero + thumbnail switcher), Gallery, FAQ (5 items), Contact
- Contact: Google Maps embed of Brugsesteenweg 387 Kuurne
- SEO: per-page useSEO hook (title + description), full Open Graph + Twitter + JSON-LD AutoBodyShop in index.html, robots.txt, sitemap.xml
- Admin: `/admin/login`, `/admin` with sidebar tabs Content / Services / Pricing / Gallery / Videos / Pages / Messages / Account — full CRUD, image upload (base64), custom page block editor (auto-create + edit + reorder blocks), credential change form
- "Made with Emergent" badge fully removed (anchor + injected script)

### Tested
- iteration_1.json — backend 16/16 + frontend 100%
- iteration_2.json — 30/30 backend, frontend identified 2 HIGH issues (badge re-injection, Pages prompt UX)
- iteration_4.json — Instagram grid + larger logo, 100% green
- iteration_5.json — 3-card Socials hub (IG/FB/TikTok), scroll progress, floating WhatsApp, animated counters, deployment artifacts — 100% green, deployment_agent PASS
- iteration_6.json — CRITICAL live-site fixes: gallery newest-first sort + created_at backfill; explicit per-card save button + visible upload errors; client-side image down-scaling (max 2000px JPEG) → no more upload hangs; Analytics block (GA, Meta Pixel, custom head/body HTML) added to SiteContent + admin UI + runtime injector; admin password seed bug fixed (was reverting every restart). Backend 11/11 pytest, gallery DELETE route restored (decorator-on-newline bug fixed by testing agent).
- iteration_7.json — confirmed Analytics save persistence after functional-setState fix; 100% green
- iteration_8.json — Quote calculator + Testimonials carousel + Newsletter signup + GDPR cookie banner + 3 new admin tabs (Quotes/Testimonials/Subscribers w/ CSV export) + Dockerfile + docker-compose + setup script + backup script + README v2 — 15/15 backend pytest, all frontend flows green, rate-limit verified live (429 on 9th rapid POST), deployment_agent PASS ✅
- iteration_9.json — Server-compat tightening for Ubuntu 20.04 / Python 3.8 / MongoDB 3.6 / Node 10: PyJWT pinned <=2.8.0, slimmed requirements.txt (no pandas/numpy/emergentintegrations), removed all pipeline-style $set updates, backend port → 8000 in all production artifacts, CORS now reads from env var, rate-limiter has cleanup, CSV export escapes formula-injection chars. 26/26 backend pytest pass, frontend 100%, deployment_agent PASS ✅.
- 2026-02-05 — NPM build pipeline fix for fresh GitHub clones: added `frontend/.npmrc` (legacy-peer-deps), `frontend/package-lock.json`, removed `yarn.lock`, added `rimraf build` prebuild step. Verified `npm install && npm run build` succeeds from a clean checkout.
- 2026-02-05 — Admin default password rolled over to `admin123` in `.env`, `.env.example`, all backend pytest fixtures, `memory/test_credentials.md` and `memory/PRD.md`. Existing admin user updated in dev DB. Login verified via `POST /api/auth/login`.

## Personas
- **Eigenaar (admin)**: beheert content, prijzen, gallery, leest contactberichten
- **Bezoeker / klant**: bekijkt diensten, prijzen, portfolio en stuurt offerteaanvraag

## Backlog / Next phase (P1/P2)
- P1: SEO meta tags per route (Open Graph), sitemap.xml, robots.txt
- P1: Email notification on new contact message (Resend integration, requires API key)
- P2: Before/after image slider component for gallery
- P2: Booking calendar to request appointment
- P2: Customer reviews/testimonials section + admin moderation
- P2: Instagram feed embed for live gallery
- P2: Add favicon / PWA manifest with logo
