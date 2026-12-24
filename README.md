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

## Commit rules

Follow `AGENTS.md`. Do not add AI attribution to commits.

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
`POST /api/bookings` does four things:

1. Checks the details again on the server: fields, email, phone, service, date, and time slot.
2. Saves the lead to Supabase table `bookings` with status `new`. One active booking per slot.
3. Sends two emails through Brevo: an alert to `ADMIN_EMAIL` and a confirmation to the visitor. Replies go to the other person.
4. Tells the page which emails were sent. If mail fails, the booking is still saved and the page says the team will contact the visitor.

Set these values in `.env` (copy `.env.example`):

```
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
BREVO_API_KEY=
EMAIL_FROM=
ADMIN_EMAIL=
```

- **Supabase:** create a free project at https://supabase.com, open the SQL editor, run `supabase/schema.sql`, then copy the project URL and the service role key from Project Settings, API keys. The service role key is server only. Never put it in client code.
- **Brevo:** create an account at https://app.brevo.com, open SMTP & API, create an API key, and verify a sender email under Senders, Domains & Dedicated IPs. Set `EMAIL_FROM` to a verified sender, like `VB Software Solutions <bookings@yourdomain.com>`.

Without these values, the form shows a calm error with the phone and email fallback.

## Deploy (CI/CD)

`.github/workflows/deploy.yml` runs on every push to `main`, every pull request to `main`, and on manual start.

1. `check`: installs packages, runs lint and build. A failure stops the deploy.
2. `deploy-render`: triggers the Render deploy hook after the check passes.
3. `deploy-vercel`: builds and deploys the production site to Vercel with the Vercel CLI after the check passes.

`vercel.json` sets `git.deploymentEnabled` to `false`, so Vercel does not deploy on push by itself. Only the workflow deploys.

Add these repository secrets in GitHub: Settings, Secrets and variables, Actions.

- `RENDER_DEPLOY_HOOK`: Render service, Settings, Deploy Hook, copy the URL.
- `VERCEL_TOKEN`: Vercel account settings, Tokens, create a token.
- `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`: run `npx vercel link` in the project folder, then read `orgId` and `projectId` from `.vercel/project.json`.

In Render, open the service, Settings, Build and Deploy, and set Auto-Deploy to No. The workflow now starts Render deploys after the checks pass. Keep your app keys in Render and Vercel environment settings; GitHub Secrets only holds the deploy values above.

## Next steps

1. Admin login and dashboard: leads, appointments, status, notes, accept project and create customer login, customers, sales records, CSV export.
2. Customer login: project status, updates and files, invoices, messages, profile, and email sending for login details.
3. Add "Log in" links to the header and footer, then deploy to Vercel.

## Brand files

Original files stay in `Photos and Infomation/` (name kept as received).
Optimised copies used by the site:

- `public/brand/logo.png`
- `public/brand/software-solutions.jpg`
- `public/brand/restaurant-billing.jpg`
- `public/brand/showcase-poster.jpg`
- `public/media/ecommerce-showcase.mp4` (compressed from 29 MB to 3 MB)
