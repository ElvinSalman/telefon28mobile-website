# December 10 client upgrade acceptance — verified December 11, 2026

Application commit: `17df9ea` on GitHub main. Production deployment: https://telefon28mobile-website-1z8jycj9q.vercel.app (Ready), aliased to https://telefon28mobile.az.

- Admin valuation brand/model/storage inputs use real loaded records with editable accessible suggestions, brand scoping, keyboard selection and numeric storage sorting.
- Public Trade-in uses eligible configured models and capacities, deduplicates equivalent labels, invalidates stale selections and preserves request payloads and configured valuation rules.
- Product variants use conservative exact normalized model, brand, category and condition boundaries. Storage/color choices resolve only to existing published products. Quick view changes the actual product used for price, images, credit link and cart.
- Confirmed used products show localized black/gold overlays on shared cards (catalog/home/favorites/related), hero, search, quick view and detail gallery. Condition is also shown near price. Original artwork is untouched.
- Public raw credit percentages and their display-only labels are removed. Admin rates, fixed-surcharge formula, rounding and existing authored/legal disclosures remain. Fixture 2500 AZN / 24 months / 25% still yields 3125 total and 130.21 monthly.
- No schema migration, production data mutation, DNS or hosting configuration change. Excel import SQL already omits condition from updates; unrelated product API edits now preserve condition if omitted.

Focused results: admin/helper + variant suites: 10 engine cases passed; calculator suite: 10 engine cases passed after configuration-readiness wait correction; real isolated local Supabase auth/save/condition-update suite: 2 engine cases passed. Chromium and WebKit used. Lint, TypeScript, final fixture-free production build and diff check passed. Temporary QA route excluded from deployment.

Read-only live checks cover AZ/RU/EN homepage, catalog/product details, promotions, Trade-in, credit and cart; public admin access resolves to the login redirect. Screenshots: `.vercel/client-live-*`, `.vercel/client-trade-*`, `.vercel/client-credit-*`, `.vercel/client-badge-*`; structured live evidence: `.vercel/client-live-result.json`.

Limitations: no physical iPhone test. WebKit live rapid route navigation produced access-control/cancelled-prefetch warnings; local WebKit feature tests passed. Authenticated production writes were deliberately not performed; real writes were verified only in isolated local Supabase. Grouping stays conservative where titles do not provide a reliable exact family; no production names/relationships are rewritten.
