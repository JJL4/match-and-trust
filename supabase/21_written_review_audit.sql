-- Read-only configuration checks; all columns should be true.
select
 not has_table_privilege('anon','public.mt_client_reviews','SELECT') as anon_table_read_denied,
 not has_table_privilege('authenticated','public.mt_client_reviews','SELECT') as direct_member_read_denied,
 not has_table_privilege('authenticated','public.mt_client_reviews','UPDATE') as direct_member_update_denied,
 has_function_privilege('anon','public.mt_client_review_public_v2(text)','EXECUTE') as public_read_allowed,
 not has_function_privilege('anon','public.mt_client_review_queue_v2()','EXECUTE') as anon_queue_denied,
 not has_function_privilege('anon','public.mt_client_review_submit_v2(text,text,integer,integer,integer,boolean,text)','EXECUTE') as anon_submit_denied,
 not has_function_privilege('anon','public.mt_client_review_decide_v3(uuid,text,text,boolean)','EXECUTE') as anon_approval_denied,
 not has_function_privilege('authenticated','public.mt_client_review_decide(uuid,text,text)','EXECUTE') as legacy_direct_approval_denied;
select conname, pg_get_constraintdef(oid) as definition from pg_constraint
 where conrelid='public.mt_client_reviews'::regclass and conname in ('mt_review_text_length','mt_review_text_approval');
-- Count only; never print private feedback.
select count(*) filter(where review_text is not null) as written_submissions,
 count(*) filter(where review_text is not null and status='approved' and not text_checked) as invalid_approvals
from public.mt_client_reviews;
