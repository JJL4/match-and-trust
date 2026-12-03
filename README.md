# Match & Trust

A Cornell Tech Product Studio prototype (Group 515) helping international student renters in New York City explore housing legal providers according to issue, service area, language, consultation budget and meeting preference.

## What works

- Five-question intake, preference ranking and up to three real provider leads; undocumented preferences are explicitly flagged.
- Searchable provider directory, browser-local shortlist and side-by-side comparison.
- Public legal resources and links to NY attorney registration lookup.
- Supabase provider catalog and authenticated team editor.
- Consent-based remote behavioral study and local facilitator study with CSV export.
- Invite-only structured client reviews, private moderator verification/history and withdrawal. Practice feedback is excluded from public results.

## Run locally

Requires Node.js compatible with the project's Vite version, npm and existing React/Vite project files. This release is an incremental update, not a standalone installation.

```powershell
npm install
npm run dev
npm run build
node tests/qa.mjs
```

Dependencies used include React, React Router, Lucide React and `@supabase/supabase-js`. The regression test expects the existing v1.1 `provider-additions.json` (also included in this release). It uses a bundled dataset, not live database contents.

## Cloud setup

Copy `.env.example` to `.env.local` if available, or create `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

Only use a publishable key. Never place database passwords, service role/secret keys, study invitation tokens or participant exports in Git or Vite variables. Confirm `.env.local` is ignored. Set the same two variables in Vercel and redeploy. Existing `vercel.json` should rewrite SPA paths to `/index.html`.

For a new dedicated Supabase project, run migrations in this order: `01_experiments.sql`, `04_shared_reviews.sql`, `08_provider_catalog.sql`, `10_expand_provider_catalog.sql`, `11_client_reviews.sql`, `14_review_verification.sql`. `07_pause_sample_reviews.sql` is an optional legacy-endpoint shutdown after migrating to real providers. Do not blindly rerun earlier migrations after v1.3: they can restore older review endpoints. Other SQL files are setup helpers, reports or checks; read before running. Create moderator and reviewer accounts in Supabase Auth and enroll by UID using the corresponding setup instructions. Disable public sign-ups for the invite-only pilot. Existing v1.4 installations need no migration for v1.5.

## Routes

| Route | Purpose |
|---|---|
| `/` | Home |
| `/intake`, `/results` | Matching |
| `/directory`, `/lawyer/:id` | Real provider listings |
| `/saved`, `/compare` | Shortlist and comparison |
| `/resources` | Public legal help |
| `/study#<invite-token>` | Private study invitation |
| `/experiments` | Local facilitator dashboard |
| `/admin/providers` | Authenticated provider management |
| `/moderation` | Authenticated review verification |
| `/lawyer/:id/review` | Invited client reviews |

## Release checks and research

See [release checklist](docs/RELEASE-CHECKLIST.md) and [Maker Day study protocol](docs/MAKER-DAY-4.md). `supabase/16_release_audit.sql` checks schema and grants without changes; `17_cohort_report.sql` reports a defined cohort without revealing tokens. Run role-based tests manually as well. Never treat issued invites as people reached or synthetic tests as research evidence.

## Data and limitations

The 37-provider seed set is publicly sourced, not exhaustive or independently verified. A preference fit is not an endorsement, license check, guarantee of price or legal outcome. Confirm directly. The live cloud catalog may differ from the test fixture; bundled fallback has only the original 24 providers and is visibly labeled. The application does not give legal advice or process payments. Reviews are pseudonymous, not anonymous, and require manual verification and appropriate consent; no case documents are collected. Review moderation and authentication require live validation. Invitation tokens are private bearer credentials; the same link must not be shared between participants. Browser logging is not tamper-proof or independently validated. Technical access logs may exist. Use a dedicated practice cohort and exclude it from research. No claim of production security or legal compliance is made.
