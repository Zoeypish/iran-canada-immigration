-- Score check members (leads), their saved assessments and a consent log.
-- Run once in the Supabase SQL editor after schema.sql (Project > SQL Editor > New query > paste > Run).
-- Safe to re-run: every statement is idempotent.
--
-- Privacy: each person sees and changes only their own rows; only admins see everyone.
-- Consent changes are written to members_consent_log by a trigger, with the exact wording
-- shown, so consent can be proved later (CASL record keeping).

-- ---------------------------------------------------------------- members
create table if not exists public.members (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null check (char_length(first_name) between 1 and 60),
  email text not null check (char_length(email) <= 254),         -- copied from auth.users by the trigger
  country text check (char_length(country) <= 60),
  locale text not null default 'fa' check (locale in ('fa', 'en')),
  source text check (char_length(source) <= 200),                -- page where they signed up
  marketing_consent boolean not null default false,               -- "email me draw results and news"
  marketing_consent_at timestamptz,
  contact_consent boolean not null default false,                 -- "a verified consultant may contact me"
  contact_consent_at timestamptz,
  lead_status text not null default 'new' check (lead_status in ('new', 'contacted', 'closed')),  -- admin only
  admin_note text check (char_length(admin_note) <= 1000),                                         -- admin only
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.members enable row level security;

create table if not exists public.members_consent_log (
  id bigint generated always as identity primary key,
  member_id uuid not null references public.members (id) on delete cascade,
  kind text not null check (kind in ('marketing', 'contact')),
  granted boolean not null,
  wording text check (char_length(wording) <= 600),
  locale text,
  source text,
  at timestamptz not null default now()
);
alter table public.members_consent_log enable row level security;

-- The client may send consent_wording with an insert or update; it is logged, never stored on the row.
alter table public.members add column if not exists consent_wording jsonb;

create or replace function public.members_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.email := coalesce((select u.email from auth.users u where u.id = new.id), new.email);
  if not public.is_admin() then
    if tg_op = 'INSERT' then
      new.lead_status := 'new';
      new.admin_note := null;
    else
      new.lead_status := old.lead_status;
      new.admin_note := old.admin_note;
      new.created_at := old.created_at;
      new.source := old.source;
    end if;
  end if;
  if tg_op = 'INSERT' or new.marketing_consent is distinct from old.marketing_consent then
    new.marketing_consent_at := case when tg_op = 'INSERT' and not new.marketing_consent then null else now() end;
  else
    new.marketing_consent_at := old.marketing_consent_at;
  end if;
  if tg_op = 'INSERT' or new.contact_consent is distinct from old.contact_consent then
    new.contact_consent_at := case when tg_op = 'INSERT' and not new.contact_consent then null else now() end;
  else
    new.contact_consent_at := old.contact_consent_at;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists members_guard on public.members;
create trigger members_guard before insert or update on public.members
  for each row execute function public.members_guard();

create or replace function public.members_log_consent() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'INSERT' and new.marketing_consent) or (tg_op = 'UPDATE' and new.marketing_consent is distinct from old.marketing_consent) then
    insert into public.members_consent_log (member_id, kind, granted, wording, locale, source)
    values (new.id, 'marketing', new.marketing_consent, left(new.consent_wording ->> 'marketing', 600), new.locale, left(new.consent_wording ->> 'page', 200));
  end if;
  if (tg_op = 'INSERT' and new.contact_consent) or (tg_op = 'UPDATE' and new.contact_consent is distinct from old.contact_consent) then
    insert into public.members_consent_log (member_id, kind, granted, wording, locale, source)
    values (new.id, 'contact', new.contact_consent, left(new.consent_wording ->> 'contact', 600), new.locale, left(new.consent_wording ->> 'page', 200));
  end if;
  if new.consent_wording is not null then
    update public.members set consent_wording = null where id = new.id;
  end if;
  return null;
end $$;

drop trigger if exists members_log_consent on public.members;
create trigger members_log_consent after insert or update of marketing_consent, contact_consent on public.members
  for each row execute function public.members_log_consent();

drop policy if exists "own member read" on public.members;
create policy "own member read" on public.members for select using (id = auth.uid() or public.is_admin());
drop policy if exists "own member insert" on public.members;
create policy "own member insert" on public.members for insert with check (id = auth.uid());
drop policy if exists "own member update" on public.members;
create policy "own member update" on public.members for update using (id = auth.uid() or public.is_admin());

drop policy if exists "consent log read" on public.members_consent_log;
create policy "consent log read" on public.members_consent_log for select using (member_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------- assessments
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members (id) on delete cascade,
  kind text not null check (kind in ('quick', 'detailed')),
  profile jsonb not null check (pg_column_size(profile) < 8000),   -- engine input, rescored on every view
  answers jsonb check (pg_column_size(answers) < 8000),            -- quick form answers, to edit later
  crs int check (crs between 0 and 1200),
  fsw int check (fsw between 0 and 100),
  source text check (char_length(source) <= 200),
  created_at timestamptz not null default now()
);
alter table public.assessments enable row level security;
create index if not exists assessments_member_idx on public.assessments (member_id, created_at desc);

drop policy if exists "own assessments read" on public.assessments;
create policy "own assessments read" on public.assessments for select using (member_id = auth.uid() or public.is_admin());
drop policy if exists "own assessments insert" on public.assessments;
create policy "own assessments insert" on public.assessments for insert with check (member_id = auth.uid());
drop policy if exists "own assessments delete" on public.assessments;
create policy "own assessments delete" on public.assessments for delete using (member_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------- account deletion and retention
-- A member deletes their own login, member row, assessments and consent log in one call.
-- Professionals and admins are refused here (their accounts carry verified records).
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if exists (select 1 from public.profiles where id = auth.uid()) or public.is_admin() then
    raise exception 'professional and admin accounts are deleted by the site owner';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

-- Deletes members who have not signed in for 2 years (the privacy page promises this).
-- Not callable through the website's API: run it from the SQL editor, or schedule it (see supabase/SETUP.md).
create or replace function public.purge_inactive_members() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  with gone as (
    delete from auth.users u
    using public.members m
    where m.id = u.id
      and coalesce(u.last_sign_in_at, m.created_at) < now() - interval '2 years'
      and not exists (select 1 from public.profiles p where p.id = u.id)
      and not exists (select 1 from public.admins a where a.user_id = u.id)
    returning u.id
  ) select count(*) into n from gone;
  return n;
end $$;

-- ---------------------------------------------------------------- table privileges
grant select, insert, update on public.members to authenticated;
grant select on public.members_consent_log to authenticated;
grant select, insert, delete on public.assessments to authenticated;
revoke all on public.members, public.members_consent_log, public.assessments from anon;
revoke execute on function public.delete_my_account(), public.purge_inactive_members() from public, anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;
