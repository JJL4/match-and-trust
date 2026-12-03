-- Read-only sanity checks. Run in Supabase SQL Editor as project administrator.
select status,practice,count(*) from public.mt_client_reviews group by status,practice order by practice,status;
select event,count(*) from public.mt_client_review_events group by event order by event;
-- Legacy v1.2 approvals have no separate recorded check. Do not fabricate history.
select r.id,r.practice,r.status,r.moderated_at from public.mt_client_reviews r
left join public.mt_client_review_checks c on c.review_id=r.id
where r.status='approved' and c.review_id is null;
-- Expected all false for old decision and anonymous access to new moderator functions.
select has_function_privilege('authenticated','public.mt_client_review_decide(uuid,text,text)','execute') as old_decision_allowed,
 has_function_privilege('anon','public.mt_client_review_record_check(uuid,text,boolean,boolean,boolean)','execute') as anon_check_allowed,
 has_function_privilege('anon','public.mt_client_review_history(uuid)','execute') as anon_history_allowed;
-- Expected 0: practice ratings cannot have a genuine verification method.
select count(*) as invalid_practice_checks from public.mt_client_review_checks c join public.mt_client_reviews r on r.id=c.review_id where r.practice and c.method<>'practice';
