-- Run separately each time you want new invites. Edit 3 to the desired number.
-- Replace YOUR-SITE.vercel.app with your actual deployment domain.
-- Copy each link privately to ONE eligible participant. Do not share publicly.
insert into public.mt_study_sessions (id)
select gen_random_uuid() from generate_series(1, 3)
returning id as participant_id,
  'https://YOUR-SITE.vercel.app/study#' || invite_token::text as study_link,
  expires_at;
