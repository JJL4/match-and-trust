# Match & Trust v1.4 — customer experience redesign

Install over v1.3. Commit or back up existing local edits first. Extract this ZIP at the project root, replacing only its included files. Keep your existing `src/main.jsx`, package files, `.env.local`, `vercel.json` and Supabase migrations. No new packages or SQL required.

## Files
- `src/App.jsx`: redesigned home, brand and navigation, intake progress, match cards, result preference chips, accessible comparison region, footer with collapsible team workspace.
- `src/App.css`: preserves v1.3 styles and adds responsive theme and page/component refinements.
- `public/match-trust-mark.svg`: original vector house/check mark, also favicon.
- `index.html`: favicon and theme color.

Existing provider catalog, ranking, Supabase authentication, study logging, client review workflow and moderation logic are unchanged. No sample reviews or fictional providers are added. This ZIP does not include provider data, credentials, or database changes. The new team workspace footer only hides links visually; access control remains in the existing authenticated tools and database policies.

## Test locally
1. `npm run build` then `npm run dev`.
2. Open the home page; test all nav and CTA links. Resize to a phone width and confirm all nav items remain accessible.
3. Complete all five questionnaire steps (Security deposit, Queens, Mandarin, $100, Virtual). Confirm result ranking matches v1.3 for the same live catalog, and all five preferences display.
4. Save two real providers, compare, refresh and check that the shortlist persists. At mobile width the comparison table should scroll within its own container.
5. Open a practice study link and check tracking; do not mix practice sessions into your research. Verify the database results.
6. Open Team workspace in the footer; verify moderator login, provider editor and practice reviewer workflow (use separate browser profiles for different accounts). Never publish fictional feedback about real providers.
7. Confirm mobile controls and keyboard focus. Then commit and push to Vercel.

## Validation and limits
All 20 reconstructed JS/JSX files transpiled without syntax diagnostics using TypeScript. Static markup from the updated components was rendered with stubbed React/router/icons and the actual CSS in Chromium: home, intake, results, directory, and a two-provider comparison at 1440, 768, 390, and 320 px, with no page-level horizontal overflow. The static test uses the bundled catalog, not the live 37-provider database; it does not test interactivity, authentication or Supabase. The full Vite production build was not run because the original project package files and installed dependencies are not included in the supplied archives. This update is based on our packaged v1.3 source, not independent local edits. Verify the production build in your project.
