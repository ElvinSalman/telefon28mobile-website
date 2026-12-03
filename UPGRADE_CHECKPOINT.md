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
