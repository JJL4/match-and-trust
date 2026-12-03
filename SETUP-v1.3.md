# Match & Trust v1.3 — review verification and moderation history

Requires v1.2 and its database migration `11_client_reviews.sql`. This patch updates only `src/ClientReviewWorkflow.jsx` and `src/App.css`. Back up independent edits. No new packages or environment variables.

## Install
1. Extract this archive into the existing repository, replacing the two source files.
2. Run `npm run build` before modifying the database. If the build fails, fix it first.
3. In your existing Supabase SQL Editor, run `supabase/14_review_verification.sql` in full. It adds two private tables, a status-history trigger and four moderator-only RPCs. It does not delete or overwrite existing reviews, provider records, or experiment records. It revokes browser access to the v1.2 decision endpoint: until the new frontend is deployed, old moderation pages cannot approve/reject reviews. Ordinary review submission and public profile reads still use their existing endpoints.
4. Run `npm run dev`; open `/moderation` and sign in with the existing moderator account. Use a distinct browser profile for your invited practice reviewer.

## Practice test
- Use a private practice for which your practice account has not already submitted a review. Submit structured practice ratings. No actual case details or proof files.
- In `/moderation`, verify the new pending record appears under the pending filter. Before recording the check, approval should be disabled. Check all three practice attestations and click **Record check**. The review remains pending. Approval is now enabled. Click **View moderation history** to see submission and check events.
- Approve the practice record privately. Switch the filter to approved and inspect history. A signed-out visitor should not see the practice feedback on the real provider profile. Reject/unpublish with a structured reason or withdraw from the practice reviewer account; check the new event in history.
- Sign in to moderation using a practice reviewer account; access must be rejected. Try the old decision RPC as a signed-in user; it must fail. For stronger verification of permissions, use Supabase SQL Editor's role impersonation or independently exercise RPC requests as anonymous and non-moderator users.
- Run `supabase/15_verification_checks.sql` in the SQL Editor. The three privilege flags should be false and invalid practice checks should be zero. Existing v1.2 approvals may be listed as legacy approvals, with no separate check record. Do not fabricate historical events.

## Deploy
`npm run build`, `git status`, `git add .`, `git commit -m "Add recorded review verification and moderation history"`, `git push origin main`. Check the new moderator workflow on Vercel.

## Privacy and moderation boundaries
- Only invited accounts may submit reviews; keep public signup disabled. Do not enroll actual clients until your team has approved consent, privacy, retention, and removal procedures. A real check must have occurred before recording it. Never contact a provider without separate explicit consent, or request privileged information. Inspect only appropriately redacted proof if necessary; do not retain proof in this app. No file upload, evidence content, case notes, or contact details are stored by the new tables.
- Checks record method, moderator UID and timestamp; three mandatory attestations are enforced by the server. This is manual verification, not automated validation, and does not establish legal outcomes or the accuracy of opinions. One moderator can both check and approve; independent second-person review is not enforced.
- Moderation events record actor UID, event type, timestamp, and structured method/reason. History begins at installation; existing approvals and public projection remain unchanged. Audit records are protected from ordinary app users but are not immutable against database administrators. Records cascade on review deletion; actor references are cleared if the Auth user is deleted. Withdrawal removes public display but does not erase private records. Never reject solely for negative ratings.
- Keep practice accounts marked practice forever. Do not represent test submissions as evidence of actual attorney experience or real experiment outcomes. Do not change existing experiment records for this migration.
- This update passed TypeScript JSX transpilation and 12 static checks of SQL/UI structure; no live database or browser test was executed in the build environment. Run the practice and permission tests before use.
