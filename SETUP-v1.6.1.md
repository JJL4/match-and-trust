# Match & Trust v1.6.1 — Trust visibility patch

Extract this patch over the existing v1.6 project (back up independent changes first).
No migrations, environment variables, or new packages are required if the existing v1.2+ review migration is installed.

- Private-practice cards (matches, directory, saved and profile) display published overall rating and review count; no reviews displays `0 reviews · Not yet rated`. Comparison includes the same summary. Clicking the summary opens the profile review section.
- The existing public review RPC returns at most 100 reviews; the summary explicitly marks the 100+ case and averages the latest 100 only. On a failed request, the UI shows unavailable rather than pretending there are zero reviews.
- A per-practice `Contact a former client ($5)` concept-test button records the existing `client` offer event during an active study. It does not connect anyone, collect payments, or reveal identities. The original general offer remains at the bottom of results. The price is unchanged from the original experiment; count unique participant clicks, not repeated clicks or sales.
- Contact features would require separate voluntary opt-in and an appropriate privacy/consent process. Legal-aid/referral listings do not support this practice-specific review workflow.
- Existing participant data remains unchanged; the new button placement is a changed treatment, so label new study sessions separately if collecting further results.

## Test

```powershell
node tests/review-summary.mjs
node tests/qa.mjs
node tests/cloud-study.mjs
npm run build
npm run dev
```

Complete the intake and verify the practice cards show real review counts or a clear error. Click the rating link, compare saved practices, and open the former-client concept. Verify practice reviews do not appear publicly, and click twice during a separate practice study to check unique offer tracking. Refresh to see approved, genuine reviews. Test the review form and moderation as before. No real contact or payment is made.

Local pure-JS tests and JSX syntax transpilation passed in the packaging environment. No live Supabase or full browser/build test was performed.

Deploy only after verifying locally:

```powershell
 git add .
 git commit -m "Surface client ratings and former-client concept on provider cards"
 git push origin main
```
