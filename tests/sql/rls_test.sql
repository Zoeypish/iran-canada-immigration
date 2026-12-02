\set ON_ERROR_STOP 0
insert into auth.users values ('11111111-1111-1111-1111-111111111111','admin@x'),('22222222-2222-2222-2222-222222222222','pro@x'),('33333333-3333-3333-3333-333333333333','evil@x');
insert into public.admins values ('11111111-1111-1111-1111-111111111111');
-- pro signs up and tries to self-approve
set role authenticated; set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
insert into profiles (id, kind, full_name, licence_number, regulator, status, phone) values ('22222222-2222-2222-2222-222222222222','consultant','Sara Test','R123456','CICC','approved','555');
select 'T1 pro status after insert (expect pending)', status from profiles;
update profiles set status='approved' where id = auth.uid();
select 'T2 after self-approve attempt (expect pending)', status from profiles;
-- pending pro cannot submit a case
insert into cases (professional_id, program, decision, decision_month, consent_confirmed, redaction_confirmed, evidence_path) values (auth.uid(),'study_permit','approved','2026-03-01',true,true,'22222222-2222-2222-2222-222222222222/a.pdf');
select 'T3 cases visible to pending pro (expect 0)', count(*) from cases;
-- evil user cannot read other profile
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
select 'T4 evil sees profiles (expect 0)', count(*) from profiles;
update profiles set full_name='hacked';
-- admin approves
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
update profiles set status='approved' where id='22222222-2222-2222-2222-222222222222';
select 'T5 admin approved', status, approved_at is not null, slug from profiles;
-- approved pro submits with forged status and wrong folder
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
insert into cases (professional_id, program, decision, decision_month, consent_confirmed, redaction_confirmed, evidence_path, status, verification_code) values (auth.uid(),'study_permit','approved','2026-03-01',true,true,'33333333-3333-3333-3333-333333333333/a.pdf','verified','IR-FAKE00');
insert into cases (professional_id, program, decision, decision_month, consent_confirmed, redaction_confirmed, evidence_path, status, verification_code) values (auth.uid(),'study_permit','approved','2026-03-01',true,true,'22222222-2222-2222-2222-222222222222/a.pdf','verified','IR-FAKE00');
insert into cases (professional_id, program, decision, decision_month, consent_confirmed, redaction_confirmed, evidence_path) values (auth.uid(),'express_entry','refused','2025-11-01',true,true,'22222222-2222-2222-2222-222222222222/b.pdf');
select 'T6 pro cases (expect 2 pending, null code)', status, verification_code from cases;
update cases set status='verified';
-- storage: pro uploads into own folder ok, other folder denied
insert into storage.objects (bucket_id, name) values ('evidence','22222222-2222-2222-2222-222222222222/a.pdf');
insert into storage.objects (bucket_id, name) values ('evidence','33333333-3333-3333-3333-333333333333/x.pdf');
-- public before verify
reset role; set request.jwt.claim.sub = ''; set role anon;
select 'T7 anon public pros (expect 1, 0 cases)', full_name, verified_cases from public_professionals;
select 'T7b anon cannot read profiles', count(*) from profiles;
-- admin verifies one, rejects other
reset role; set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
update cases set status='verified' where program='study_permit';
update cases set status='rejected', reviewer_note='unreadable' where program='express_entry';
select 'T8 admin view', program, status, verification_code ~ '^IR-[2-9A-HJKMNP-Z]{6}$', reviewed_at is not null from cases order by program;
select 'T8b admin sees evil-folder object? (expect 1 own pro obj)', count(*) from storage.objects;
reset role; set request.jwt.claim.sub = ''; set role anon;
select 'T9 anon stats', full_name, verified_cases, verified_approved, verified_refused from public_professionals;
select 'T9b anon programs', program, approved, refused from public_professional_programs;
select 'T9c anon code lookup', program, decision from public_verified_cases;
-- pro changes licence -> back to pending, disappears publicly
reset role; set role authenticated; set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
update profiles set licence_number='R999999' where id=auth.uid();
select 'T10 after identity change (expect pending)', status from profiles;
reset role; set request.jwt.claim.sub = ''; set role anon;
select 'T10b anon pros (expect 0)', count(*) from public_professionals;
