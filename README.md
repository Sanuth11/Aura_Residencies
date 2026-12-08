# Aura Residences — Interactive 3D Property Showcase

A full-stack property marketing experience built with Next.js, React Three Fiber, Three.js, Bun, Elysia and SMTP email.

## Features
- Orbitable 3D two-tower residential hero with project identity and navigation
- Selectable levels; selected level is highlighted on the 3D building
- Interactive floor view with apartment cards and availability
- Apartment detail with a labelled schematic plan and key metrics
- Two draggable 360°-style room panoramas with room tabs
- Viewing/contact form posting to an Elysia backend
- SMTP email delivery, server-side validation, honeypot and rate limiting
- Responsive layouts and accessible controls

## Requirements
- Node.js 20+ (frontend)
- Bun 1.1+ (backend)
- SMTP account. Gmail requires 2-Step Verification and an App Password.

## Quick start

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and CONTACT_TO
bun install
bun run dev
```
The production frontend is `https://aura-residencies.vercel.app/` and the backend is `https://aura-residencies.onrender.com/`. For local backend development, it defaults to `http://localhost:3001`.

### 2. Frontend
In a second terminal:
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Open http://localhost:3000.

## Gmail SMTP setup
1. Enable 2-Step Verification on the Google account.
2. Create an App Password in Google Account security settings.
3. Put the generated password in `backend/.env` as `SMTP_PASS`.
4. Use `smtp.gmail.com`. Port `465` uses `SMTP_SECURE=true`; port `587` uses `SMTP_SECURE=false`. If `SMTP_SECURE` is omitted, the backend selects the appropriate setting from the port.
5. `SMTP_USER` is the sending Gmail address. `CONTACT_TO` is the destination inbox.

Never put SMTP credentials in the Next.js frontend. The browser only calls the Elysia API.

## Environment variables

### Backend (`backend/.env`)
- `PORT`: API port, default `3001`
- `FRONTEND_ORIGIN`: allowed browser origin, default `http://localhost:3000`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`
- `CONTACT_TO`: inbox receiving enquiries
- `MAIL_FROM`: optional sender label/address; defaults to SMTP_USER

### Frontend (`frontend/.env.local`)
- `NEXT_PUBLIC_API_URL`: backend base URL, default `https://aura-residencies.onrender.com`

`.env`, `.env.local`, secrets and build outputs are ignored by Git. `.env.example` files contain placeholders only.

## Deployment settings

### Vercel
- Set the project root to `frontend`.
- Set `NEXT_PUBLIC_API_URL=https://aura-residencies.onrender.com`.
- Redeploy after changing this variable; Next.js embeds it during the build.

### Render
- Set the service root to `backend`, use `bun install --frozen-lockfile` as the build command, and `bun run start` as the start command.
- Set `FRONTEND_ORIGIN=https://aura-residencies.vercel.app` (no trailing slash).
- Vercel preview URLs for this project (`https://aura-residencies-*.vercel.app`) are also allowed for preview testing.
- Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `CONTACT_TO`; use the port/security pairing above. Render supplies `PORT`.
- Verify the service is responding at `https://aura-residencies.onrender.com/health`.

## Project structure
```text
aura-residences/
├── frontend/   # Next.js app and 3D experience
├── backend/    # Bun + Elysia SMTP API
└── README.md
```

## Assets and attribution
- Building towers, podium, landscape, apartments and furniture markers are procedural Three.js geometry authored in this project; no third-party 3D models are bundled.
- Apartment plan is a project-authored SVG schematic in `frontend/public/apartment-plan.svg`.
- Room-tour panoramas are project-authored stylized SVG panorama placeholders in `frontend/public/`. Replace them with licensed 2:1 equirectangular panoramas for production. They are mapped onto an inward-facing Three.js sphere and explored with drag-to-look OrbitControls.
- No external stock images, HDRIs or third-party models are used in this starter.

## Production checklist
- Use HTTPS for frontend and API.
- Configure a real SMTP account and verify delivery.
- Add persistent rate limiting (Redis or gateway) for multi-instance deployments.
- Add CAPTCHA/Turnstile and consent/privacy text appropriate to your jurisdiction.
- Replace sample inventory, plan dimensions, project copy and panorama placeholders with approved project data/assets.
- Add a database/CRM integration if enquiries must be stored or assigned.
- Restrict CORS to the production frontend origin.
