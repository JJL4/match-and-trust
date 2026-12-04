-- v1.6.2: apply after 11 and 14. Existing ratings, IDs and review history are preserved.
-- Old rating-only clients still work; written content requires explicit moderation.
begin;
alter table public.mt_client_reviews add column if not exists review_text text;
alter table public.mt_client_reviews add column if not exists text_checked boolean not null default false;
alter table public.mt_client_reviews drop constraint if exists mt_review_text_length;
alter table public.mt_client_reviews add constraint mt_review_text_length check(review_text is null or char_length(review_text) between 1 and 500);
alter table public.mt_client_reviews drop constraint if exists mt_review_text_approval;
alter table public.mt_client_reviews add constraint mt_review_text_approval check(status <> 'approved' or review_text is null or text_checked);

create or replace function public.mt_client_review_submit_v2(p_provider text,p_interaction text,p_overall integer,p_communication integer,p_cost integer,p_attested boolean,p_review_text text)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid; v_text text;
begin
 v_text := nullif(btrim(p_review_text, E' \t\n\r'), '');
 if char_length(v_text)>500 then raise exception 'Written feedback must be 500 characters or fewer'; end if;
 -- Reuse enrollment, provider, ratings, consent and duplicate checks from v1.2.
 v_id := public.mt_client_review_submit(p_provider,p_interaction,p_overall,p_communication,p_cost,p_attested);
 update public.mt_client_reviews set review_text=v_text where id=v_id and reviewer_id=auth.uid();
 return v_id;
end; $$;

create or replace function public.mt_client_review_public_v2(p_provider text)
returns table(alias text,interaction text,overall integer,communication integer,cost_clarity integer,review_month text,review_text text)
language sql stable security definer set search_path='' as $$
 select 'Renter '||left(r.id::text,8),r.interaction,r.overall,r.communication,r.cost_clarity,to_char(r.created_at at time zone 'UTC','YYYY-MM'),case when r.text_checked then r.review_text else null end
 from public.mt_client_reviews r join public.mt_providers p on p.id=r.provider_id
 where r.provider_id=p_provider and p.active and p.kind='Private practice' and r.status='approved' and not r.practice and r.verification_method in ('consented_provider_confirmation','redacted_evidence_seen') order by r.created_at desc limit 100;
$$;

create or replace function public.mt_client_review_queue_v2()
returns table(id uuid,reviewer_id uuid,provider_id text,provider_name text,practice boolean,interaction text,overall integer,communication integer,cost_clarity integer,status text,verification_method text,created_at timestamptz,review_text text)
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 return query select r.id,r.reviewer_id,r.provider_id,p.name,r.practice,r.interaction,r.overall,r.communication,r.cost_clarity,r.status,r.verification_method,r.created_at,r.review_text from public.mt_client_reviews r join public.mt_providers p on p.id=r.provider_id order by (r.status='pending') desc,r.created_at desc;
end; $$;

create or replace function public.mt_client_review_decide_v2(p_id uuid,p_action text,p_reason text)
returns boolean language plpgsql security definer set search_path='' as $$
declare r public.mt_client_reviews%rowtype; c public.mt_client_review_checks%rowtype;
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 select * into r from public.mt_client_reviews where id=p_id for update;
 if not found or r.reviewer_id=auth.uid() then return false; end if;
 if p_action='approve' and r.status='pending' then
   -- Old UI cannot inspect written feedback. Use v3 for written reviews.
   if r.review_text is not null then return false; end if;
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

create or replace function public.mt_client_review_decide_v3(p_id uuid,p_action text,p_reason text,p_text_checked boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare r public.mt_client_reviews%rowtype; c public.mt_client_review_checks%rowtype;
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 select * into r from public.mt_client_reviews where id=p_id for update;
 if not found or r.reviewer_id=auth.uid() then return false; end if;
 if p_action='approve' and r.status='pending' then
   if r.review_text is not null and p_text_checked is distinct from true then return false; end if;
   select * into c from public.mt_client_review_checks where review_id=p_id;
   if not found or c.checked_by is null then return false; end if;
   if (r.practice and c.method<>'practice') or (not r.practice and c.method not in ('consented_provider_confirmation','redacted_evidence_seen')) then return false; end if;
   if not r.practice and not exists(select 1 from public.mt_providers p where p.id=r.provider_id and p.active and p.kind='Private practice') then return false; end if;
   update public.mt_client_reviews set status='approved',text_checked=(r.review_text is not null and p_text_checked is true),verification_method=c.method,moderated_by=auth.uid(),moderated_at=now(),decision_reason=case when r.practice then 'practice_only' else 'interaction_checked' end where id=p_id;
   return true;
 elsif p_action='reject' and r.status in ('pending','approved') then
   if p_reason is null or p_reason not in ('interaction_unconfirmed','ineligible','conflict_of_interest','privacy_or_consent','withdrawal_request','policy_violation') then return false; end if;
   update public.mt_client_reviews set status='rejected',verification_method=null,moderated_by=auth.uid(),moderated_at=now(),decision_reason=p_reason where id=p_id;
   return true;
 end if;
 return false;
end; $$;

revoke all on function public.mt_client_review_submit_v2(text,text,integer,integer,integer,boolean,text),public.mt_client_review_public_v2(text),public.mt_client_review_queue_v2(),public.mt_client_review_decide_v3(uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function public.mt_client_review_public_v2(text) to anon,authenticated;
grant execute on function public.mt_client_review_submit_v2(text,text,integer,integer,integer,boolean,text),public.mt_client_review_queue_v2(),public.mt_client_review_decide_v3(uuid,text,text,boolean) to authenticated;
-- Preserve explicit v1.3 access rules.
revoke all on function public.mt_client_review_decide_v2(uuid,text,text) from public,anon,authenticated;
grant execute on function public.mt_client_review_decide_v2(uuid,text,text) to authenticated;
revoke all on public.mt_client_reviews from public,anon,authenticated;
commit;
