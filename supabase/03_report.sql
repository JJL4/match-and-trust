-- Remote cohort only. Invite issuance is not evidence of participant reach.
-- Export the detailed query separately if desired. No tokens in these results.
select count(*) filter (where not revoked) as issued_invites,
       count(*) filter (where not revoked and consented_at is not null) as consented,
       count(*) filter (where not revoked and intake_started) as started,
       count(*) filter (where not revoked and intake_completed) as completed,
       count(*) filter (where not revoked and saved_two_or_more) as saved_two_or_more,
       count(*) filter (where not revoked and more_clicked) as more_interest,
       count(*) filter (where not revoked and client_clicked) as client_interest,
       count(*) filter (where not revoked and pack_clicked) as pack_interest,
       count(*) filter (where not revoked and finished) as finished
from public.mt_study_report;
-- Run separately to export individual participant rows:
-- select * from public.mt_study_report where consented_at is not null and not revoked order by consented_at;
-- To revoke a test invite or withdrawn session (replace the ID):
-- update public.mt_study_sessions set revoked = true where id = 'PASTE-PARTICIPANT-ID';
-- To permanently remove a withdrawn session, use DELETE in SQL Editor by participant ID.
