# VB Software Solutions website

Freelancing and software services website for VB Software Solutions.
Built with Next.js (App Router), Tailwind CSS v4, TypeScript, and Manrope.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build and lint

```bash
npm run build
npm run lint
```

## Design rules

The visual system follows `SKILL.md` (landing page design skill):

- Colors: Brown `#5B4632`, Gold `#F4D9A0`, Ember `#CCB782`. Light theme.
- One typeface: Manrope. Named text styles live in `src/app/globals.css`.
- Spacing tokens: 0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96px.
- Icons: Phosphor (`@phosphor-icons/react`).
- Motion: base curve `cubic-bezier(0.22, 1, 0.36, 1)`, transform and opacity only, reduced motion respected.

## Pages built so far

- `/` home: hero, services, tagline reveal, benefits, how it works, video showcase, track record, FAQ, final CTA
- `/services`: all services, starting prices, CTA
- `/work`: clients, testimonial, restaurant billing product sheet
- `/about`: about, approach, facts, poster
- `/contact`: booking form with validation and fixed slots
- `/privacy`, `/terms`, and a branded 404 page

## Booking form status

The form validates fields and slots in the browser and on the server.
`POST /api/bookings` saves a lead to Supabase table `bookings` when these env vars are set in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

Run `supabase/schema.sql` in the Supabase SQL editor first.
Without these values, the form shows a calm error with the phone and email fallback.

## Next steps

1. Connect Supabase: save bookings, then send confirmation and admin alert emails.
2. Admin login and dashboard: leads, appointments, status, notes, accept project and create customer login, customers, sales records, CSV export.
3. Customer login: project status, updates and files, invoices, messages, profile.
4. Add "Log in" links to the header and footer, then deploy to Vercel.

## Brand files

Original files stay in `Photos and Infomation/` (name kept as received).
Optimised copies used by the site:

- `public/brand/logo.png`
- `public/brand/software-solutions.jpg`
- `public/brand/restaurant-billing.jpg`
- `public/brand/showcase-poster.jpg`
- `public/media/ecommerce-showcase.mp4` (compressed from 29 MB to 3 MB)
