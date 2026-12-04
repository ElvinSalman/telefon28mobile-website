# Final acceptance report — 2026-12-03

Application release: 6fc429e7d59cc826b50f58d623976826a89e46a3. Existing main merged and pushed. Vercel production deployment dpl_9W1zgozeztBTPfcg6jmktKMMM8Bk is Ready and aliased to telefon28mobile.az and telefon28mobile-website.vercel.app.

## Owner feedback resolution
- Compressed featured switch: fixed 44×26 track/20px thumb with explicit flex dimensions overriding generic checkbox styling. Ordinary consent/filter checkboxes retain 18px alignment.
- Featured vs hero: distinct controls and explanatory wording; hero membership remains transactional/idempotent and preserves overrides/order.
- Delayed hero display: existing server queries were already no-store; the open page only refreshed every 30 seconds and mutations had no route invalidation. Added successful-save invalidation and focus/visibility refresh; eligible unpublished/imageless records remain excluded. Fetch errors are now distinct from intentionally empty configuration. The exact original owner sequence was not recorded, so no claim is made that all delay arose from caching.
- Locale script warning: ThemeProvider was inside the locale subtree and could remount its initialization script. Moved it to the stable root; removed duplicate public/admin providers. Repeated locale-navigation checks pass in production and development modes with script/hydration console monitoring.
- Campaigns: full-width presentation, image/text or artwork-only display, separate 3000ms autoplay, arrows/dots/swipe, keyboard controls, pause control, hover/focus/hidden-tab/reduced-motion handling. Main hero remains 5000ms.
- Product actions and cart: credit action spacing, separated unit prices/discount/subtotals, wrapping layouts; actual selling-price calculations preserved.
- Credit: styled contextual back navigation, centered empty state, compact configured term cards and dedicated admin terms table.
- Trade-in: compact cards/request area, model-specific search label, normalized display-only storage units, existing accessible search/select retained, server snapshot validation preserved.
- Hero visuals/admin: bounded heading size, theme-token floating card contrast, actual thumbnails, compact rows and position input. Product and custom-banner creation remain distinct with optional advanced fields.
- Privacy/terms: all AZ/RU/EN drafts and contact explicitly approved by owner; public placeholders replaced with approved content.

## Verification
- Five focused calculation/database tests passed (discount validation, campaign/Baku scheduling, calculator math, hero eligibility, migrations/RLS/import rollback/snapshots).
- Full isolated owner suite: 9 passed, 1 production-only test intentionally skipped. Real Supabase Auth, RLS and Storage; CRUD, images, import, archive/restore/delete/order, trade-in/analytics/order quote/password/logout; campaign cleanup and hero membership integration.
- Upgrade browser suite: 6 passed. Additional discounted cart/product/catalog matrix: 1 passed. Development locale check on existing localhost:3001: 1 passed.
- Representative widths: 360, 390, 768, 1280, 1440; AZ/RU/EN and both themes covered across the modified interface tests. This is representative coverage, not every possible device/browser/record combination.
- Final lint, typecheck and fixture-free production build passed. A sandbox SWC cache restriction required elevated build execution, without package/configuration changes.
- Live custom-domain hero autoplay, product details and product-specific credit link passed. Production credit has no configured terms and correctly shows its informational state.
- No production destructive CRUD tests or administrator password changes. Admin writes verified in isolated local Supabase, not by modifying real production inventory.

## Database preservation
All six migrations 202612030001–006 applied and confirmed in production history. CLI catalog-cache warning was nonfatal; explicit post-checks passed. Pre/post counts matched exactly: 155 published products, 364 images, 10 brands, 11 categories, 3 branches, 2 admins, 6 customer requests, 279 analytics rows. WhatsApp unchanged. Three hero slides initialized from existing inventory. Zero campaigns/valuations/credit terms copied from local tests.

## Screenshots
Local ignored files under .vercel/: production-home-desktop.png, production-home-mobile.png, qa-admin-hero.png, qa-admin-campaigns.png, qa-admin-credit.png, qa-cart-light-390.png, qa-detail-dark-1440.png, qa-campaign-desktop.png, qa-campaign-mobile.png, qa-trade-*-*.png, qa-credit-*-*.png. Screenshots reviewed include hero, admin, calculator matrix and cart. Clock-driven campaign screenshots can capture transition opacity; timing assertions passed.

## Manual configuration / limits
The owner must enter actual campaigns, trade-in values and financing terms. No fabricated commercial configuration is published. Ready-made campaign artwork mode uses an image with empty description/CTA; title remains its accessible name. Search/select was retained instead of introducing a custom combobox. First-time product hero selection becomes available after the product is successfully saved. The broad original owner delay sequence was not reproducible from a saved trace; refresh/invalidation and eligibility paths were inspected and corrected.

See UPGRADE_HANDOVER.md for practical Azerbaijani administration instructions and LEGAL_CONTENT_REVIEW.md for the approved legal copy.

## Live production smoke results
18 public routes (home/catalog/trade-in/credit/privacy/terms across AZ/RU/EN) passed on https://telefon28mobile.az. Admin redirects to login; campaigns/calculators APIs return 200; Vercel alias works; no observed script/hydration/page errors. Three hero slides confirmed. Actual live 5-second autoplay and product-specific credit navigation passed. Custom DNS resolves to public Vercel addresses; the prior 10.10.10.10 blocker is no longer present.

# Final client update — 2026-12-04 (supersedes earlier release details)
Application release: 7c25180. Merged and pushed to existing main. Vercel production deployment dpl_cCK75XosBpYdffAMDwPdbYgEkEQa / telefon28mobile-website-qxrp3y0gn.vercel.app reached Ready and is assigned to telefon28mobile.az.

## Completed requests
- Removed automatically generated discount percentages from shared public product pricing. Previous/current prices, discounted-only detection, admin preview and credit percentages remain. Uploaded artwork and administrator-authored text are not rewritten.
- Promotions root cause: the dedicated route used the legacy static Info placeholder. It now reads the same /api/campaigns records and eligibility rules as the homepage, displays all eligible records, supports localized text/artwork/dates/links and separate loading/error/empty states.
- Added administrator-controlled Cash, Card payment, Card-to-card transfer and Credit preferences, plus Store pickup and Baku delivery. Defaults are disabled pending commercial confirmation. Existing Settings/branches/RLS reused.
- Cart and existing checkout route offer enabled methods, active branch selection, delivery address and optional note. Only relevant fields enter WhatsApp messages. Current selling prices and quantities remain server-validated; no fee is invented. Missing configuration preserves ordering with store-confirmation text.
- Address/comments remain transient browser/server request data, not database records or analytics. No card credentials collected and no messages sent automatically. The owner approved the minimal AZ/RU/EN privacy clarification; existing legal terms otherwise preserved.

## Targeted verification
Five focused logic tests passed. Local real-Supabase configuration/quote integration passed, including actual admin switch/save, anonymous denial, price-change rejection, required delivery address, disabled methods, stale pickup/delivery-field exclusion and restoring prior local settings. Three browser tests passed: hero five-second timer, campaign three-second timer, and final cart/promotions matrix. Screenshots covered configured cart 360/390/1440 light/dark and Promotions 0/1/2 campaigns in AZ/RU/EN. Lint, explicit typecheck and final fixture-free production build passed. Full prior regression matrix was intentionally not repeated. Enabled payment/delivery workflows were tested locally; production configurations were not changed for testing.

## Production preservation and smoke checks
New migration 202612040001_checkout_preferences.sql applied and confirmed in remote history. Existing six migrations were not rewritten/reapplied. CLI emitted its nonfatal pg-delta cache warning; explicit verification succeeded. Pre/post records: 155 products, 364 images, 2 admin memberships, 6 requests, 3 branches, 2 campaigns. Both campaigns are eligible and their complete-record digest remained 683c2909b419e95806dc13ed88c5b570. Public WhatsApp unchanged.
Live browser checks passed on telefon28mobile.az: both campaigns on AZ/RU/EN Promotions, both images decoded (1894×830), catalog/detail badges absent, cart fallback/configuration, five real credit terms with percentages, homepage hero/campaign availability and unauthenticated admin redirect. No observed page errors. No production test records, customer submissions or WhatsApp messages.

## Current commercial configuration and limitations
Production payment methods: none enabled. Fulfillment: none enabled. Administrator must enable confirmed methods in Ayarlar → Ödəniş və çatdırılma. All three real branches are available when pickup is enabled. Delivery charge is always confirmed by the store; no configurable fee was added. No gateway, courier integration or order-storage subsystem. Address/comment state survives client navigation but not a full reload. No infrastructure/credential blocker remains.

## Screenshot evidence and instructions
Reviewed screenshots: .vercel/final-cart-light-390.png, final-cart-dark-1440.png, qa-checkout-admin.png, live-promotions-loaded.png, live-final-cart.png; additional locale/width screenshots remain in .vercel and are intentionally ignored by Git. UPGRADE_HANDOVER.md includes concise Azerbaijani instructions for all released features and the new settings. CHECKOUT_PRIVACY_REVIEW.md records explicit owner approval.
