# Match & Trust v1.1 — Provider catalog expansion

## Installation
1. Back up the existing provider catalog if desired (Supabase Table Editor → mt_providers → export). This is an additive migration, not a reset.
2. Open `supabase/10_expand_provider_catalog.sql` in VS Code. Copy the entire contents into Supabase SQL Editor → New query and Run. Requires v1.0 (08_provider_catalog.sql).
3. The final SELECT lists all 13 new IDs. If an ID already exists, it is not modified, including if archived. No study or moderator records are touched. The default seed baseline increases from 24 to 37 if all original and new rows are active. Run `select count(*) from public.mt_providers where active;` for your actual count.
4. Refresh the deployed site `/directory` and `/admin/providers`. Reset filters to see all active providers. No npm install, Vercel settings, build or Git push is necessary for the data to appear. You may commit the SQL to the repository for reproducibility.
5. Test the intake using Security deposit / Queens / Spanish / No maximum / Virtual, and Eviction / Staten Island / No preference / Free / Either. Inspect actual results and check limitations on each card. The ranking is unchanged, so no particular provider is guaranteed in the top three. Search the directory for NDLC or CAMBA if needed.

## Evidence and boundaries
- `provider-additions.json` contains the exact new source URLs, fields and limitations. New entries are sourced from public practice and organization pages checked December 2, 2026; not license-verified or independently contacted. Do not claim endorsement or guaranteed availability. Legal aid eligibility applies. NMIC's current intake is unclear; the record notes that explicitly.
- `coverage-report.json` records a local simulation of the v1.0 ranking function using its 24 bundled records versus those records plus 13 additions. A fully documented private-practice preference fit means the existing algorithm returned `exact: true`; it is not an assessment of quality, actual availability, licensing or total representation cost. All 2,700 combinations were checked against both data sets; all returned 3 distinct real leads (which can include alternatives, not exact fits). At least one exact fit: 418 → 490; three exact fits: 116 → 175. The live database may differ from the seed.
- Unknown fees and formats remain unknown. A free case evaluation is not assumed to be a free legal consultation. Mandarin and Korean staff at Yuan Jiang are noted separately from the listed attorney's languages. This update does not add or change reviews.
- SQL was generated against the v1.0 schema, but was not run in a live Supabase project. Check the SQL editor output. The bundled fallback catalog remains 24 entries; the cloud catalog is the source of truth after migration.
- If collecting study results, label the dataset/version used. This update changes the options available to participants and should not be silently pooled with earlier runs.
