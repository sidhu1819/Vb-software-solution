-- VB Software Solutions: database setup
-- Run this file in the Supabase SQL editor. It is safe to run again on an existing database.
--
-- Tables:
--   bookings         consultation requests from the public website
--   customers        customer records linked to Supabase Auth logins
--   projects         accepted work, one project per accepted booking
--   project_updates  progress updates shown in the customer login
--   project_files    uploads and links attached to a project
--   invoices         sales records and customer invoices
--   messages         messages between the admin and a customer
--   admins           co-admin logins created by an admin
--   password_resets  one-time links for the Forgot password flow
--
-- All tables use row level security with no public policies. The website talks to
-- Supabase from the server only, with the service role key.

-- ---------------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------------

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null,
  company text,
  service text not null,
  budget text,
  message text,
  preferred_date date not null,
  preferred_slot text not null,
  status text not null default 'new'
    check (status in ('new', 'in_review', 'accepted', 'in_progress', 'completed', 'cancelled')),
  notes text
);

create index if not exists bookings_created_at_idx
  on public.bookings (created_at desc);

-- One active booking per slot. Rejected and cancelled bookings free the slot.
create unique index if not exists bookings_active_slot_idx
  on public.bookings (preferred_date, preferred_slot)
  where status in ('new', 'in_review', 'accepted');

-- ---------------------------------------------------------------------------
-- Customers (one row per customer login)
-- ---------------------------------------------------------------------------

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  auth_user_id uuid unique references auth.users (id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  company text,
  notes text
);

create unique index if not exists customers_email_lower_idx
  on public.customers (lower(email));

-- ---------------------------------------------------------------------------
-- Projects
-- ---------------------------------------------------------------------------

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  booking_id uuid unique references public.bookings (id) on delete set null,
  title text not null,
  service text,
  summary text,
  status text not null default 'accepted'
    check (status in ('accepted', 'in_progress', 'completed', 'cancelled')),
  due_on date
);

create index if not exists projects_customer_idx
  on public.projects (customer_id);

-- ---------------------------------------------------------------------------
-- Project updates and files
-- ---------------------------------------------------------------------------

create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  body text not null
);

create index if not exists project_updates_project_idx
  on public.project_updates (project_id, created_at desc);

create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  project_id uuid not null references public.projects (id) on delete cascade,
  name text not null,
  storage_path text,
  external_url text,
  size_bytes bigint,
  mime_type text,
  check (storage_path is not null or external_url is not null)
);

create index if not exists project_files_project_idx
  on public.project_files (project_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Invoices and manual sales records
-- ---------------------------------------------------------------------------

create sequence if not exists public.invoice_number_seq;

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  invoice_number text not null unique
    default ('INV-' || to_char(now(), 'YYYY') || '-' ||
      lpad(nextval('public.invoice_number_seq')::text, 4, '0')),
  customer_id uuid not null references public.customers (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  description text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  status text not null default 'unpaid'
    check (status in ('unpaid', 'paid', 'cancelled')),
  issued_on date not null default current_date,
  due_on date,
  paid_on date,
  notes text
);

create index if not exists invoices_customer_idx
  on public.invoices (customer_id, issued_on desc);

create index if not exists invoices_project_idx
  on public.invoices (project_id);

-- ---------------------------------------------------------------------------
-- Messages
-- ---------------------------------------------------------------------------

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  sender text not null check (sender in ('admin', 'customer')),
  body text not null,
  read_by_admin boolean not null default false,
  read_by_customer boolean not null default false
);

create index if not exists messages_customer_idx
  on public.messages (customer_id, created_at);

-- ---------------------------------------------------------------------------
-- Admin users (co-admins). The primary admin comes from ADMIN_EMAIL.
-- ---------------------------------------------------------------------------

create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  auth_user_id uuid unique references auth.users (id) on delete cascade,
  email text not null,
  name text not null,
  created_by text
);

create unique index if not exists admins_email_lower_idx
  on public.admins (lower(email));

-- ---------------------------------------------------------------------------
-- Password reset links
-- ---------------------------------------------------------------------------

create table if not exists public.password_resets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  auth_user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  role text not null check (role in ('admin', 'customer')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz
);

create index if not exists password_resets_user_idx
  on public.password_resets (auth_user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Row level security: no public policies. Server routes use the service role key.
-- ---------------------------------------------------------------------------

alter table public.bookings enable row level security;
alter table public.customers enable row level security;
alter table public.projects enable row level security;
alter table public.project_updates enable row level security;
alter table public.project_files enable row level security;
alter table public.invoices enable row level security;
alter table public.messages enable row level security;
alter table public.admins enable row level security;
alter table public.password_resets enable row level security;

-- The backend uses the service role key on the server only. Give that role
-- access to every table and sequence in this schema. Browser keys get nothing.
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all privileges on tables to service_role;
alter default privileges in schema public grant all privileges on sequences to service_role;
