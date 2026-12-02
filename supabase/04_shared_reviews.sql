-- Additive migration. Run after 01_experiments.sql. Does not change experiment records.
begin;
create table if not exists public.mt_moderators (
 user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.mt_sample_reviews (
 id uuid primary key default gen_random_uuid(),
 study_id uuid not null unique references public.mt_study_sessions(id) on delete cascade,
 lawyer_id text not null check (lawyer_id in ('A','B','C','D','E','F','G','H','I','J','K','L','M','N','O')),
 rating integer not null check (rating between 1 and 5),
 feedback_code text not null check (feedback_code in ('clear','cost','language','unclear')),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
alter table public.mt_moderators enable row level security;
alter table public.mt_sample_reviews enable row level security;
revoke all on public.mt_moderators, public.mt_sample_reviews from public, anon, authenticated;
-- Participants may submit one structured fictional review per consenting active study.
create or replace function public.mt_submit_sample_review(p_token uuid,p_lawyer text,p_rating integer,p_feedback text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare s_id uuid;
begin
 if p_lawyer is null or p_rating is null or p_feedback is null or p_lawyer not in ('A','B','C','D','E','F','G','H','I','J','K','L','M','N','O') or p_rating not between 1 and 5 or p_feedback not in ('clear','cost','language','unclear') then return false; end if;
 select id into s_id from public.mt_study_sessions where invite_token=p_token and consented_at is not null and not revoked and not finished and expires_at>now() for update;
 if not found then return false; end if;
 insert into public.mt_sample_reviews(study_id,lawyer_id,rating,feedback_code) values(s_id,p_lawyer,p_rating,p_feedback) on conflict(study_id) do nothing;
 -- Identical retry succeeds; different content for the same study does not.
 return exists(select 1 from public.mt_sample_reviews where study_id=s_id and lawyer_id=p_lawyer and rating=p_rating and feedback_code=p_feedback);
end; $$;
-- Public projection excludes study identifiers, timestamps and private submissions.
create or replace function public.mt_public_sample_reviews()
returns table(id uuid, lawyer_id text, rating integer, feedback_code text, status text)
language sql stable security definer set search_path = '' as $$
 select r.id,r.lawyer_id,r.rating,r.feedback_code,r.status from public.mt_sample_reviews r join public.mt_study_sessions s on s.id=r.study_id where r.status='approved' and not s.revoked order by r.created_at desc;
$$;
create or replace function public.mt_is_moderator()
returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.mt_moderators where user_id=auth.uid());
$$;
create or replace function public.mt_moderator_reviews()
returns table(id uuid, lawyer_id text, rating integer, feedback_code text, status text)
language plpgsql stable security definer set search_path = '' as $$
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 return query select r.id,r.lawyer_id,r.rating,r.feedback_code,r.status from public.mt_sample_reviews r join public.mt_study_sessions s on s.id=r.study_id where not s.revoked order by r.created_at desc;
end; $$;
create or replace function public.mt_moderate_sample_review(p_id uuid,p_status text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
 if not public.mt_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 if p_status is null or p_status not in ('approved','rejected') then return false; end if;
 update public.mt_sample_reviews r set status=p_status where r.id=p_id and r.status='pending' and exists(select 1 from public.mt_study_sessions s where s.id=r.study_id and not s.revoked);
 return found;
end; $$;
revoke all on function public.mt_submit_sample_review(uuid,text,integer,text), public.mt_public_sample_reviews(), public.mt_is_moderator(), public.mt_moderator_reviews(), public.mt_moderate_sample_review(uuid,text) from public, anon, authenticated;
grant execute on function public.mt_submit_sample_review(uuid,text,integer,text), public.mt_public_sample_reviews() to anon, authenticated;
grant execute on function public.mt_is_moderator(), public.mt_moderator_reviews(), public.mt_moderate_sample_review(uuid,text) to authenticated;
commit;
