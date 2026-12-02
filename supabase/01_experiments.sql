-- Run in the SQL Editor of a dedicated Match & Trust project.
-- No client table access. A scoped RPC accepts only a valid private invite token.
create table if not exists public.mt_study_sessions (
  id uuid primary key default gen_random_uuid(),
  invite_token uuid unique not null default gen_random_uuid(),
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '14 days'),
  revoked boolean not null default false,
  consented_at timestamptz,
  updated_at timestamptz,
  revision integer not null default 0 check (revision >= 0),
  intake_started boolean not null default false,
  intake_completed boolean not null default false,
  matches_shown integer not null default 0 check (matches_shown between 0 and 3),
  matches_saved integer not null default 0 check (matches_saved between 0 and matches_shown),
  more_clicked boolean not null default false,
  client_clicked boolean not null default false,
  pack_clicked boolean not null default false,
  sample_review boolean not null default false,
  finished boolean not null default false,
  check (not intake_completed or intake_started),
  check (intake_completed or (matches_shown = 0 and matches_saved = 0)),
  check (intake_completed or not (more_clicked or client_clicked or pack_clicked))
);
alter table public.mt_study_sessions enable row level security;
revoke all on table public.mt_study_sessions from public, anon, authenticated;
-- No policies: clients cannot read or write the table directly.
create or replace function public.mt_submit_study(
  p_token uuid, p_revision integer, p_started boolean, p_completed boolean,
  p_shown integer, p_saved integer, p_more boolean, p_client boolean,
  p_pack boolean, p_review boolean, p_finished boolean
) returns boolean
language plpgsql security definer set search_path = '' as $$
declare r public.mt_study_sessions%rowtype;
begin
  if p_token is null or p_revision is null or p_revision < 1 or p_revision > 10000
    or p_started is null or p_completed is null or p_shown is null or p_saved is null
    or p_more is null or p_client is null or p_pack is null or p_review is null or p_finished is null
    or p_shown < 0 or p_shown > 3 or p_saved < 0 or p_saved > p_shown
    or (p_completed and not p_started)
    or (not p_completed and (p_shown <> 0 or p_saved <> 0 or p_more or p_client or p_pack)) then
    return false;
  end if;
  select * into r from public.mt_study_sessions
    where invite_token = p_token and not revoked and expires_at > now() for update;
  if not found then return false; end if;
  -- Idempotent retry of precisely the same snapshot; never overwrite a newer revision.
  if r.revision = p_revision then
    return r.intake_started = p_started and r.intake_completed = p_completed
      and r.matches_shown = p_shown and r.matches_saved = p_saved
      and r.more_clicked = p_more and r.client_clicked = p_client and r.pack_clicked = p_pack
      and r.sample_review = p_review and r.finished = p_finished;
  end if;
  if r.finished or p_revision < r.revision then return false; end if;
  if r.revision = 0 and (p_revision <> 1 or p_started or p_completed or p_review or p_finished) then return false; end if;
  -- Started/completed and interest clicks are cumulative; saving can change.
  if (r.intake_started and not p_started) or (r.intake_completed and not p_completed)
    or (r.more_clicked and not p_more) or (r.client_clicked and not p_client)
    or (r.pack_clicked and not p_pack) or (r.sample_review and not p_review) then return false; end if;
  update public.mt_study_sessions set consented_at = coalesce(consented_at, now()),
    updated_at = now(), revision = p_revision, intake_started = p_started,
    intake_completed = p_completed, matches_shown = p_shown, matches_saved = p_saved,
    more_clicked = p_more, client_clicked = p_client, pack_clicked = p_pack,
    sample_review = p_review, finished = p_finished where id = r.id;
  return true;
end; $$;
revoke all on function public.mt_submit_study(uuid,integer,boolean,boolean,integer,integer,boolean,boolean,boolean,boolean,boolean) from public, anon, authenticated;
grant execute on function public.mt_submit_study(uuid,integer,boolean,boolean,integer,integer,boolean,boolean,boolean,boolean,boolean) to anon, authenticated;
-- Team-only reporting; tokens deliberately omitted. No public grants.
create or replace view public.mt_study_report with (security_invoker = true) as
select id as participant_id, issued_at, consented_at, updated_at, revoked,
  intake_started, intake_completed, matches_shown, matches_saved,
  (intake_completed and matches_saved >= 2) as saved_two_or_more,
  more_clicked, client_clicked, pack_clicked, sample_review, finished
from public.mt_study_sessions;
revoke all on public.mt_study_report from public, anon, authenticated;
