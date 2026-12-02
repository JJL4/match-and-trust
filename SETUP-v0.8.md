# Match & Trust v0.8 — real provider directory

Install over the v0.7 source. Back up local changes before replacing files. No new npm packages, Supabase SQL, or environment variables. Existing study data and shared sample review workflow are unchanged.

- `npm run dev`, then visit `/directory`.
- Confirm directory filters, shortlist (max 3, local storage only), comparison and reset work. Click a provider's source link and check registration separately. Try Queens + eviction + free: Gordon Legal and eligibility-dependent legal aid should appear. Unknown fees are excluded when a cap is selected unless explicitly included. The referral service is excluded by a $0 cap because the published fee may be $35.
- Test the existing matching workflow and authenticated moderator sign-in again. Use a practice study invitation, not a real participant invitation. Real directory saves do not log experiment events. The real directory contains no reviews or ratings and no contact form.
- Run `npm run build` then `git add src/App.jsx src/App.css src/AttorneyDirectory.jsx src/attorneyDirectory.js SETUP-v0.8.md`, commit and push. Vercel redeploys automatically if configured.

Source information reviewed December 2, 2026. Six listings: four private practices, one legal aid organization, one referral service. This is not an independently verified registry or a recommendation of specific attorneys. Information is based on provider-published material, which can change. Review the source links before each research cycle. Language, availability, credentials and total fees must be checked separately. No location or fee is inferred from attorney names; service area refers to explicitly documented coverage. No changes to study thresholds or the sample profile dataset. Never count actual provider shortlist saves as fictional study matches. Do not ask study participants to contact real attorneys.
