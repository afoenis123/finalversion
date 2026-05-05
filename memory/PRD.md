# Diwans Wrapping Studio — PRD

## Original problem statement
Klant wil een professionele, stoere car-wrapping website met:
- Diensten: Full Wraps, Partial Wraps, Window/Light Tinting, Dechroming/Chrome Delete, Wrap Removal & Onderhoud
- Admin panel om alles te beheren (logo, foto's, teksten, prijzen, gallery, contactberichten)
- 3 talen: Nederlands, Engels, Frans
- Contactformulier met berichten in admin panel
- Prijsmatrix (voertuiggrootte × afwerking)
- Kleuren: zwart/wit + goud (matchend met logo)
- Login: admin / wrapper172610!

## Architecture
- Backend: FastAPI + Motor (MongoDB) + bcrypt + PyJWT
- Frontend: React + Tailwind + shadcn/ui + sonner toasts + Anton/Manrope fonts
- Auth: JWT Bearer token (localStorage) — admin seeded on startup
- Image uploads: base64 data URLs stored in MongoDB documents

## What's been implemented (2026-02-05)
### Backend (`/app/backend/server.py`)
- Auth: `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- CMS singleton: `GET/PUT /api/content` (logo, hero, about, contact info)
- Services CRUD: `/api/services` (5 seeded)
- Pricing matrix: `GET/PUT /api/pricing` (3×3 with i18n labels)
- Gallery CRUD: `/api/gallery` (8 seeded)
- Contact + Messages: `POST /api/contact`, `GET /api/messages`, `PATCH/DELETE /api/messages/{id}`, `GET /api/messages/unread-count`
- Startup seeds admin user, content, services, pricing, gallery

### Frontend
- Public: `/`, `/services`, `/pricing`, `/gallery`, `/contact` — black/gold theme, Anton hero typography, language switcher (NL/EN/FR), bento services grid, animated cards, contact form with toast
- Admin: `/admin/login`, `/admin` with sidebar tabs (Content, Services, Pricing, Gallery, Messages), full CRUD UI with i18n input fields and image upload (base64)
- i18n via React context + LangCtx, persisted in localStorage

### Tested (iteration_1.json)
- Backend 16/16 pytest pass
- Frontend 100% — all pages, language toggle, contact submit, admin login + tabs + save flows verified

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
