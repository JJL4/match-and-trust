-- Read-only checks. Expected: false, false, true, false, true.
select
 has_table_privilege('anon','public.mt_sample_reviews','SELECT') as anon_direct_read,
 has_table_privilege('authenticated','public.mt_moderators','INSERT') as user_can_grant_role,
 has_function_privilege('anon','public.mt_public_sample_reviews()','EXECUTE') as anon_can_read_approved,
 has_function_privilege('anon','public.mt_moderate_sample_review(uuid,text)','EXECUTE') as anon_can_moderate,
 has_function_privilege('authenticated','public.mt_moderate_sample_review(uuid,text)','EXECUTE') as signed_in_can_call_moderation;
-- Last true means the function can be called, not that access is granted:
-- the function itself checks the moderator allowlist on each call.
select status,count(*) from public.mt_sample_reviews group by status;
