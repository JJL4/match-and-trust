# v1.5 release hardening

Extract at the project root over v1.4. The ZIP contains only changed frontend files, documentation, regression tests and a copy of the v1.1 public-provider fixture. No new dependencies or database changes. Back up independent edits. The two new SQL scripts are optional READ-ONLY reports; they do not alter the database. Run `npm run build`, `node tests/qa.mjs`, then `npm run dev`. Follow `docs/RELEASE-CHECKLIST.md`. Commit and push after local tests. Do not commit credentials or private participant exports.

Changes: validate restored preference and saved-ID values; separate loading from error states; retry catalog fetches with a 15-second abort timeout and ignore stale responses; handle empty result sets; correct outdated local experiment guidance. Matching weights and study data schema unchanged.

Validation: regression tests use 37 seed providers, not live data. Full React/Vite build, live SQL execution, RLS runtime tests and deployed browser behavior must be checked by the team. No independently verified live customer outcomes included.
