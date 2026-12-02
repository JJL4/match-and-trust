-- First create a confirmed email/password user in Authentication > Users.
-- Replace the UUID below with that user's ID (not your project ID).
insert into public.mt_moderators(user_id)
values ('REPLACE-WITH-AUTH-USER-UUID'::uuid)
on conflict do nothing;
-- To remove access later: delete from public.mt_moderators where user_id = 'USER-UUID';
