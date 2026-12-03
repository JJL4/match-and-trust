-- Run in SQL Editor, not in the public application. No emails or case details.
select status,practice,count(*) as total from public.mt_client_reviews group by status,practice order by practice,status;
select count(*) as practice_public_candidates from public.mt_client_reviews where practice and status='approved' and verification_method <> 'practice';
-- Expected: 0. Public RPC explicitly excludes every practice record.
-- Optional cleanup after testing (uncomment only if desired):
-- delete from public.mt_client_reviews where practice;
