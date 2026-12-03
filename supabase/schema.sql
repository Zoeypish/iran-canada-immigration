-- Professional accounts, verified case outcomes and evidence storage.
-- Run once in the Supabase SQL editor (Project > SQL Editor > New query > paste > Run).
-- Safe to re-run: every statement is idempotent.

-- ---------------------------------------------------------------- types
do $$ begin
  create type professional_kind as enum ('consultant', 'lawyer');
exception when duplicate_object then null; end $$;
do $$ begin
  create type review_status as enum ('pending', 'approved', 'rejected', 'suspended');
exception when duplicate_object then null; end $$;
do $$ begin
  create type case_decision as enum ('approved', 'refused');
exception when duplicate_object then null; end $$;
do $$ begin
  create type case_status as enum ('pending', 'verified', 'rejected');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------- admins
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "admins see admins" on public.admins;
create policy "admins see admins" on public.admins for select using (public.is_admin());

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  slug text unique,
  kind professional_kind not null,
  full_name text not null check (char_length(full_name) between 2 and 120),
  licence_number text not null check (char_length(licence_number) between 2 and 40),
  regulator text not null check (char_length(regulator) between 2 and 80),
  firm text check (char_length(firm) <= 120),
  city text check (char_length(city) <= 80),
  province text check (char_length(province) <= 2),
  languages text[] not null default '{}',
  phone text check (char_length(phone) <= 40),          -- private: admin only
  website text check (char_length(website) <= 200),
  bio text check (char_length(bio) <= 1000),
  status review_status not null default 'pending',
  admin_note text,                                       -- private: admin only
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz
);
alter table public.profiles enable row level security;

-- Non-admins can never change their own review status. Changing identity fields
-- after approval sends the profile back to review.
create or replace function public.profiles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then
    if new.status = 'approved' and (tg_op = 'INSERT' or old.status <> 'approved') then
      new.approved_at := now();
    end if;
  else
    if tg_op = 'INSERT' then
      new.status := 'pending';
      new.admin_note := null;
      new.approved_at := null;
    else
      new.status := old.status;
      new.admin_note := old.admin_note;
      new.approved_at := old.approved_at;
      new.slug := old.slug;
      if old.status = 'approved' and (new.full_name <> old.full_name
          or new.licence_number <> old.licence_number or new.regulator <> old.regulator) then
        new.status := 'pending';
      end if;
    end if;
  end if;
  if new.slug is null then
    new.slug := lower(regexp_replace(new.full_name, '[^a-zA-Z0-9]+', '-', 'g'))
                || '-' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before insert or update on public.profiles
  for each row execute function public.profiles_guard();

drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert with check (id = auth.uid());
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------- cases
create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.profiles (id) on delete cascade,
  program text not null check (program in (
    'study_permit', 'work_permit', 'visitor_visa', 'express_entry', 'pnp',
    'family_sponsorship', 'refugee', 'citizenship', 'other')),
  decision case_decision not null,
  decision_month date not null check (decision_month >= '2015-01-01'),
  consent_confirmed boolean not null check (consent_confirmed),
  redaction_confirmed boolean not null check (redaction_confirmed),
  evidence_path text,                 -- set to null when the file is deleted
  evidence_deleted_at timestamptz,
  status case_status not null default 'pending',
  reviewer_note text,
  verification_code text unique,       -- given when verified; anyone can look it up
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table public.cases add column if not exists verification_code text unique;
create index if not exists cases_professional_idx on public.cases (professional_id);
create index if not exists cases_status_idx on public.cases (status);
alter table public.cases enable row level security;

create or replace function public.cases_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    if tg_op = 'INSERT' then
      new.status := 'pending';
      new.reviewer_note := null;
      new.reviewed_at := null;
      new.verification_code := null;
      new.evidence_deleted_at := null;
    else
      raise exception 'only admins can change a submitted case';
    end if;
  elsif tg_op = 'UPDATE' and new.status <> old.status and new.status <> 'pending' then
    new.reviewed_at := now();
    if new.status = 'verified' and new.verification_code is null then
      -- IR- plus 6 characters without look-alikes (no 0/O, 1/I/L)
      new.verification_code := 'IR-' || (
        select string_agg(substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + floor(random() * 31)::int, 1), '')
        from generate_series(1, 6));
    end if;
  end if;
  return new;
end $$;

drop trigger if exists cases_guard on public.cases;
create trigger cases_guard before insert or update on public.cases
  for each row execute function public.cases_guard();

drop policy if exists "own cases read" on public.cases;
create policy "own cases read" on public.cases for select
  using (professional_id = auth.uid() or public.is_admin());
drop policy if exists "approved pros submit cases" on public.cases;
create policy "approved pros submit cases" on public.cases for insert with check (
  professional_id = auth.uid()
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.status = 'approved')
  and evidence_path like auth.uid()::text || '/%'
);
drop policy if exists "admins review cases" on public.cases;
create policy "admins review cases" on public.cases for update using (public.is_admin());
drop policy if exists "withdraw pending case" on public.cases;
create policy "withdraw pending case" on public.cases for delete
  using ((professional_id = auth.uid() and status = 'pending') or public.is_admin());

-- ---------------------------------------------------------------- public views
-- Only approved profiles and only verified cases. No phone, notes or evidence.
create or replace view public.public_professionals as
select p.id, p.slug, p.kind, p.full_name, p.licence_number, p.regulator, p.firm,
       p.city, p.province, p.languages, p.website, p.bio, p.approved_at,
       count(c.id) filter (where c.status = 'verified')                              as verified_cases,
       count(c.id) filter (where c.status = 'verified' and c.decision = 'approved')  as verified_approved,
       count(c.id) filter (where c.status = 'verified' and c.decision = 'refused')   as verified_refused,
       max(c.decision_month) filter (where c.status = 'verified')                    as latest_decision
from public.profiles p
left join public.cases c on c.professional_id = p.id
where p.status = 'approved'
group by p.id;

create or replace view public.public_professional_programs as
select c.professional_id, c.program,
       count(*) filter (where c.decision = 'approved') as approved,
       count(*) filter (where c.decision = 'refused')  as refused
from public.cases c
join public.profiles p on p.id = c.professional_id and p.status = 'approved'
where c.status = 'verified'
group by c.professional_id, c.program;

-- One row per verified case: what a client sees when checking a verification code.
create or replace view public.public_verified_cases as
select c.verification_code, c.professional_id, p.full_name, p.slug, p.kind, p.licence_number, p.regulator,
       c.program, c.decision, c.decision_month, c.reviewed_at
from public.cases c
join public.profiles p on p.id = c.professional_id and p.status = 'approved'
where c.status = 'verified' and c.verification_code is not null;

grant select on public.public_professionals, public.public_professional_programs,
  public.public_verified_cases to anon, authenticated;

-- ---------------------------------------------------------------- table privileges
-- Newer Supabase projects do not grant table access to the API roles automatically.
-- These grants only open the door; the row-level security policies above still decide
-- which rows each person can see or change. The public (anon) gets no table access at
-- all, only the views above. The admins table is reached only through is_admin().
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.cases to authenticated;
revoke all on public.admins from anon, authenticated;
revoke all on public.profiles, public.cases from anon;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------- evidence storage
-- Private bucket, 10 MB per file, PDF or images only. Files live under <user id>/.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('evidence', 'evidence', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "evidence upload own folder" on storage.objects;
create policy "evidence upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'evidence' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "evidence read own or admin" on storage.objects;
create policy "evidence read own or admin" on storage.objects for select to authenticated
  using (bucket_id = 'evidence' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop policy if exists "evidence delete own or admin" on storage.objects;
create policy "evidence delete own or admin" on storage.objects for delete to authenticated
  using (bucket_id = 'evidence' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
