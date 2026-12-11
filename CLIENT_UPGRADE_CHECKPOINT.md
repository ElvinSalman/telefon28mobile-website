# Client upgrade checkpoint — December 10 requirements, resumed December 11

Branch `codex/client-upgrade-20261210`, baseline `7897e24`.

Implemented: accessible portal autocomplete in admin and public Trade-in; loaded-record brand/model/storage suggestions; normalized search and numeric capacities; stale valuation invalidation; conservative exact model/brand/category/condition grouping; real storage/color targets and quick-view product updates; black/gold localized used-condition badges across shared cards, hero, search, gallery and quick view; condition label by price; hidden public credit raw percentages with formula and disclosures retained. Optional condition on API edits preserves stored condition when omitted. Existing Excel SQL does not update condition.

Database: existing schema only; no migration and no production data writes. Real isolated local Supabase auth/admin valuation create/edit/public read and product used/new updates passed in Chromium and WebKit; fixture rows/users cleaned up.

QA: 19/20 initial focused browser cases passed; remaining WebKit calculator readiness race corrected and all 10 calculator cases passed on rerun. Admin and variant suites passed both engines (10 cases). Two real local database cases passed. Lint passed. Screenshots reviewed under `.vercel/client-*`. Final fixture-free build/typecheck running; deploy/release pending.

Files: components/{autocomplete,admin-calculators,calculators,condition-badge,product-variants,products,home,product-gallery,shell}; lib/{selection-options,trade-options,product-variants,i18n,validation}; app/{autocomplete.css,shop.css}; tests/{admin-autocomplete,client-calculators,client-variants,client-database}.spec.ts + fixture files.

Remaining: final build/typecheck results, diff check, commit/integrate/push, Vercel Ready and read-only live custom-domain verification. No temporary QA route remains after harness cleanup.

Commands: `git status --short`; `npm.cmd run lint`; `npm.cmd run build`; `npm.cmd run typecheck`. Focused fixture harness: set UPGRADE_TEST_FILE to `tests/(admin-autocomplete|client-calculators|client-variants|client-database).spec.ts`, CAROUSEL_ENGINES=1; run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-upgrade-local.ps1 -UI`. Do not write test records to production.

Release milestone: final lint/typecheck/build/diff checks passed. Application `17df9ea` pushed to main and Vercel deployment `telefon28mobile-website-1z8jycj9q.vercel.app` is Ready with custom-domain alias. All four workstreams implemented. Focused totals: 22 passing engine cases across final suite runs. See CLIENT_UPGRADE_HANDOVER.md for evidence and limitations. Final live read-only evidence collection is completing; no production data writes.
