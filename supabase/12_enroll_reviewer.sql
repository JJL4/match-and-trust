-- Create a separate non-moderator Auth account in the dashboard first.
-- Replace the UUID. Keep practice=true for all development/testing accounts.
insert into public.mt_client_reviewers(user_id,practice,enabled)
values ('REPLACE-WITH-REVIEWER-UID'::uuid,true,true)
on conflict (user_id) do nothing;
-- Genuine pilot users: after consent and recruitment, enroll a DIFFERENT account
-- using the same INSERT with practice=false. Never convert a test account.
