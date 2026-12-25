# VB Software Solutions website

Freelancing and software services website for VB Software Solutions.
The project is split into two apps:

- `frontend/`: the website and dashboards (pages, components, styles). Runs on Vercel.
- `backend/`: the API only (logins, bookings, leads, projects, files, invoices, messages). Runs on Render as a Web Service.

Supabase stores the data and logins. Brevo sends email.
Built with Next.js (App Router), Tailwind CSS v4, TypeScript, and Manrope.

## Folders

```
frontend/   Next.js website for Vercel (no database or email keys)
backend/    Next.js API for Render (no pages, only JSON and file routes)
supabase/   schema.sql
.github/    CI/CD workflow
```

The frontend sends `/api/*` requests to the backend. In production, Vercel proxies
`/api/*` to the Render URL (`NEXT_PUBLIC_API_URL`), so the browser stays on the
Vercel site and login cookies work normally.

The backend root URL returns a small JSON message. `/api/health` returns `{ "ok": true }`
and is used by the wake screen and Render health checks. The Render URL never shows
the website.

## Run locally

You need Node 22. Run the backend and the frontend in two terminals.

Backend:

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:4000. The root URL shows the API message.

Frontend:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000.

Local env values:

- `backend/.env`: fill the Supabase and Brevo values. Set `SESSION_SECRET`.
- `frontend/.env`: `NEXT_PUBLIC_SITE_URL=http://localhost:3000`,
  `NEXT_PUBLIC_API_URL=http://localhost:4000`, and the same `SESSION_SECRET` as the backend.

Run `supabase/schema.sql` in the Supabase SQL editor once.

## Build and lint

```bash
cd backend && npm run lint && npm run build
cd frontend && npm run lint && npm run build
```

## Commit rules

Follow `AGENTS.md`. Do not add AI attribution to commits.

## Design rules

The visual system follows `SKILL.md` (landing page design skill):

- Colors: Brown `#5B4632`, Gold `#F4D9A0`, Ember `#CCB782`. Light theme.
- One typeface: Manrope. Named text styles live in `frontend/src/app/globals.css`.
- Spacing tokens: 0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96px.
- Icons: Phosphor (`@phosphor-icons/react`).
- Motion: base curve `cubic-bezier(0.22, 1, 0.36, 1)`, transform and opacity only, reduced motion respected.
- No gradients on backgrounds except the hero text.

## Pages

Public pages (static, unchanged on every visit):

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
`POST /api/bookings` on the frontend is sent to the backend. The backend route does four things:

1. Checks the details again on the server: fields, email, phone, service, date, and time slot.
2. Saves the lead to Supabase table `bookings` with status `new`. One active booking per slot.
3. Sends two emails through Brevo: an alert to `ADMIN_EMAIL` and a confirmation to the visitor. Replies go to the other person.
4. Tells the page which emails were sent. If mail fails, the booking is still saved and the page says the team will contact the visitor.

The API still allows direct cross origin calls from `NEXT_PUBLIC_SITE_URL` (and localhost in development).

## Backend wake screen (Render cold start)

The free Render service sleeps when it is not used. The first request can take up to one minute.

- Static public pages do not wait for the backend. They open at once, same as before.
- `/login`, `/admin/login`, and `/contact` ping the backend health URL on load. If the backend is awake, nothing changes. If it is asleep, a short branded loading screen with the logo, spinner ring, and dots shows while it wakes, then closes by itself. The sign in form or booking form is then ready.
- Admin and customer dashboards show the same animated loading card while their page data loads. When the server is awake, the page opens directly and the card is not seen.
- Dashboards ping the backend every 10 minutes while the tab is visible, so the server stays awake during work.
- If a page cannot reach the backend at all, it shows a calm message to refresh in a moment.

The wake screen respects reduced motion.

## Accounts and dashboard

- **No self sign up.** Customer logins are created only by the admin when accepting a lead. Accepting a lead creates the project, makes a Supabase Auth user with a random temporary password, links a customer row, and emails the login details through Brevo. The customer changes the password under Profile after the first login.
- **Admin login.** Create the admin user by hand in Supabase, Authentication, Users. Use the email from `ADMIN_EMAIL` (default `vbsoftwaresolutions.founder@gmail.com`). Turn off public sign ups in Supabase under Authentication, Sign In / Providers.
- **Sessions.** Login creates a signed, HTTP only cookie for 7 days. The frontend checks the cookie with `SESSION_SECRET` and forwards it to the backend. `SESSION_SECRET` must be the same on Vercel and Render. It is required now.
- **Data access.** All tables have row level security with no public policies. Only the backend holds the Supabase service role key.
- **Files.** Uploads up to 20 MB go to the Supabase Storage bucket `project-files`, which is created on the first upload. Downloads use `/api/files/[id]`, so only the admin and the project's customer can open a file. External links are also supported.
- **Sales CSV.** `/api/admin/sales/export` downloads the sales records. The Sales page links to it and keeps the active status filter.

## Environment values

`SESSION_SECRET` is required. Generate one with `openssl rand -hex 32` and use the
same value on Vercel and Render.

Frontend on Vercel (only three values):

```
NEXT_PUBLIC_SITE_URL=https://your-site.vercel.app
NEXT_PUBLIC_API_URL=https://your-service.onrender.com
SESSION_SECRET=same-value-as-backend
```

- `NEXT_PUBLIC_SITE_URL`: your Vercel site URL.
- `NEXT_PUBLIC_API_URL`: your Render service URL, no trailing slash. Used by the proxy, server pages, and the wake screen.
- `SESSION_SECRET`: same value as the backend.

Backend on Render:

```
NEXT_PUBLIC_SITE_URL=https://your-site.vercel.app
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
BREVO_API_KEY=
EMAIL_FROM=
ADMIN_EMAIL=vbsoftwaresolutions.founder@gmail.com
SESSION_SECRET=same-value-as-frontend
```

- **Supabase:** create a free project at https://supabase.com, open the SQL editor, run `supabase/schema.sql`, then copy the project URL and keys from Project Settings, API keys. The publishable (anon) key goes in `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The secret (service role) key goes in `SUPABASE_SERVICE_ROLE_KEY` and stays on the server. Never expose it in the browser.
- **Brevo:** create an account at https://app.brevo.com, open SMTP & API, create an API key, and verify a sender email under Senders, Domains & Dedicated IPs. Set `EMAIL_FROM` to a verified sender, like `VB Software Solutions <bookings@yourdomain.com>`.
- **NEXT_PUBLIC_SITE_URL on Render:** the Vercel URL. It is used for CORS and for the login link in customer emails.

Without the Supabase values, the booking form shows a calm error with phone and email fallback, and the dashboard shows a setup notice. Without the Brevo values, bookings still save and login emails report as not sent.

## Deploy (CI/CD)

`.github/workflows/deploy.yml` runs on every push to `main`, every pull request to `main`, and on manual start.

1. `check`: installs packages, then lints and builds both `backend/` and `frontend/`. A failure stops the deploy.
2. `deploy-render`: triggers the Render deploy hook after the check passes.
3. `deploy-vercel`: pulls settings, builds, and deploys the production frontend to Vercel from the `frontend/` folder after the check passes.

`frontend/vercel.json` sets `git.deploymentEnabled` to `false`, so Vercel does not deploy on push by itself. Only the workflow deploys.

### Render service (backend)

In Render, create or edit the service:

- Type: Web Service
- Root Directory: `backend`
- Build Command: `npm ci && npm run build`
- Start Command: `npm start`
- Health Check Path: `/api/health`
- Auto-Deploy: No (the workflow starts deploys)
- Environment: the backend values above. Render sets `PORT`; do not add it.

After the deploy, open the Render URL. You should see a small JSON message with
`"service": "VB Software Solutions API"`, not the website.

### Vercel project (frontend)

In Vercel, open the project:

- Root Directory: `frontend`
- Framework Preset: Next.js
- Environment: the three frontend values above.

Now the Vercel URL shows the site. The Render URL only answers API calls.

### GitHub secrets

Add these repository secrets in GitHub: Settings, Secrets and variables, Actions.

- `RENDER_DEPLOY_HOOK`: Render service, Settings, Deploy Hook, copy the URL.
- `VERCEL_TOKEN`: Vercel account settings, Tokens, create a token.
- `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`: run `npx vercel link` in the `frontend` folder, then read `orgId` and `projectId` from `frontend/.vercel/project.json`.

Do not put the Supabase, Brevo, or session values in GitHub Secrets. They belong in the Vercel and Render dashboards.

### After the folder change

You must update the Root Directory in both hosts once:

- Vercel project: Settings, General, Root Directory, set to `frontend`.
- Render service: Settings, General, Root Directory, set to `backend`.
- In both dashboards, move the env values to the new names listed above. Remove the old Supabase and Brevo values from Vercel; the frontend does not need them.

## Brand files

Original files stay in `Photos and Infomation/` (name kept as received).
Optimised copies used by the site:

- `frontend/public/brand/logo.png`
- `frontend/public/brand/software-solutions.jpg`
- `frontend/public/brand/restaurant-billing.jpg`
- `frontend/public/brand/showcase-poster.jpg`
- `frontend/public/media/ecommerce-showcase.mp4` (compressed from 29 MB to 3 MB)
