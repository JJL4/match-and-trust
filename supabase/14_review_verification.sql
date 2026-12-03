-- v1.3. Apply after 11_client_reviews.sql. No evidence files or case details.
begin;
alter table public.mt_client_reviews add column if not exists decision_reason text
  check(decision_reason in ('interaction_checked','practice_only','interaction_unconfirmed','ineligible','conflict_of_interest','privacy_or_consent','withdrawal_request','policy_violation'));
create table if not exists public.mt_client_review_checks (
  review_id uuid primary key references public.mt_client_reviews(id) on delete cascade,
  method text not null check(method in ('practice','consented_provider_confirmation','redacted_evidence_seen')),
  checked_by uuid references auth.users(id) on delete set null,
  checked_at timestamptz not null default now()
);
create table if not exists public.mt_client_review_events (
  event_id bigint generated always as identity primary key,
  review_id uuid not null references public.mt_client_reviews(id) on delete cascade,
  event text not null check(event in ('submitted','verification_recorded','approved','rejected','withdrawn')),
  actor_id uuid references auth.users(id) on delete set null,
  method text,
  reason text,
  occurred_at timestamptz not null default now()
);
alter table public.mt_client_review_checks enable row level security;
alter table public.mt_client_review_events enable row level security;
revoke all on public.mt_client_review_checks,public.mt_client_review_events from public,anon,authenticated;
create or replace function public.mt_client_review_log_status()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_OP='INSERT' then
  insert into public.mt_client_review_events(review_id,event,actor_id) values(new.id,'submitted',auth.uid());
 elsif new.status is distinct from old.status and new.status in ('approved','rejected','withdrawn') then
  insert into public.mt_client_review_events(review_id,event,actor_id,method,reason)
  values(new.id,new.status,auth.uid(),case when new.status='approved' then new.verification_method end,case when new.status in ('approved','rejected') then new.decision_reason end);
 end if;
 return new;
end; $$;
drop trigger if exists mt_client_review_log_status on public.mt_client_reviews;
create trigger mt_client_review_log_status after insert or update of status on public.mt_client_reviews
for each row execute function public.mt_client_review_log_status();
create or replace function public.mt_client_review_record_check(p_id uuid,p_method text,p_interaction_checked boolean,p_consent_checked boolean,p_no_material_retained boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare r public.mt_client_reviews%rowtype;
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 select * into r from public.mt_client_reviews where id=p_id for update;
 if not found or r.status<>'pending' or r.reviewer_id=auth.uid() then return false; end if;
 if p_interaction_checked is distinct from true or p_consent_checked is distinct from true or p_no_material_retained is distinct from true then return false; end if;
 if p_method is null or (r.practice and p_method<>'practice') or (not r.practice and p_method not in ('consented_provider_confirmation','redacted_evidence_seen')) then return false; end if;
 insert into public.mt_client_review_checks(review_id,method,checked_by,checked_at) values(r.id,p_method,auth.uid(),now())
 on conflict(review_id) do update set method=excluded.method,checked_by=excluded.checked_by,checked_at=excluded.checked_at;
 insert into public.mt_client_review_events(review_id,event,actor_id,method) values(r.id,'verification_recorded',auth.uid(),p_method);
 return true;
end; $$;
create or replace function public.mt_client_review_decide_v2(p_id uuid,p_action text,p_reason text)
returns boolean language plpgsql security definer set search_path='' as $$
declare r public.mt_client_reviews%rowtype; c public.mt_client_review_checks%rowtype;
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 select * into r from public.mt_client_reviews where id=p_id for update;
 if not found or r.reviewer_id=auth.uid() then return false; end if;
 if p_action='approve' and r.status='pending' then
   select * into c from public.mt_client_review_checks where review_id=p_id;
   if not found or c.checked_by is null then return false; end if;
   if (r.practice and c.method<>'practice') or (not r.practice and c.method not in ('consented_provider_confirmation','redacted_evidence_seen')) then return false; end if;
   if not r.practice and not exists(select 1 from public.mt_providers p where p.id=r.provider_id and p.active and p.kind='Private practice') then return false; end if;
   update public.mt_client_reviews set status='approved',verification_method=c.method,moderated_by=auth.uid(),moderated_at=now(),decision_reason=case when r.practice then 'practice_only' else 'interaction_checked' end where id=p_id;
   return true;
 elsif p_action='reject' and r.status in ('pending','approved') then
   if p_reason is null or p_reason not in ('interaction_unconfirmed','ineligible','conflict_of_interest','privacy_or_consent','withdrawal_request','policy_violation') then return false; end if;
   update public.mt_client_reviews set status='rejected',verification_method=null,moderated_by=auth.uid(),moderated_at=now(),decision_reason=p_reason where id=p_id;
   return true;
 end if;
 return false;
end; $$;
create or replace function public.mt_client_review_check_queue()
returns table(review_id uuid,method text,checked_by uuid,checked_at timestamptz,decision_reason text)
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 return query select r.id,c.method,c.checked_by,c.checked_at,r.decision_reason from public.mt_client_reviews r left join public.mt_client_review_checks c on c.review_id=r.id;
end; $$;
create or replace function public.mt_client_review_history(p_id uuid)
returns table(event_id bigint,event text,actor_id uuid,method text,reason text,occurred_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 return query select e.event_id,e.event,e.actor_id,e.method,e.reason,e.occurred_at from public.mt_client_review_events e where e.review_id=p_id order by e.event_id;
end; $$;
-- Disable the old direct approval path. Existing v1.2 pages can still read and submit,
-- but moderators need the v1.3 frontend to make decisions.
revoke all on function public.mt_client_review_decide(uuid,text,text) from public,anon,authenticated;
revoke all on function public.mt_client_review_log_status(),public.mt_client_review_record_check(uuid,text,boolean,boolean,boolean),public.mt_client_review_decide_v2(uuid,text,text),public.mt_client_review_check_queue(),public.mt_client_review_history(uuid) from public,anon,authenticated;
grant execute on function public.mt_client_review_record_check(uuid,text,boolean,boolean,boolean),public.mt_client_review_decide_v2(uuid,text,text),public.mt_client_review_check_queue(),public.mt_client_review_history(uuid) to authenticated;
commit;
