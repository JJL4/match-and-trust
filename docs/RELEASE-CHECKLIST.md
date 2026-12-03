# v1.5 release checklist

Run against a dedicated test setup where possible. Otherwise use clearly identified practice accounts and invitations; do not publish practice reviews or alter genuine participant data. Record date, tester, environment, outcome and issue for each check.

## Build and customer workflow
- [ ] Back up existing edits; `git status`, `git check-ignore .env.local`, `npm run build`, `node tests/qa.mjs`.
- [ ] Home, directory, intake, resources and saved routes load on localhost and production, including direct URL refresh.
- [ ] Verify Security deposit / Queens / Mandarin / $100 / Virtual displays real providers only and discloses missing fees/meeting format. Try free-only and other languages. Verify current catalog count against Supabase, not hardcoded expectations.
- [ ] Save, unsave, compare two/three providers, refresh; inspect 320px and 390px widths and keyboard navigation.
- [ ] Simulate offline provider request in browser DevTools; confirm loading then error, retry after reconnect. Check no fabricated results. Check resources remain usable.
- [ ] Archived practice listing disappears publicly; restore it. Do not archive a real listing just for testing while participants are active.

## Database access
- [ ] Run `supabase/16_release_audit.sql`. Check expected booleans and zero-row checks; investigate unexpected results. SQL Editor is privileged, not a real browser authorization test.
- [ ] Signed-out visitor can read public listings but cannot change records or view private study/review records. Use anonymous client/API checks in a test project; a hidden link or blocked UI is not proof.
- [ ] Non-moderator account cannot edit provider rows or invoke verification/approval/history RPCs. Check denied API responses with an ordinary authenticated account in a test project (never service role).
- [ ] Moderator can edit and restore test listings. Confirm separate user sessions in separate browser profiles; no shared passwords.
- [ ] Practice reviewer can submit own ratings and withdraw; pending and approved practice feedback never appears on public profiles. Verify old approval endpoint is denied.
- [ ] No confidential proof, names or case details are collected in study. Confirm no tokens or exports in Git, screenshot or slides.

## Remote study
- [ ] Issue one private practice link, use another device; consent, complete intake, save two displayed options, click one offer repeatedly, finish and confirm sync. Check the matching counts and one unique offer flag in Supabase.
- [ ] Test reconnect/retry before closing tab. An invitation cannot be used as proof of reach, and concurrent use of the same bearer link is unsupported.
- [ ] Keep practice IDs separate from real cohort. Revoke or delete only identified practice records if needed. Do not wipe genuine data.
- [ ] Freeze version and catalog for the duration of a study where practical; record changes if unavoidable.

## Deploy
- [ ] Build passes locally, commit the patch and push main. Confirm Vercel production deployment succeeds; re-test customer and study routes. Do not overwrite environment files.
- [ ] Record deployment commit and version, and capture backup demo. Document anything not tested or failed.
