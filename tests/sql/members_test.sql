\set ON_ERROR_STOP 0
-- Runs on the same database after rls_test.sql; admin 1111 already exists there.
insert into auth.users (id, email, last_sign_in_at) values
  ('11111111-1111-1111-1111-111111111111','admin@x', now()),
  ('44444444-4444-4444-4444-444444444444','lead@x', now()),
  ('55555555-5555-5555-5555-555555555555','other@x', now() - interval '3 years'),
  ('66666666-6666-6666-6666-666666666666','oldpro@x', now() - interval '3 years')
on conflict (id) do nothing;
insert into public.admins values ('11111111-1111-1111-1111-111111111111') on conflict do nothing;
insert into public.profiles (id, kind, full_name, licence_number, regulator) values ('66666666-6666-6666-6666-666666666666','lawyer','Pro Old','L1','LSO');
-- lead signs up with consent to marketing only, tries to forge email and admin fields
set role authenticated; set request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';
insert into members (id, first_name, email, country, locale, source, marketing_consent, contact_consent, lead_status, admin_note, consent_wording)
values (auth.uid(), 'Sara', 'forged@x', 'Iran', 'fa', 'news/x', true, false, 'closed', 'hi', '{"marketing":"Email me draw results","contact":"A consultant may contact me","page":"/fa/score/"}');
select 'M1 own row', email, lead_status, admin_note is null, marketing_consent_at is not null, contact_consent_at is null, consent_wording is null from members;
select 'M2 consent log', kind, granted, wording, source from members_consent_log;
insert into members (id, first_name, email) values ('55555555-5555-5555-5555-555555555555', 'Fake', 'x');
insert into assessments (member_id, kind, profile, crs) values (auth.uid(), 'quick', '{"age":30}', 458);
insert into assessments (member_id, kind, profile, crs) values ('55555555-5555-5555-5555-555555555555', 'quick', '{}', 1);
update members set contact_consent = true, lead_status = 'contacted', source = 'changed';
select 'M3 after consent change', contact_consent, contact_consent_at is not null, lead_status, source from members;
select 'M4 log rows', count(*) from members_consent_log;
-- other user sees nothing of the lead
set request.jwt.claim.sub = '55555555-5555-5555-5555-555555555555';
insert into members (id, first_name, email) values (auth.uid(), 'Ali', 'x');
select 'M5 other sees members (own only)', count(*) from members;
select 'M5b other sees assessments', count(*) from assessments;
select 'M5c other sees consent log', count(*) from members_consent_log;
update members set first_name = 'hacked' where id = '44444444-4444-4444-4444-444444444444';
-- anon sees nothing
reset role; set request.jwt.claim.sub = ''; set role anon;
select 'M6 anon members', count(*) from members;
-- admin sees all, can set status
reset role; set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
update members set lead_status = 'contacted', admin_note = 'called' where id = '44444444-4444-4444-4444-444444444444';
select 'M7 admin view', first_name, lead_status, admin_note from members order by first_name;
select 'M7b admin assessments', crs from assessments;
-- pro cannot delete own account through members function; admin purge removes the inactive lead only
set request.jwt.claim.sub = '66666666-6666-6666-6666-666666666666';
select public.delete_my_account();
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select public.purge_inactive_members();
reset role;
select 'M8 purged by owner', public.purge_inactive_members();
select 'M8b users left', email from auth.users order by email;
-- lead deletes own account: everything goes
set role authenticated; set request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';
select 'M9 delete', public.delete_my_account();
reset role;
select 'M9b left', (select count(*) from members), (select count(*) from assessments), (select count(*) from members_consent_log), (select count(*) from auth.users where email = 'lead@x');
