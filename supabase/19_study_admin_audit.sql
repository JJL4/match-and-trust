-- Read-only checks, run as SQL editor administrator. Runtime role testing is still needed.
select relname,relrowsecurity from pg_class where oid in ('public.mt_study_cohorts'::regclass,'public.mt_study_sessions'::regclass);
select role_name,table_name,privilege from (values ('anon'),('authenticated')) r(role_name)
cross join (values ('public.mt_study_cohorts'),('public.mt_study_sessions')) t(table_name)
cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER')) p(privilege)
where has_table_privilege(role_name,table_name,privilege); -- expect zero rows
select p.proname,has_function_privilege('anon',p.oid,'EXECUTE') as anon_can_execute,has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'mt_study_admin_%'; -- false,true on five functions
select coalesce(c.kind,'legacy') as kind,count(*) from public.mt_study_sessions s left join public.mt_study_cohorts c on c.id=s.cohort_id group by 1;
