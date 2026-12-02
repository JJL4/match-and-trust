-- Run as project owner. Read-only sanity checks, not a substitute for client-role testing.
select count(*) as total, count(*) filter(where active) as active, count(*) filter(where not active) as archived from public.mt_providers;
select id,name,kind,source_checked_on,active from public.mt_providers order by name;
select policyname,roles,cmd,qual,with_check from pg_policies where schemaname='public' and tablename='mt_providers' order by policyname;
