# মাওলানা হাবিবুর রশিদ (Mawlana Habibur Rashid)

[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-7C3AED?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Hono v4](https://img.shields.io/badge/Hono-v4-6D28D9?style=flat-square)](https://hono.dev/)
[![Cloudflare D1](https://img.shields.io/badge/Database-D1%20SQLite-5B21B6?style=flat-square&logo=sqlite&logoColor=white)](https://developers.cloudflare.com/d1/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-7C3AED?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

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

---

<div align="center">

## Engineered by Mehedi IT Solution — Enterprise Cloud & Edge SaaS Studio

[![Mehedi IT Solution](https://img.shields.io/badge/Mehedi%20IT%20Solution-Enterprise%20Engineering-7C3AED?style=for-the-badge)](https://mehediit.com)
[![GitHub Portfolio](https://img.shields.io/badge/GitHub%20Portfolio-@mehedi--it-6D28D9?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mehedi-it)
[![Lead Architect](https://img.shields.io/badge/Lead%20Architect-@mdmehedisheikh-5B21B6?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mdmehedisheikh)

**Looking to deploy this solution for your organization or build a custom enterprise platform?**  
We deliver production-grade Cloud SaaS, Next.js / React edge applications, and custom ERP/CRM systems tailored to your business workflow.

[![Call Now](https://img.shields.io/badge/Call-%2B8801788326333-7C3AED?style=flat-square&logo=phone&logoColor=white)](tel:+8801788326333)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-%2B8801788326333-6D28D9?style=flat-square&logo=whatsapp&logoColor=white)](https://wa.me/8801788326333)
[![Email Sales](https://img.shields.io/badge/Email-sales%40mehediit.com-7C3AED?style=flat-square&logo=gmail&logoColor=white)](mailto:sales@mehediit.com)
[![Visit Website](https://img.shields.io/badge/Website-mehediit.com-5B21B6?style=flat-square&logo=google-chrome&logoColor=white)](https://mehediit.com)

| Direct Contact Channel | Details |
| :--- | :--- |
| **Call / Hotline** | [`+8801788326333`](tel:+8801788326333) |
| **WhatsApp** | [`+8801788326333`](https://wa.me/8801788326333) |
| **Sales & Business Email** | [`sales@mehediit.com`](mailto:sales@mehediit.com) |
| **Official Website** | [`https://mehediit.com`](https://mehediit.com) |
| **GitHub Portfolio** | [`github.com/mehedi-it`](https://github.com/mehedi-it) · Lead Architect: [`@mdmehedisheikh`](https://github.com/mdmehedisheikh) |

</div>
