# STATUS

## DONE
- Implemented Prisma schemas for SQLite (local) + Postgres (prod) with seed data (10 services, 2 customers, 4 orders, inquiries).
- Added Stripe Checkout flow, webhook handler, success + receipt pages with signed token validation.
- Expanded marketplace monetization (pricing labels, deposit vs quote CTAs, compare list, procurement-ready block, fallback to inquiry).
- Built legal/compliance hub + pages and wired legal links in header/footer with compliance footer line.
- Applied UI/UX fixes, animations, mobile header behavior, and navigation/link hygiene; added favicon + security.txt.
- Added SEO metadata + JSON-LD, sitemap/robots, CSP/security headers, and CWV optimizations (lazy-load SystemMap/filters, loading routes).
- Added Playwright navigation smoke tests; build + lint pass.

## TODO
- (Optional) Run `npm run test` after installing Playwright browsers if you want the e2e smoke tests to execute locally.

## Performance report
- Changes: lazy-loaded heavy client widgets (SystemMap, marketplace filters), fixed aspect placeholders to reduce CLS, swapped to `next/font` with `display: swap`, added route-level loading UIs, tightened caching headers for static assets, and trimmed client-only usage to interactive components.
- Measured: build output only. No Lighthouse/CrUX measurements were run.
- Verify locally: run Lighthouse in Chrome for `/` and `/marketplace`, check CLS/LCP/INP, and run `ANALYZE=true npm run build` to review bundle size.

## Dependencies added (why)
- `@prisma/client` / `prisma`: database access and migrations.
- `stripe`: payment checkout + webhook handling.
- `@next/bundle-analyzer`: bundle size inspection for CWV work.
- `@vercel/analytics` + `@vercel/speed-insights`: optional production analytics when `VERCEL=1`.
- `@playwright/test`: e2e smoke test for navigation regressions.

## Run instructions
- `npm install`
- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run test`

## Env vars
- `DATABASE_URL` (local: `file:./dev.db`; prod: Postgres URL)
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `RECEIPT_SECRET`
- `ANALYZE` (`true` to enable bundle analyzer)
- `VERCEL` (`1` to enable Vercel Analytics + Speed Insights)

## Deploy notes
- Vercel: set `DATABASE_URL`, Stripe env vars, `RECEIPT_SECRET`; run `npm run prisma:migrate:deploy` during deploy.
- Self-host: ensure HTTPS for HSTS; set CSP-compatible origins; run migrations and seed as needed.

## Files changed
- .gitignore
- LICENSE
- NOTICE
- STATUS.md
- app/layout.tsx
- app/globals.css
- app/page.tsx
- app/reportWebVitals.ts
- app/sitemap.ts
- app/robots.ts
- app/marketplace/page.tsx
- app/marketplace/MarketplaceClient.tsx
- app/marketplace/loading.tsx
- app/marketplace/[slug]/page.tsx
- app/insights/page.tsx
- app/insights/loading.tsx
- app/insights/[slug]/page.tsx
- app/how-we-work/page.tsx
- app/security/page.tsx
- app/about/page.tsx
- app/contact/page.tsx
- app/capabilities/page.tsx
- app/legal/page.tsx
- app/legal/terms/page.tsx
- app/legal/privacy/page.tsx
- app/legal/cookies/page.tsx
- app/legal/responsible-use/page.tsx
- app/legal/security-disclosure/page.tsx
- app/legal/export-controls/page.tsx
- app/success/page.tsx
- app/receipt/[id]/page.tsx
- app/api/inquiry/route.ts
- app/api/checkout/route.ts
- app/api/webhooks/stripe/route.ts
- components/Header.tsx
- components/Footer.tsx
- components/InquiryForm.tsx
- components/MotionIn.tsx
- components/SystemMap.tsx
- components/SystemMapClient.tsx
- components/MarketplaceClientLoader.tsx
- components/ServiceCard.tsx
- components/ServiceFilters.tsx
- components/CheckoutButton.tsx
- components/JsonLd.tsx
- components/Breadcrumbs.tsx
- content/services.ts
- content/insights.ts
- lib/brand.ts
- lib/seo.ts
- lib/commerce.ts
- lib/stripe.ts
- lib/prisma.ts
- lib/receipt.ts
- prisma/schema.prisma
- prisma/schema.postgres.prisma
- prisma/seed.js
- prisma/migrations/migration_lock.toml
- prisma/migrations/20260114221000_init/migration.sql
- public/og.png
- public/manifest.webmanifest
- public/.well-known/security.txt
- public/app/favicon.svg
- public/app/favicon-96x96.png
- public/app/favicon.ico
- public/app/apple-touch-icon.png
- public/app/web-app-manifest-192x192.png
- public/app/web-app-manifest-512x512.png
- public/app/site.webmanifest
- public/app/Lucien_Symbol.png
- next.config.ts
- package.json
- package-lock.json
- playwright.config.ts
- tests/navigation.spec.ts
- eslint.config.mjs
- postcss.config.mjs
- tsconfig.json
