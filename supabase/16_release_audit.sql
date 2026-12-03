-- Read-only release audit. Run as project administrator. Does not prove RLS isolation.
-- Expected: all rows rls_enabled=true; no missing tables.
with expected(name) as (values ('mt_study_sessions'),('mt_moderators'),('mt_sample_reviews'),('mt_providers'),('mt_client_reviewers'),('mt_client_reviews'),('mt_client_review_checks'),('mt_client_review_events'))
select e.name, c.oid is not null as exists, coalesce(c.relrowsecurity,false) as rls_enabled
from expected e left join pg_namespace n on n.nspname='public'
left join pg_class c on c.relnamespace=n.oid and c.relname=e.name and c.relkind='r' order by e.name;
-- Expected: zero rows. Direct access to private records must be denied.
with private_tables(name) as (values ('mt_study_sessions'),('mt_moderators'),('mt_sample_reviews'),('mt_client_reviewers'),('mt_client_reviews'),('mt_client_review_checks'),('mt_client_review_events'),('mt_study_report')),
roles(role_name) as (values ('anon'),('authenticated')),
privileges(privilege) as (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'))
select name,role_name,privilege from private_tables cross join roles cross join privileges
where has_table_privilege(role_name,format('public.%I',name),privilege);
-- Expected: true, false, false, false, true (in this order).
select has_table_privilege('anon','public.mt_providers','SELECT') as public_catalog_read,
 has_table_privilege('anon','public.mt_providers','INSERT') as anonymous_insert,
 has_table_privilege('anon','public.mt_providers','UPDATE') as anonymous_update,
 has_table_privilege('authenticated','public.mt_providers','DELETE') as authenticated_delete,
 has_function_privilege('anon','public.mt_client_review_public(text)','EXECUTE') as public_review_read;
-- Expected: all false. Authenticated moderator RPCs still require runtime allowlist tests.
select has_function_privilege('authenticated','public.mt_client_review_decide(uuid,text,text)','EXECUTE') as legacy_approval_allowed,
 has_function_privilege('anon','public.mt_client_review_record_check(uuid,text,boolean,boolean,boolean)','EXECUTE') as anonymous_verification_allowed,
 has_function_privilege('anon','public.mt_client_review_decide_v2(uuid,text,text)','EXECUTE') as anonymous_approval_allowed,
 has_function_privilege('anon','public.mt_client_review_history(uuid)','EXECUTE') as anonymous_history_allowed;
-- Expected: 37 active providers if no independent edits; practice feedback is never public.
select count(*) filter(where active) as active_providers,count(*) filter(where not active) as archived_providers from public.mt_providers;
select status,practice,count(*) from public.mt_client_reviews group by status,practice order by practice,status;
select count(*) as real_approved_without_new_check from public.mt_client_reviews r left join public.mt_client_review_checks c on c.review_id=r.id where r.status='approved' and not r.practice and c.review_id is null;
-- Legacy approved reviews can predate verification history; investigate rather than fabricate a check.
