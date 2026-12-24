# VB Software Solutions website

Freelancing and software services website for VB Software Solutions.
Built with Next.js (App Router), Tailwind CSS v4, TypeScript, and Manrope.
Supabase stores the data and logins. Brevo sends email.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Run `supabase/schema.sql` in the Supabase SQL editor once, and fill `.env` (copy `.env.example`).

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

## Pages

Public pages:

- `/` home: hero, services, tagline reveal, benefits, how it works, video showcase, track record, FAQ, final CTA
- `/services`: all services, starting prices, CTA
- `/work`: clients, testimonial, restaurant billing product sheet
- `/about`: about, approach, facts, poster
- `/contact`: booking form with validation and fixed slots
- `/privacy`, `/terms`, and a branded 404 page
- `/login`: customer login. Log in links are in the header and footer.

Customer account (login required):

- `/account`: projects with status
- `/account/projects/[id]`: project status, updates, and files
- `/account/invoices`: invoices and payment status
- `/account/messages`: message thread with the team
- `/account/profile`: contact details and password change

Admin (login required, email must match `ADMIN_EMAIL`):

- `/admin/login`
- `/admin`: overview of leads, appointments, projects, payments, and unread messages
- `/admin/leads`, `/admin/leads/[id]`: leads list with search and status filter. Lead page has status, internal notes, and the accept form that creates the project and customer login.
- `/admin/appointments`: consultation slots, upcoming and past
- `/admin/customers`, `/admin/customers/[id]`: customers, projects, and invoices
- `/admin/projects`, `/admin/projects/[id]`: project status, updates, uploads, links, and invoices
- `/admin/sales`: manual sales records and invoices, filters, CSV export
- `/admin/messages`: one thread per customer

## Booking form

The form validates fields and slots in the browser and on the server.
`POST /api/bookings` does four things:

1. Checks the details again on the server: fields, email, phone, service, date, and time slot.
2. Saves the lead to Supabase table `bookings` with status `new`. One active booking per slot.
3. Sends two emails through Brevo: an alert to `ADMIN_EMAIL` and a confirmation to the visitor. Replies go to the other person.
4. Tells the page which emails were sent. If mail fails, the booking is still saved and the page says the team will contact the visitor.

Split deploy: the form posts to `NEXT_PUBLIC_API_URL` plus `/api/bookings`. Leave it empty for local runs or when the whole app is on one host. Set it on Vercel to the Render service URL. The API allows cross origin calls from `NEXT_PUBLIC_SITE_URL` (and localhost in development).

## Accounts and dashboard

- **No self sign up.** Customer logins are created only by the admin when accepting a lead. Accepting a lead creates the project, makes a Supabase Auth user with a random temporary password, links a customer row, and emails the login details through Brevo. The customer changes the password under Profile after the first login.
- **Admin login.** Create the admin user by hand in Supabase, Authentication, Users. Use the email from `ADMIN_EMAIL` (default `vbsoftwaresolutions.founder@gmail.com`). Turn off public sign ups in Supabase under Authentication, Sign In / Providers.
- **Sessions.** Login creates a signed, HTTP only cookie for 7 days. The signing key is `SESSION_SECRET` (or the Supabase service role key when `SESSION_SECRET` is empty).
- **Data access.** All tables have row level security with no public policies. Pages and API routes use the Supabase service role key on the server only.
- **Files.** Uploads up to 20 MB go to the Supabase Storage bucket `project-files`, which is created on the first upload. Downloads use `/api/files/[id]`, so only the admin and the project's customer can open a file. External links are also supported.
- **Sales CSV.** `/api/admin/sales/export` downloads the sales records. The Sales page links to it and keeps the active status filter.

## Environment values

Copy `.env.example` to `.env` and fill the values:

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
BREVO_API_KEY=
EMAIL_FROM=
ADMIN_EMAIL=vbsoftwaresolutions.founder@gmail.com
SESSION_SECRET=
```

- **Supabase:** create a free project at https://supabase.com, open the SQL editor, run `supabase/schema.sql`, then copy the project URL and keys from Project Settings, API keys. The publishable (anon) key goes in `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The secret (service role) key goes in `SUPABASE_SERVICE_ROLE_KEY` and stays on the server. Never expose it in the browser.
- **Brevo:** create an account at https://app.brevo.com, open SMTP & API, create an API key, and verify a sender email under Senders, Domains & Dedicated IPs. Set `EMAIL_FROM` to a verified sender, like `VB Software Solutions <bookings@yourdomain.com>`.
- **SESSION_SECRET (optional):** random text, for example from `openssl rand -hex 32`. If empty, the service role key signs the login cookie.

Without the Supabase values, the booking form shows a calm error with phone and email fallback, and the dashboard shows a setup notice. Without the Brevo values, bookings still save and login emails report as not sent.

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

In Render, open the service, Settings, Build and Deploy, and set Auto-Deploy to No. The workflow now starts Render deploys after the checks pass.

Environment values on the hosts:

- **Render:** `SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BREVO_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL`, `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL` (the Vercel site URL).
- **Vercel:** the full set of app values too. Admin and customer pages run on Vercel and talk to Supabase on the server. Also set `NEXT_PUBLIC_API_URL` to the Render service URL so the booking form on Vercel posts to Render.
- **GitHub Secrets:** only the four deploy values above.

## Brand files

Original files stay in `Photos and Infomation/` (name kept as received).
Optimised copies used by the site:

- `public/brand/logo.png`
- `public/brand/software-solutions.jpg`
- `public/brand/restaurant-billing.jpg`
- `public/brand/showcase-poster.jpg`
- `public/media/ecommerce-showcase.mp4` (compressed from 29 MB to 3 MB)
