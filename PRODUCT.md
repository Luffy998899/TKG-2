# TKG Ventures

TKG Ventures provides home and business services in the Lower Mainland and Fraser Valley, British Columbia. The public website helps visitors understand its divisions and request a consultation. Its separate CRM is used by the owner and sales representatives, mainly on phones.

## Current product commitments

- Permanent outdoor and Christmas lighting lead the homepage. Security, automotive, moving and other divisions remain available.
- Use TKG branding and genuine, permissioned TKG photographs for installation work. Product specifications, warranty and commercial promises must be entered by the business rather than invented.
- Customers represent people/accounts. Leads represent sales opportunities. The CRM owns customer records and access permissions; the website quote editor can search them through an authenticated server bridge.
- The owner creates customer quotations without coding, uploads a house photograph, marks rooflines and enters packages, rates, discounts, taxes and deposit terms.
- A customer receives a unique private quotation link, previews lighting colours on the marked roofline, reviews the written scope and accepts a package. Accepted content and pricing are locked. Stripe deposits are confirmed only by verified payment events.
- Public service content should be discoverable. Customer quotation content must remain excluded from search indexing and must not expose unrelated customer records.
- The owner manages partner vehicle listings with the actual selling dealership named. TKG's automotive service remains sourcing/referral.

## Use and accessibility

Visitors and staff need a working phone interface, clear actions, readable forms and keyboard alternatives for visual editing. Marketing pages persuade; admin pages support accurate work. Keep the existing Archivo/Inter type system, light paper surfaces and dark hero sections unless the owner requests a broader brand redesign.

## Implementation boundaries

Public website and owner tools live in the root Next.js app. Staff/customer CRM lives under `/crm` in its own Next.js app and PostgreSQL database. Quotation and public vehicle records currently use the website's persistent filesystem with cross-process locking. This requires the existing VPS/persistent disk deployment. Production deployment, actual payment credentials and business photography remain separate launch tasks.
