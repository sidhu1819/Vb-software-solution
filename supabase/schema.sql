-- VB Software Solutions: database setup (step 1: bookings)
-- Run this in the Supabase SQL editor before connecting the booking form.
-- The admin dashboard and customer login tables will be added in later steps.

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

-- Row level security: the public site never reads or writes this table directly.
-- The booking form uses the service role key on the server only.
alter table public.bookings enable row level security;
