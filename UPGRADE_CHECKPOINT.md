# Production upgrade checkpoint — 2026-12-03

Request: attachment 0a2daf69-3830-4b30-88d5-be8afd25e04c/Pasted text.txt.
Baseline: e785276, clean main. Existing Supabase project verified: bpsmcmmdtxteeswaumse.
Six existing migrations match remote history through 202611160001. Metadata query confirms products.price and catalog_position exist; compare_at_price does not.

## Implemented locally
- Optional previous-price validation and nullable database migration 202612030001_product_discounts.sql (NOT APPLIED).
- Admin previous-price input, removal and percentage preview.
- Reusable ProductPrice for cards, details, quick view, hero and cart; current selling price remains used for totals and orders.
- AZ/RU/EN price labels and discounted-only catalog filter.
- Focused discount unit checks pass; lint, typecheck and production build pass.

## Not yet verified/completed
- Real Supabase discount CRUD/RLS and browser checks (migration remains unapplied).
- Existing Excel template remains six columns; optional previous-price import not implemented. Existing discounted item import raising price above prior price will fail the database check; decide and document intended handling, test atomic rollback.
- Admin currently follows existing AZ-only forms; new admin localization is still required by brief.
- Campaign CRUD, scheduled public section, uploads/cleanup and localization: not started.
- Dynamic admin-managed hero, one-time featured-product initialization, 0/1/many states, custom banners, swipe and premium redesign: not started.
- Trade-in independent valuations, calculator, validated submission snapshots and admin management: not started. Reference armoodstore.az not researched yet.
- Credit terms/configuration, localized calculations, standalone/product entry and WhatsApp: not started.
- Comprehensive regression, production migration execution, main merge/push, deployment and live verification: pending.

## Safety and next steps
Continue this branch; do not deploy this partial implementation. Production data and accounts untouched. No invented valuation/credit rates. Prepare remaining additive migrations and test locally before applying with existing authorized Supabase CLI. Latest user brief authorizes safe migration and deployment only after checks/prerequisites pass.
Read only needed existing files: lib/catalog-data.ts, components/inventory.tsx, components/home.tsx, components/owner-public.tsx, app/api/trade-in/route.ts, app/admin/[[...section]]/page.tsx, components/admin-console.tsx, app/api/admin/route.ts.
Public data uses React request cache, not persistent static caching. Future scheduled campaigns also need client refresh/eligibility timer for already-open pages.
Prior custom-domain tests resolved telefon28mobile.az to 10.10.10.10 locally; retry when ready, never change DNS without authorization. Existing Vercel URL can verify deployment but does not replace requested custom-domain verification.

## Continuation — discount import and campaigns
- Added 202612030002_discount_import.sql: preserves valid discounts, atomically clears previous price when imported selling price reaches/exceeds it. Six-column template unchanged. Isolated PostgreSQL tests verify rollback restores both fields on a later invalid import row.
- Added campaign admin/public implementation: /admin/campaigns, protected CRUD/image upload endpoints, localized content/CTA, Asia/Baku scheduling, order, preview, image replacement, confirmation on delete, durable cleanup queue and retry.
- Public campaign section below hero: zero hides, one static, multiple manually navigable. Refetches uncached data every 15 seconds and on tab activation; scheduled eligibility/expiry updates on open pages within that interval.
- Added 202612030003_campaigns.sql with admin RLS, eligible public reads, Storage bucket/policies, cleanup queue and date checks. NOT APPLIED.
- Tests: discounts/campaign unit tests passed; isolated PGlite executed all three new migrations and tested import clearing/preservation/rollback and campaign date/cleanup behavior. Typecheck and lint passed. Build passed before the final cleanup retry addition; rerun before release.
- Campaign end-to-end authenticated browser tests, real Storage cleanup/retry, accessibility/responsive review and admin input conflict handling remain to verify. Do not describe campaign feature as production-verified.
- The previous checkpoint's statements that campaigns and import fixes are 'not started' are superseded by this section.
- Remaining major features unchanged: managed dynamic hero, Trade-in valuations/calculator/snapshots, credit configuration/calculators, integration/regressions, production migrations, main merge/push/deployment.
- Isolated migration runner is .vercel/test-upgrade.mjs (ignored, uses existing temporary PGlite installation); migrate it into durable test infrastructure before final handover if desired. No production rows or accounts changed.
- Final build after cleanup retry addition: PASS.

## Final repair continuation — 2026-12-03
Authoritative brief: attachment 87b7611d-2ebe-4f9c-9947-a07dd18c302b. This supersedes earlier incomplete-state notes.
- Implemented managed hero, product-editor membership toggle, independent trade valuations, server-validated snapshots, configured credit terms/calculators, shared localized admin sidebar and compact controls. Campaign upload preview and credit terms table polished.
- Fixed inherited full-width checkbox styles, horizontal sidebar layout inheritance, oversized welcome heading, dark-logo contrast, duplicate trade-in headings, and touch-cancel autoplay cleanup.
- Local Supabase migrations through 202612030006 applied without reset. Production migrations remain UNAPPLIED (last verified remote through 202611160001).
- Real local Auth/Storage integration passed: campaign creation/replacement/cleanup, unauthorized writes rejected, product hero idempotency and preserved ordering, real product-editor toggle, valuation/credit creation, duplicate prevention, trade-in server snapshot, referenced valuation deletion rejected, exact-fixture cleanup.
- Five focused tests passed: discounts, campaigns/Baku scheduling, calculator math, hero eligibility, all migrations/RLS/import atomic rollback/snapshot validation via isolated PostgreSQL.
- Browser hero 0/1/2/3/5 states passed across AZ/RU/EN and widths 360/390/768/1280/1440. Expanded browser suite (autoplay, calculators, themes/screenshots) running; final outcome not yet recorded.
- Reviewed .vercel/qa-admin-credit.png and hero screenshot; corrected visual defects and reran screenshots. Complete screenshot review and legacy owner regression still pending.
- Build passed with local Supabase. Lint rerun pending; final fixture-free production build/typecheck required. No upgrade push, merge or production deployment yet.
- Next: finish expanded browser tests, review screenshot matrix, run complete local owner regression, audit/retest remaining failures, then safe migration/release prerequisites. Temporary QA route is created/removed by scripts/test-upgrade-ui.mjs; never ship a fixture build.

## Latest owner feedback implementation — 2026-12-03
Authoritative attachment d3533680-68c5-4f4d-b30b-d5f01a81acf7. Added root-stable theme provider (removed locale/admin nested providers), properly sized switches, route invalidation on hero saves, visibility/focus refresh, explicit hero fetch failure, 3-second independent campaign carousel with pause/navigation/swipe, artwork-only mode inferred from empty description/CTA, price/action/empty-state refinements. Approved LEGAL_CONTENT_REVIEW.md all three languages and contact; public legal content implemented. Production migration history rechecked: six 20261203 migrations still pending. No production writes. Latest build passed; final owner/browser tests in progress. Do not release until new campaign/locale checks and full regression pass.

## Release candidate checks — 2026-12-03
- Local owner suite: 9 passed, 1 production-only test intentionally skipped. Includes real Auth/RLS/Storage, product CRUD/images/import/lifecycle/order, trade-in/analytics/quote/password/logout, new-service integration.
- Public upgrade browser suite: 6 passed; additional cart/product/catalog visual regression: 1 passed. Development-server locale navigation: 1 passed (existing port 3001 preserved). Five calculation/database tests passed earlier.
- Final lint, typecheck and fixture-free production-config build: passed. Sandbox-only SWC cache failure resolved by running the same build elevated; no source workaround.
- Reviewed screenshots include hero zero/multiple states, admin credit table, calculator locale/theme matrix and mobile cart. Campaign timer screenshot captures an animation frame under the test clock; functionality assertions passed.
- Remote main unchanged at e785276. Production migration dry-run lists only six 202612030001–006 files. No local rows will be copied. Production inventory baseline is in UPGRADE_HANDOVER.md.
- Migration recovery: additive tables/columns preserve old application compatibility. If application deployment fails, keep the old Vercel deployment active; do not drop new tables or erase new customer records. Functions retain legacy manual trade-in/import inputs. Use a forward correction for schema failures rather than rewriting applied history.
- Release candidate saved locally; migration application, merge/push and deployment follow only after these checks.

## Production migration verification
All six migrations 202612030001–006 applied and confirmed in remote history on 2026-12-03. CLI emitted a nonfatal pg-delta catalog-cache certificate-file warning after SQL application; explicit migration-history and inventory queries passed. All recorded counts and the WhatsApp setting exactly match the pre-migration baseline. No local test content copied. Deployment remains next.

## Released and verified — 2026-12-03
Application commit 6fc429e merged/pushed to main. Existing Vercel production deployment dpl_9W1zgozeztBTPfcg6jmktKMMM8Bk Ready; custom domain and Vercel alias verified. 18 public routes, admin guard, public APIs, live autoplay and product credit link passed. Production record counts preserved; all six migrations applied. Legal approval obtained and published. FINAL_ACCEPTANCE_REPORT.md is the authoritative acceptance evidence and limitations; UPGRADE_HANDOVER.md contains AZ administrator instructions. No remaining infrastructure or credential blocker. Actual campaigns/valuations/credit terms are owner configuration, deliberately empty. No local test data was migrated. The original delay sequence was not recorded; see report for the verified mechanism and scope of the fix.

## Final client adjustments — 2026-12-04 (IN PROGRESS, NOT RELEASED)
Authoritative request: attachment c91db2fa-8871-44ae-afe7-9c19a6009b40/Pasted text.txt. Branch codex/final-cart-promotions-20261204 from main dcbda9b.
Implemented locally: shared ProductPrice no longer renders public calculated percentage badges; previous/current prices and discount utility remain. Dedicated /promo route now renders all eligible campaign records from existing /api/campaigns with localized content, artwork-only support, dates, links, refresh and separate loading/error/empty states. Root cause was Info's legacy static noPromo placeholder.
Typecheck passed. Browser/visual tests, lint and production build for these changes NOT YET RUN. Production campaign status read-only query started; no production changes.
Still required: configurable payment methods and pickup/Baku delivery in existing settings; cart selectors/address/comment; backward-compatible server-validated quote extension and WhatsApp text; privacy flow assessment; targeted local settings/RLS integration and browser tests; final build; report update; migration if necessary; merge/push/deploy and production smoke checks. Do not release this partial branch as the completed task.
Next exact action: inspect site_settings schema and admin settings operation, then implement minimal payment/fulfillment configuration with all commercial methods disabled until administrator confirmation. Preserve existing checkout path and use current branches; do not invent delivery fee. Latest request authorizes safe minimal additive migration only after local tests. Production data remains authoritative and untouched.

## Checkout continuation — 2026-12-04
Implemented minimal checkout JSON configuration on existing site_settings with existing RLS; no new order storage. Migration 202612040001_checkout_preferences applied LOCAL ONLY. Methods default disabled. Admin Settings contains payment/pickup/delivery switches. Cart and checkout use accessible selectors, actual active branches, transient delivery address/comment and existing server quote validation; delivery fee remains unknown, no invented fees. Stale fulfillment fields excluded server-side. Quote API remains backward-compatible for product-level inquiries. Owner approved CHECKOUT_PRIVACY_REVIEW.md clarification in all three languages; public privacy amended only by that sentence.
Passed: five focused unit groups and real local checkout configuration/quote integration (restores preexisting local settings). Browser matrix/carousel regressions currently running. Production untouched; no new migration applied remotely, no push/deploy yet.

## Final client update verification — 2026-12-04
Implemented public percentage removal, live all-campaign Promotions listing, configurable payment/pickup/delivery settings, transient cart selections and authoritative WhatsApp quote extension. Existing product-level quote input remains compatible. Credit percentages/calculations unchanged. Approved privacy clarification published in code.
Tests: 5 focused logic tests passed; real local settings/quote integration passed, including actual admin switch/save UI, anonymous rejection, stale-field removal, current prices and setting restoration. Three targeted browser tests passed: main hero timer, campaign timer, final cart/promotions matrix (360/390/1440, light/dark; promotions AZ/RU/EN with 0/1/2 records). Screenshots in .vercel/final-cart-*.png, final-promotions-*.png and qa-checkout-admin.png reviewed. No real WhatsApp messages sent. Full previous regression matrix intentionally not repeated.
Production baseline: 155 products, 364 images, 2 admins, 6 requests, 3 branches, 2 eligible campaigns; campaign digest 683c2909b419e95806dc13ed88c5b570. Remote main dcbda9b unchanged. New migration only: 202612040001_checkout_preferences.sql (one JSON column + validation, default methods disabled, existing RLS retained). Final build/lint in progress; production migration and deployment pending. No production writes yet.

## Final client update released — 2026-12-04
Application commit 7c25180 merged/pushed. New checkout migration applied and verified; production baseline and campaign digest unchanged. Existing Vercel production deployment dpl_cCK75XosBpYdffAMDwPdbYgEkEQa Ready. Custom-domain smoke checks passed: 2/2 eligible campaigns and images in all locales, absent public percentage badges, cart fallback/config, five credit terms retain percentages, homepage and admin guard. All payment/fulfillment methods remain deliberately disabled until admin confirmation. No remaining implementation/release blocker. Detailed evidence and limitations in FINAL_ACCEPTANCE_REPORT.md; AZ settings instructions in UPGRADE_HANDOVER.md. Earlier pending notes superseded.
