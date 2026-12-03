-- READ ONLY. Replace the empty UUID array with IDs of eligible people actually reached
-- in ONE real-provider cohort. Never include practice IDs or unused invitations.
-- Example syntax: array['00000000-0000-0000-0000-000000000000'::uuid]
-- Reached means documented eligible people contacted for the test, not issued invitations.
-- Remove withdrawn people from the list. Record exclusions and recruitment separately.
with cohort as (select distinct unnest(array[]::uuid[]) as id),
rows as (
 select c.id, r.participant_id, r.revoked, r.consented_at, r.intake_started,
 r.intake_completed,r.saved_two_or_more,r.more_clicked,r.client_clicked,r.pack_clicked,r.finished
 from cohort c left join public.mt_study_report r on r.participant_id=c.id
), totals as (
 select count(*) filter(where participant_id is null) as missing_ids,
 count(*) filter(where revoked) as revoked_ids,
 count(*) filter(where participant_id is not null and not revoked) as reached,
 count(*) filter(where not revoked and consented_at is not null) as consented,
 count(*) filter(where not revoked and intake_started) as started,
 count(*) filter(where not revoked and intake_completed) as completed,
 count(*) filter(where not revoked and saved_two_or_more) as saved_two_or_more,
 count(*) filter(where not revoked and more_clicked) as more_interest,
 count(*) filter(where not revoked and client_clicked) as client_interest,
 count(*) filter(where not revoked and pack_clicked) as pack_interest,
 count(*) filter(where not revoked and finished) as finished
 from rows
)
select *, round(100.0*completed/nullif(reached,0),1) as intake_pct_of_reached,
 round(100.0*saved_two_or_more/nullif(completed,0),1) as saved_two_pct_of_completed
 from totals;
-- Empty list returns zero counts and null rates, NOT evidence of a completed test.
-- Investigate any missing/revoked IDs before reporting. Report unfinished sessions explicitly.
-- The matching percentage is descriptive: the original 6/10 threshold applies to the
-- separately defined 10-person retest, not an arbitrary subset of intake finishers.
