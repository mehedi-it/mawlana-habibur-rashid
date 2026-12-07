# মাওলানা হাবিবুর রশিদ (Mawlana Habibur Rashid)

Official digital platform, scholarly profile, and community hub for **Alhaj Mawlana Mohammad Habibur Rashid** (Chattogram, Bangladesh) — an Islamic scholar, orator, Khatib, and educator.

## Profile & Institutional Overview

- **Scholar:** Alhaj Mawlana Mohammad Habibur Rashid
- **Location:** Chattogram, Bangladesh
- **Focus Areas:** Tafsirul Quran, Seerat-un-Nabi (SM), Islamic History, Fiqh, and Mahfil / Waj programs across Bangladesh.
- **Technical Partner & Development:** [Mehedi IT Solution](https://mehediit.com) (`01788326333`)

## Architecture & Tech Stack (Cloudflare Free Tier)

Built for zero-cost, high-performance global edge delivery on Cloudflare's free tier:

- **Runtime:** [Cloudflare Workers](https://workers.cloudflare.com/)
- **Web Framework:** [Hono v4](https://hono.dev/) with TypeScript
- **Database:** [Cloudflare D1](https://developers.cloudflare.com/d1/) (SQLite at the edge) using `DB.batch()` for atomic multi-query operations
- **Edge Caching:** Cloudflare Cache API (`caches.default`) with automatic cache purging whenever content or configuration is updated from `/admin`
- **Styling & Typography:** Tailwind CSS + Google Fonts (`Noto Serif Bengali`)
- **Animations & Interactivity:** GSAP 3.12 + ScrollTrigger, smooth-scroll Back-to-Top, and responsive floating WhatsApp contact button

## Key Features

- **Category-wise Islamic History & Tafsir Articles:** Filterable article library with an interactive modal reader.
- **Online Mahfil Schedule & Invitation Booking:** Upcoming Mahfil calendar and a public invitation request form (`POST /api/public/invitations`) stored in D1.
- **Scholar Reviews with Admin Moderation:** Publicly submitted reviews moderated and approved via the admin panel.
- **WordPress-style Live Customizer Drawer (`/?customize=1`):** Real-time visual preview and publishing of site title, hero copy, contact details, and theme colors.
- **Admin Dashboard (`/admin`):** Manage articles, Mahfil schedules, invitation requests, reviews, and site configuration with automatic edge cache invalidation.

## Local Development

```bash
# Install dependencies
pnpm install

# Initialize local D1 database
pnpm run db:init:local

# Start local development server
pnpm run dev
```

## Deployment

```bash
# Typecheck
pnpm run typecheck

# Initialize remote D1 database (first time only)
pnpm run db:init:remote

# Deploy to Cloudflare Workers
pnpm run deploy
```

## License

All rights reserved © 2026 Alhaj Mawlana Mohammad Habibur Rashid. Developed by [Mehedi IT Solution](https://mehediit.com).
