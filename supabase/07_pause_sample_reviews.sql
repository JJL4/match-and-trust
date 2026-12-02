-- OPTIONAL: after v0.9 deployment, retire the old sample review endpoints.
-- Keeps old records and moderator authentication intact. Does not touch experiment sessions.
REVOKE EXECUTE ON FUNCTION public.mt_submit_sample_review(uuid,text,integer,text), public.mt_public_sample_reviews() FROM public, anon, authenticated;
-- Rollback only if intentionally returning to v0.8:
-- GRANT EXECUTE ON FUNCTION public.mt_submit_sample_review(uuid,text,integer,text), public.mt_public_sample_reviews() TO anon, authenticated;
