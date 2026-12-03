-- Additive migration. Requires v1.0 mt_providers and mt_is_moderator().
-- No sample reviews are migrated. Reviewer accounts must be explicitly enrolled.
begin;
create table if not exists public.mt_client_reviewers (
 user_id uuid primary key references auth.users(id) on delete cascade,
 practice boolean not null default true,
 enabled boolean not null default true
);
create table if not exists public.mt_client_reviews (
 id uuid primary key default gen_random_uuid(),
 reviewer_id uuid not null references auth.users(id) on delete cascade,
 provider_id text not null references public.mt_providers(id),
 practice boolean not null,
 interaction text not null check(interaction in ('consultation','representation')),
 overall integer not null check(overall between 1 and 5),
 communication integer not null check(communication between 1 and 5),
 cost_clarity integer not null check(cost_clarity between 1 and 5),
 status text not null default 'pending' check(status in ('pending','approved','rejected','withdrawn')),
 verification_method text check(verification_method in ('practice','consented_provider_confirmation','redacted_evidence_seen')),
 moderated_by uuid references auth.users(id) on delete set null,
 moderated_at timestamptz,
 created_at timestamptz not null default now(),
 unique(reviewer_id,provider_id),
 check(status <> 'approved' or (verification_method is not null and moderated_at is not null and ((practice and verification_method='practice') or (not practice and verification_method in ('consented_provider_confirmation','redacted_evidence_seen')))))
);
alter table public.mt_client_reviewers enable row level security;
alter table public.mt_client_reviews enable row level security;
revoke all on public.mt_client_reviewers,public.mt_client_reviews from public,anon,authenticated;
-- No direct table access. Functions explicitly project and authorize fields.
create or replace function public.mt_client_review_access()
returns table(practice boolean) language sql stable security definer set search_path='' as $$
 select a.practice from public.mt_client_reviewers a where a.user_id=auth.uid() and a.enabled and not public.mt_is_moderator();
$$;
create or replace function public.mt_client_review_mine(p_provider text)
returns table(id uuid,status text,practice boolean) language sql stable security definer set search_path='' as $$
 select r.id,r.status,r.practice from public.mt_client_reviews r where r.reviewer_id=auth.uid() and r.provider_id=p_provider;
$$;
create or replace function public.mt_client_review_submit(p_provider text,p_interaction text,p_overall integer,p_communication integer,p_cost integer,p_attested boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_practice boolean; v_id uuid;
begin
 select a.practice into v_practice from public.mt_client_reviewers a where a.user_id=auth.uid() and a.enabled for share;
 if not found or public.mt_is_moderator() then raise exception 'Enrolled non-moderator reviewer required' using errcode='42501'; end if;
 if p_attested is distinct from true then raise exception 'Consent and attestation required'; end if;
 if not exists(select 1 from public.mt_providers p where p.id=p_provider and p.active and p.kind='Private practice') then raise exception 'Active private practice required'; end if;
 if p_interaction is null or p_interaction not in ('consultation','representation') or p_overall is null or p_overall not between 1 and 5 or p_communication is null or p_communication not between 1 and 5 or p_cost is null or p_cost not between 1 and 5 then raise exception 'Invalid review responses'; end if;
 insert into public.mt_client_reviews(reviewer_id,provider_id,practice,interaction,overall,communication,cost_clarity)
 values(auth.uid(),p_provider,v_practice,p_interaction,p_overall,p_communication,p_cost)
 on conflict(reviewer_id,provider_id) do nothing returning id into v_id;
 if v_id is null then raise exception 'A review already exists for this provider'; end if;
 return v_id;
end; $$;
create or replace function public.mt_client_review_withdraw(p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 update public.mt_client_reviews r set status='withdrawn' where r.id=p_id and r.reviewer_id=auth.uid() and r.status in ('pending','approved','rejected');
 return found;
end; $$;
create or replace function public.mt_client_review_public(p_provider text)
returns table(alias text,interaction text,overall integer,communication integer,cost_clarity integer,review_month text)
language sql stable security definer set search_path='' as $$
 select 'Renter '||left(r.id::text,8),r.interaction,r.overall,r.communication,r.cost_clarity,to_char(r.created_at at time zone 'UTC','YYYY-MM')
 from public.mt_client_reviews r join public.mt_providers p on p.id=r.provider_id
 where r.provider_id=p_provider and p.active and p.kind='Private practice' and r.status='approved' and not r.practice and r.verification_method in ('consented_provider_confirmation','redacted_evidence_seen') order by r.created_at desc limit 100;
$$;
create or replace function public.mt_client_review_queue()
returns table(id uuid,reviewer_id uuid,provider_id text,provider_name text,practice boolean,interaction text,overall integer,communication integer,cost_clarity integer,status text,verification_method text,created_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 return query select r.id,r.reviewer_id,r.provider_id,p.name,r.practice,r.interaction,r.overall,r.communication,r.cost_clarity,r.status,r.verification_method,r.created_at from public.mt_client_reviews r join public.mt_providers p on p.id=r.provider_id order by (r.status='pending') desc,r.created_at desc;
end; $$;
create or replace function public.mt_client_review_decide(p_id uuid,p_action text,p_method text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_review public.mt_client_reviews%rowtype;
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 select * into v_review from public.mt_client_reviews where id=p_id for update;
 if not found or v_review.reviewer_id=auth.uid() then return false; end if;
 if p_action='approve' and v_review.status='pending' then
   if v_review.practice then
     if p_method is distinct from 'practice' then return false; end if;
   else
     if p_method is null or p_method not in ('consented_provider_confirmation','redacted_evidence_seen') then return false; end if;
     if not exists(select 1 from public.mt_providers p where p.id=v_review.provider_id and p.active and p.kind='Private practice') then return false; end if;
   end if;
   update public.mt_client_reviews set status='approved',verification_method=p_method,moderated_by=auth.uid(),moderated_at=now() where id=p_id;
   return true;
 elsif p_action='reject' and v_review.status in ('pending','approved') then
   update public.mt_client_reviews set status='rejected',verification_method=null,moderated_by=auth.uid(),moderated_at=now() where id=p_id;
   return true;
 end if;
 return false;
end; $$;
revoke all on function public.mt_client_review_access(),public.mt_client_review_mine(text),public.mt_client_review_submit(text,text,integer,integer,integer,boolean),public.mt_client_review_withdraw(uuid),public.mt_client_review_public(text),public.mt_client_review_queue(),public.mt_client_review_decide(uuid,text,text) from public,anon,authenticated;
grant execute on function public.mt_client_review_public(text) to anon,authenticated;
grant execute on function public.mt_client_review_access(),public.mt_client_review_mine(text),public.mt_client_review_submit(text,text,integer,integer,integer,boolean),public.mt_client_review_withdraw(uuid),public.mt_client_review_queue(),public.mt_client_review_decide(uuid,text,text) to authenticated;
commit;
