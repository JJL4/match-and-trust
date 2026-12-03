-- Additive v1.6 migration. Run as project administrator after v1.5.
begin;
create table if not exists public.mt_study_cohorts (
 id uuid primary key default gen_random_uuid(),
 label text not null check(char_length(label) between 1 and 80),
 kind text not null check(kind in ('practice','intake','matching')),
 created_at timestamptz not null default now()
);
alter table public.mt_study_cohorts enable row level security;
revoke all on public.mt_study_cohorts from public, anon, authenticated;
alter table public.mt_study_sessions add column if not exists cohort_id uuid references public.mt_study_cohorts(id) on delete restrict;
alter table public.mt_study_sessions add column if not exists reached_at timestamptz;
create index if not exists mt_study_sessions_cohort_idx on public.mt_study_sessions(cohort_id);
-- Existing sessions intentionally stay unclassified. No automatic deletion or promotion.
create or replace function public.mt_study_admin_cohorts() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'label',c.label,'kind',c.kind,'created_at',c.created_at) order by c.created_at desc) from public.mt_study_cohorts c),'[]'::jsonb);
end; $$;
create or replace function public.mt_study_admin_create_cohort(p_label text,p_kind text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 if p_label is null or char_length(btrim(p_label)) not between 1 and 80 or p_kind is null or p_kind not in ('practice','intake','matching') then raise exception 'Invalid cohort'; end if;
 insert into public.mt_study_cohorts(label,kind) values(btrim(p_label),p_kind) returning id into new_id;
 return new_id;
end; $$;
create or replace function public.mt_study_admin_invites(p_cohort uuid,p_count integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare output jsonb;
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 if p_count is null or p_count not between 1 and 30 or not exists(select 1 from public.mt_study_cohorts where id=p_cohort) then raise exception 'Select a cohort and 1–30 invitations'; end if;
 with inserted as (insert into public.mt_study_sessions(cohort_id) select p_cohort from generate_series(1,p_count) returning id,invite_token,expires_at)
 select jsonb_agg(jsonb_build_object('id',id,'token',invite_token,'expires_at',expires_at)) into output from inserted;
 return output;
end; $$;
-- No invite tokens returned here, including for legacy records.
create or replace function public.mt_study_admin_sessions(p_cohort uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'issued_at',s.issued_at,'expires_at',s.expires_at,'reached_at',s.reached_at,'consented_at',s.consented_at,'updated_at',s.updated_at,'revoked',s.revoked,'intake_started',s.intake_started,'intake_completed',s.intake_completed,'matches_shown',s.matches_shown,'matches_saved',s.matches_saved,'more_clicked',s.more_clicked,'client_clicked',s.client_clicked,'pack_clicked',s.pack_clicked,'finished',s.finished) order by s.issued_at desc,s.id) from public.mt_study_sessions s where s.cohort_id is not distinct from p_cohort),'[]'::jsonb);
end; $$;
create or replace function public.mt_study_admin_action(p_cohort uuid,p_id uuid,p_action text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare r public.mt_study_sessions%rowtype; k text;
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 select * into r from public.mt_study_sessions where id=p_id and cohort_id is not distinct from p_cohort for update;
 if not found then return false; end if;
 select kind into k from public.mt_study_cohorts where id=r.cohort_id;
 if p_action='revoke' then
  update public.mt_study_sessions set revoked=true where id=r.id;
 elsif p_action='reached' and k in ('intake','matching') and not r.revoked then
  update public.mt_study_sessions set reached_at=coalesce(reached_at,now()) where id=r.id;
 elsif p_action='undo_reached' and k in ('intake','matching') and not r.revoked and r.consented_at is null then
  update public.mt_study_sessions set reached_at=null where id=r.id;
 elsif p_action='delete_practice' and k='practice' then
  -- Existing sample review rows cascade; real client reviews are unrelated.
  delete from public.mt_study_sessions where id=r.id;
 else return false;
 end if;
 return true;
end; $$;
revoke all on function public.mt_study_admin_cohorts(),public.mt_study_admin_create_cohort(text,text),public.mt_study_admin_invites(uuid,integer),public.mt_study_admin_sessions(uuid),public.mt_study_admin_action(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.mt_study_admin_cohorts(),public.mt_study_admin_create_cohort(text,text),public.mt_study_admin_invites(uuid,integer),public.mt_study_admin_sessions(uuid),public.mt_study_admin_action(uuid,uuid,text) to authenticated;
commit;
