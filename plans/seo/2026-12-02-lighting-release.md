# Lighting release: discovery and feature status

This release extends the existing website and owner tools. Source code is implemented; production readiness still depends on business inputs and VPS checks. It does not guarantee rankings, indexing, AI citations or local recommendations.

## SEO changes in this release

- Lighting has a dedicated service page and a separate, useful installation planning guide covering photos, rooflines, package scope, warranties, pricing questions and deposit acceptance.
- Both pages join the existing sitemap and guides index. The lighting page links to its guide and related services; guide consultation links point to the correct lighting form anchor.
- Shorter lighting search metadata describes permanent outdoor/Christmas lighting and the confirmed Lower Mainland/Fraser Valley coverage. No unverified cities, branch addresses, ratings, product claims or testimonials were added.
- Public service schemas have stable identifiers and explicitly qualified BC service regions. Existing Organization/WebSite, breadcrumb, canonical and social metadata remain.
- `/llms.txt` includes lighting and its guide through the existing configuration. It is a public navigation aid, not a special ranking mechanism.
- The sitemap checker now also rejects private `/quotes` URLs. Customer proposals remain unindexed and retain token-scoped access and private caching headers.
- Stale visible references to eight guides were removed so content matches the new division.

## What is and is not complete

| Requested capability | Current status |
| --- | --- |
| Lighting division and homepage prominence | Implemented; other divisions remain. Genuine TKG lighting photos must still be uploaded. |
| Exact Crystal Lights visual copy using TKG photos | Similar lighting flows are implemented; exact visual parity is not claimed. The current text-led hero awaits supplied TKG imagery and browser review. |
| Remove Brinks dealer branding | Removed from website content. |
| Add/edit cars without coding | Implemented in `/admin/inventory`, including seller attribution, photos and availability. |
| Customers separate from Leads, with direct creation | Implemented in `/crm/customers`; standalone creation is admin-only under existing CRM permissions. |
| All screenshot account submodules | Not full parity: dedicated pending/declined accounts, CS account-number screens and every named submenu from the screenshots are not implemented. Existing lead/account/import features remain available. |
| Unique quotation links | Implemented; editing an unaccepted quotation rotates its link/version. |
| House photo upload, roofline marking, before/after and colours | Implemented, including keyboard point controls and a before/after overlay. This is a design visualization, not automatic photorealistic house relighting. |
| Specifications, warranty, installation, measurements, discounts, packages | Editable in the owner quotation dashboard; the business must supply actual commercial terms. |
| Online acceptance and sent/viewed/accepted/paid tracking | Implemented. Link generation does not send messages automatically. |
| Stripe deposit | Integration and mocked handler checks implemented; live/test-mode activation requires secure Stripe configuration and delivery verification. |
| Reuse for security, moving and other services | Generic quotation editor supports the existing divisions. Quotation/customer CRM tools retain their separate existing sign-ins. |
| Mobile readiness | Responsive code is present. Rendered desktop/mobile verification remains pending because browser access was blocked. |

## Checks before push

- Website production build: passes on the final retry.
- Prerendered HTML SEO audit: 33 public pages, zero errors, zero editorial warnings. See [saved evidence](2026-12-02-prerender-verification.json).
- SEO configuration invariants: 33 unique public URLs, nine service/guide pairs, unique metadata and valid service identity links; private URLs excluded.
- Inquiry forwarding and attachment regressions: 14 tests pass.
- Isolated quotation/storage/payment checks pass. CRM's existing unit suite previously passed all 37 tests, with type/lint and service-role checks passing.
- Rendered browser testing and CRM database integration remain blocked. The attempted CRM production build could not fetch Google Fonts in this environment, so its full bundle remains unverified.

## VPS update

From the existing repository folder on the VPS, run the established update command:

```bash
sudo ./update.sh
```

It fetches `origin/main`, fast-forwards a clean checkout, builds the website and updates the CRM. The new lighting pipeline migration is included under `crm/db/migrations/20261202100000_lighting_pipeline.sql`. Keep the existing persistent data directories and environment files. Configure Stripe secrets in `/etc/tkg-ventures.env`, never in committed files.

After the update succeeds, run the rendered SEO checker from the same folder:

```bash
node scripts/check-seo.mjs https://tkgventuresltd.ca
```

Check the lighting page, consultation form, customer permissions, quote creation/acceptance, photo uploads and a Stripe test-mode deposit before enabling live payments. Source, mock and unit checks do not replace these production checks.

## Business-owned search work after deployment

- Verify the actual Google Business Profile and keep real categories, services, service regions, phone, hours and website links accurate. Publish permissioned installation photos and collect genuine customer reviews.
- Verify Search Console, submit the sitemap and inspect important service/guide URLs after deployment. Check whether hosting/CDN rules let crawlers read public pages.
- Add real project examples and answer genuine customer questions as installations are completed. Measure queries, clicks, qualified inquiries and conversions rather than assuming an SEO score means business results.
- A 250 km radius still needs an exact operating base to map. Current public coverage is limited to the confirmed Lower Mainland/Fraser Valley description.

Official guidance: [Google AI features and websites](https://developers.google.com/search/docs/appearance/ai-features) and [Google local ranking](https://support.google.com/business/answer/7091). Google describes normal SEO fundamentals for AI search eligibility; local rankings also depend on relevance, distance and prominence. Neither source promises placement.
