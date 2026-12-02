# Match & Trust v0.7 — shared sample reviews

Apply on top of v0.6. No new npm dependencies, environment variables, or changes to the existing study RPC. Back up local changes first. Use a dedicated test invitation before collecting actual participant evidence.

1. In the existing Supabase SQL Editor, run `supabase/04_shared_reviews.sql`. Do not re-run the v0.6 invite generator or delete genuine participant data.
2. In Authentication > Users, manually create a user with your email and a unique strong password; confirm the account (use Auto Confirm User if offered for the account you control). Disable public sign-ups in Authentication settings if this dedicated project doesn't need them. Do not reuse your database password. Do not add the account password to frontend code, GitHub, or Vercel.
3. Copy the Auth user UUID and replace the placeholder in `supabase/05_add_moderator.sql`; run that statement. Each teammate should have a separate account and allowlist entry. An ordinary authenticated user is not a moderator.
4. Run `supabase/06_check_reviews.sql` to check grants. Keep the existing `.env.local` and Vercel configuration. Restart `npm run dev` if necessary.
5. In an incognito browser, create/open a new practice study link, consent, complete intake, open a fictional lawyer profile, submit one structured fictional review. It must not be visible publicly before approval. Wait for the study banner to show synced before finishing.
6. Open `/moderation` in a separate browser window/profile, sign in with the moderator account, approve the sample. Reload the participant profile: the approved sample should appear. Test rejection with a different invite. Signed-out and non-allowlisted users must not see the queue or be able to approve. Check repeat submissions with the same invite (identical retries allowed, a different review rejected). Sign out and check that queue contents disappear. Refreshing or closing the moderator tab requires sign-in again.
7. Revoke or delete only the practice study records, which hides or deletes their associated samples respectively. Deleting ALL study sessions also deletes ALL associated cloud reviews; do not do so after collecting research evidence. Old browser-local sample reviews remain stored locally but are not migrated or displayed in cloud mode.
8. Run `npm run build`, inspect `git status`, commit changed files and push to main. Test both public profile and moderator pages on the deployed site. No additional Vercel secrets are needed.

## Boundaries
Cloud submission requires an active consenting study invitation, one sample per invitation. Only a rating, fictional profile ID, and fixed feedback code are accepted; a public pseudonym is generated. No free text, names, file contents or proof are uploaded. These are simulated reviews, not evidence of genuine former-client review supply. Cloud review consent is separate from study consent. The table links to the study ID so deletion supports withdrawal; public and moderator RPCs omit study IDs and tokens. SQL Editor owners retain database access. Local-only fallback when Supabase is not configured is unchanged, including its explicitly unauthenticated demo moderation. This is not a production legal review service.

## Validation status
JS/JSX parsed with TypeScript parser; no live database, installed React/Vite dependencies, or browser session available in the build environment. Run the above live tests before relying on cloud moderation. SQL grants and server checks are designed to restrict access, not yet verified on your database.
