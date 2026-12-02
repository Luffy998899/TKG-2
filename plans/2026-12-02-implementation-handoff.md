# TKG lighting and quotations: implementation handoff

## Implemented in the repository

| Area | Where to use it | Behavior |
| --- | --- | --- |
| Homepage | `/` | Lighting-led hero; other divisions remain. The previous WebGL journey is no longer mounted on the homepage. |
| Lighting division | `/services/permanent-lighting` | Service content, local coverage, process, FAQs, consultation form and local house-photo colour studio. |
| Lighting photography | `/admin/lighting` | Owner uploads a permissioned TKG installation photo for both heroes. |
| Partner vehicle listings | `/admin/inventory` | Create/edit vehicle details, photo, dealer attribution and available/reserved/sold/hidden status. Available/reserved vehicles appear on the automotive page. |
| Customer accounts | `/crm/customers` | Separate searchable account list. Staff retain existing access restrictions. CRM administrators can create a customer without creating a lead at `/crm/customers/new`. |
| Quotation editor | `/admin/quotations` | Create/edit drafts, search existing CRM customers, upload a house photo, mark rooflines, edit package line items, measurements, rates, discounts, tax, deposit, scope, warranty and specifications. |
| Customer proposal | `/quotes/<unguessable-token>` | Private, unindexed quotation with before/after lighting overlay, scene/custom colours, package selection, explicit acceptance and Stripe deposit checkout when configured. |
| Tracking | `/admin/quotations` | Link-ready/sent, viewed, accepted and paid states. Viewing counts client page opens, with a one-minute repeat suppression. Generating a link does not send an email or message. |

Quotations are reusable across the configured services. Non-lighting proposals can omit the house-photo visualization. Accepted proposals are immutable. Editing an unaccepted proposal creates a new version and revokes the previous link; the edited draft must be published again. Links can be revoked before acceptance.

The website's owner tools and the staff CRM continue to use their existing separate sign-ins. The owner quote editor reads CRM customer snapshots through a signed server-to-server lookup; it does not create a second customer database. Direct standalone customer creation remains CRM-admin-only under the existing permissions.

## Audit fixes

- Submission add/read/delete updates use a cross-process lock, preventing concurrent JSON updates from silently overwriting records. Corrupt/unreadable stores now fail explicitly instead of resetting to empty data.
- Public inquiry sources and scalar fields are validated against actual form configurations. Upload batches are checked before storage, and removed submissions remove their attachments.
- Owner login attempts are throttled per hashed caller identity. The existing nginx deployment overwrites `X-Real-IP`; do not expose the Node process directly to the public internet without an equivalent trusted proxy.
- Notification calls have finite timeouts and rejected webhook responses are logged. Durable notification retry/outbox management is not added by this change.
- Mobile navigation uses click activation, focus entry/containment/return and closes on desktop resize. Dropdown Escape restores trigger focus. Required and error states are exposed in forms.
- The homepage no longer mounts the continuously rendering WebGL scene. Its components remain available in the repository but are not used by the new homepage.

## Payment setup

Configure `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in the website server environment. Register `https://tkgventuresltd.ca/api/stripe/webhook` for `checkout.session.completed` (the handler also supports `checkout.session.async_payment_succeeded`). Use Stripe test mode first.

Checkout amounts are calculated on the server in CAD cents from the accepted package. Repeated clicks reuse an open session. Payment events must have a valid signature and timestamp and match the quote version, session ID, CAD currency and expected deposit amount. The return URL never marks a deposit paid.

No Stripe account was connected, no checkout was created against Stripe, and no payment was made during this work. Synthetic mocked checks exercise the actual checkout/webhook handlers.

## Deployment requirements

- Deploy the website and CRM together so the signed customer lookup endpoint is available. Existing `CRM_INGEST_URL` and `CRM_INGEST_SECRET` connect them; secret values must stay server-side.
- Apply `crm/db/migrations/20261202100000_lighting_pipeline.sql` through the existing migration process. It adds the lighting pipeline with a zero commission rule for the business to configure.
- Keep `TKG_DATA_DIR` on the VPS's persistent disk and include it, with uploads, in backups. Website quotations and vehicles use this store; the CRM continues to use PostgreSQL.
- Store locks fail closed after a process crash. If a named `.json.lock` directory remains, stop all website writers, confirm no process is holding the operation, back up the corresponding JSON and remove that exact stale lock before restarting. Never remove a live lock.
- Server Actions accept up to 10 MB, covering the advertised 8 MB photo upload plus multipart overhead. Keep nginx's request limit at least this large.
- Quotation URLs use `same-origin` referrer policy to avoid sending token URLs to third parties while retaining same-origin request checks.

No commit, push, production migration or deployment was performed.

## Validation and limits

- `node scripts/check-quotations.cjs`: passes real-module checks against a disposable isolated store, including concurrent writes, lock behavior, required-field bypass rejection, money rounding/bounds, immutable acceptance, version/token changes, consent and origin checks, payment session reuse, webhook signatures/timestamps/idempotency and attachment deletion. Delivery providers and Stripe are mocked.
- Public website TypeScript and lint: pass.
- CRM TypeScript, lint and service-role containment: pass.
- Existing CRM unit suite: 4 test files, 37 tests pass.
- Configured colour contrast: 88/88 pairs pass, including the lighting palette. This is not a rendered-page contrast certification.
- Earlier production website builds were blocked by Windows permission errors. A later retry on December 2 completed successfully, including production compilation, type/lint checks and page generation. The generated standalone server entry and Next package are present. Browser/runtime acceptance remains a separate requirement.
- Local HTTP requests and the available browser could not reach the local server in this environment. No valid screenshots, rendered responsive checks, focus interaction tests or real Core Web Vitals were captured. The independent interface review requires desktop/mobile capture before visual sign-off; its three source findings were corrected and rechecked.
- The detector's branding broken-image warning is a comment false positive. Other advisories concern incumbent design-token exceptions; no unrelated visual changes were made to silence them.
- CRM database integration tests were attempted and stopped because local PostgreSQL is not running. Migration execution remains unverified. Production customer data was not touched.
- The CRM production build was attempted. Its service-role precheck passed, then compilation stopped because Google Fonts could not be reached to fetch Archivo and Inter. The complete CRM production bundle is not verified; CRM source type/lint checks and its unit suite passed separately.
- The additional SEO pass added the lighting planning guide, matched consultation anchors, removed stale guide counts and shortened lighting metadata. `node scripts/check-seo-config.cjs` passes for 33 public URLs and nine services/guides. `scripts/check-seo.mjs --offline` checks the actual prerendered output: 33 pages, zero errors and zero editorial warnings; evidence is in `plans/seo/2026-12-02-prerender-verification.json`. This is not an HTTP or browser check.
- Existing inquiry-forwarding and attachment regression suites pass all 14 tests after updating their synthetic fixtures to satisfy the actual server form requirements. The validation rules were not relaxed to make tests pass.

## Business inputs still needed

1. Genuine TKG lighting photographs, with permission to publish. The hero deliberately remains text-led until one is uploaded.
2. Actual product specifications, warranty terms, rates, tax and deposit rules. Drafts can be prepared now; sharing requires written specifications, warranty and installation scope. No competitor warranty or product claim was copied.
3. Stripe configuration in a secure environment, followed by a real test-mode checkout and webhook delivery check.
4. An exact operating address/map pin only if a precise 250 km service-radius map is required. The confirmed public coverage remains the Lower Mainland and Fraser Valley.

Local SEO service metadata, sitemap inclusion, structured service/FAQ data, internal navigation and coverage copy are implemented. Search ranking or indexing timing is not guaranteed; Google Business Profile work and production search verification remain launch tasks.
