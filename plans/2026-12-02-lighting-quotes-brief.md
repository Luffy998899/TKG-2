# TKG lighting, customers and quotations

TKG Ventures needs a lighting division with a prominent presence on its main website, clear customer and lead management, editable vehicle listings, and a branded quotation experience. The quotation system must support lighting first and later security, moving and other services.

## In scope

- Add permanent outdoor and Christmas lighting as a division. Use crystallights.ca as the layout and interaction reference, with TKG branding and TKG project photographs. Give lighting prominence on the main page, consistent with the requested security-page treatment; the exact homepage composition remains to be settled.
- Remove Brinks Home dealer branding and review affected security content and navigation for remaining dealer claims.
- Add an accessible vehicle listing management flow with photos, vehicle details, price and availability. Retain the existing partner/dealership attribution unless TKG's business model has changed.
- Make Customers and Leads distinct dashboard areas. Support creating a customer directly and finding existing customers without treating every customer as a lead. Use the supplied screenshots as information-architecture references; precise submenu actions still need mapping to actual TKG workflows.
- Give each quotation a unique customer link and a mobile-friendly TKG page with house pictures, before/after comparison, interactive lighting colours, product specifications, warranty, installation scope, package choices, discounts, pricing and acceptance.
- Let authorized staff create and edit quotations without coding, select or create customers, upload photos and previews, enter measurements and rates, and generate shareable links.
- Provide a dashboard roofline editor: staff upload a customer house photo and mark light placement; customers can change the marked lights' colours on their quotation. This workflow was selected by the user on December 2, 2026.
- Track quote sharing, views and acceptance. The owner's December 5 direction supersedes the earlier Stripe requirement: no website payments for now. Quote requests and acceptance must work without payment-provider credentials; the team arranges any payment terms directly.
- Reuse customer records and a service-specific quotation structure for later security and moving quotations.
- Plan local search coverage for permanent lighting and Christmas lights, including service content, metadata, internal links and verified local business details. Search visibility is a goal; ranking cannot be guaranteed.
- Confirmed lighting service regions are the Lower Mainland and the Fraser Valley. Use the user-supplied public coverage line: "Serving the Lower Mainland and the Fraser Valley." Target lighting service content to those regions. The earlier requested 250 km radius remains a coverage goal whose exact boundary cannot be mapped until the operating base is confirmed; do not infer additional service regions from it.
- Review affected code for concrete correctness, privacy, permissions, payment and persistence risks before implementation.

## Existing system: initial evidence

- The public site is a Next.js 14 application at the repository root. The CRM is a separate Next.js 16 application mounted at `/crm`, using PostgreSQL and existing customer access controls. Reuse these boundaries rather than assuming both apps share code or sessions. See `crm/README.md`.
- Current public vehicle cards read an empty `selectedVehicles` array in `src/config/automotive.ts`. Adding entries shows the section, but this currently requires a code edit. `src/components/automotive/SelectedVehicles.tsx` renders the cards and selling dealership attribution.
- The CRM already stores customers separately from deals, but exposes only a customer detail route; Leads displays deals across stages. New Lead supports selecting an existing client. Reuse this customer model and add the missing customer list and direct creation screens.
- Current customer permissions give representatives access through assigned deals. Creating a standalone customer therefore needs a defined owner/access rule; otherwise the creating representative may not be able to read that record. Evidence: `crm/db/migrations/20260926120300_rls.sql`.
- The CRM uses `/crm` as its base path and redirects unauthenticated requests except an explicit public allowlist. Public quotations need a deliberately scoped public surface rather than a blanket exception to CRM authentication.
- The requested `/quotes` address is a path under the main domain. `quotes.tkgventuresltd.ca` would be a subdomain. Final routing should fit the existing VPS reverse proxy and keep CRM pages private.
- `photos-in` currently contains its import instructions, with no source lighting photographs in that folder. Available public assets have not yet been verified as TKG lighting work.

## Reference observations

- [Crystal Lights](https://crystallights.ca/) includes a scene-changing hero, before/after comparison, a colour studio, installation gallery, process, product/app features and service-area content. Its product claims, warranty and reviews belong to that business and require TKG-specific replacements.
- [Splash N Shine quotation](https://shine.splashnshine.ca/tushar3) resolves to a personalized lighting proposal with house pictures, comparison, colour control, measurements, line-item pricing, discount, warranty and an acceptance confirmation. The retrieved content describes a later deposit step; a working Stripe checkout was not verified. No proposal was accepted or paid during research.
- Page content was retrieved for both supplied URLs. Interactive behavior and visual fidelity have not yet been browser-tested.

## Proposed safeguards and design boundaries

These are proposals for the design, not completed implementation.

- Keep full customer records and quote editing behind existing staff authentication. Public links should expose only their quotation, use unguessable tokens, support revocation and remain excluded from search indexing.
- Calculate amounts on the server using integer cents. Confirm deposits from signed Stripe webhooks with duplicate-event handling, rather than from a browser success page.
- Preserve the exact accepted quote version and distinguish an accepted quotation from a paid deposit. Define what happens if staff revise a quote after sharing or acceptance.
- Let lighting presets affect only the marked roofline or a prepared lighting layer, so changing colours does not tint the entire customer house picture.
- Use TKG-approved facts for products, warranty, installation promises, rates, tax and deposit settings.

## Implementation authorization

The user instructed implementation to start and to continue autonomously until a real blocker needs their input. Promote lighting in the homepage hero and retain all other divisions, following their acceptance of that proposal. Business facts and production payment configuration must remain unset until supplied. Complete reversible implementation and local checks without further routine approval.

## Open questions

- The named service regions are settled. If an exact 250 km coverage map is needed, what operating address or map pin should be its centre? This does not block planning content for the confirmed regions.
- Which TKG lighting photographs, product specifications and warranty terms should be used?
- What are TKG's deposit rule, currency, tax treatment and package prices, and which Stripe account will receive payment? Account details should be configured privately during implementation.

## Research underway

The initial audit is recorded in [Current website audit](2026-12-02-current-website-audit.md). Implementation has now started under the user's instruction. See [Implementation handoff](2026-12-02-implementation-handoff.md) for routes, completed functionality, audit fixes, validation and launch dependencies. Independent source reviews were completed and their actionable findings were fixed. Rendered browser verification, production configuration and business assets remain outstanding.
