# TKG current website audit

December 2, 2026. Read-only code and interface audit. No application fixes were made.

What this repo does: The public website promotes TKG's services and collects inquiries and applications. It stores submissions in JSON files, delivers notifications, and forwards sales inquiries to a separate PostgreSQL CRM. This audit assumes the documented VPS deployment, concurrent visitors and an administrator working in the inbox.

## Scope and evidence

Reviewed public website configuration, layout, navigation, form controls, address autocomplete, contact overlays, motion components, vehicle cards, submission storage, inquiry delivery and admin authentication. CRM architecture and customer permission boundaries were inspected for the planned quotation integration; this is not a complete audit of every CRM route, query or database policy.

- Public website TypeScript check: `npx tsc --noEmit` completed successfully.
- Public website lint: `npm run lint` passed with no warnings or errors.
- Existing contrast checker: `node scripts/check-contrast.mjs` passed all 80 configured colour pairs. This does not measure rendered text over photographs or every translucent surface.
- Interface detector: one warning, manually rejected as a false positive; see below.
- Backend reproductions used the actual store/route code with isolated in-memory filesystem and delivery mocks. No live inquiry, email, payment or customer record was created.
- Development server started, but the browser could not reach its local URL. Desktop/mobile screenshots, keyboard interactions, page overflow, screen-reader output and real performance measurements could not be verified. UI findings below are based on explicit source behavior, not screenshots.

## Must fix

### 1. [P1] Concurrent inquiries can overwrite each other

**Location:** `src/lib/store.ts:199`, with the same pattern at lines 208 and 216. **Category:** correctness/data loss.

- **What this is:** Each submission reads the full submissions array, changes it, then replaces the JSON file.
- **Problem:** Two requests can read the same array before either saves. The final rename leaves only the last request's update. Admin mark-read and delete actions can also overwrite new submissions. Isolated execution of two simultaneous additions left only the second record.
- **Fix:** Store submissions in the existing database or lock the complete read/change/write operation across all writing processes. Atomic rename alone does not prevent lost updates.
- **If skipped:** Valid inquiries silently disappear from the inbox.

### 2. [P1] The inquiry API accepts requests that fail the actual form requirements

**Location:** `src/app/api/inquiry/route.ts:448`. **Category:** validation/implementation integrity.

- **What this is:** Browser forms use a configured validation schema, but callers can post directly to the API.
- **Problem:** The server checks only a truthy source and an object-like values field. Empty required fields and invented sources returned HTTP 200, saved a submission and invoked mocked email in isolated execution. Required contact details, configured options and any form-specific consent requirements are not enforced there.
- **Fix:** Resolve a recognized source to its form configuration and validate values on the server before writing uploads or sending notifications. Enforce appropriate field and payload limits.
- **If skipped:** Invalid inquiries enter storage and delivery pipelines, and arbitrary requests consume email and disk resources.

### 3. [P1] Public admin login has no limit on password attempts

**Location:** `src/app/admin/actions.ts:34`; `src/lib/admin-auth.ts`. **Category:** authentication/privacy.

- **What this is:** The public site's `/admin` inbox uses a shared owner password.
- **Problem:** Every login request immediately checks another password. No lockout or throttling was found in the action, helper, root Next configuration or inspected generated nginx configuration. The separate CRM's login controls do not protect this endpoint. No live guessing was attempted.
- **Fix:** Add durable rate limiting and temporary lockout for failed attempts, with controls appropriate to the deployment.
- **If skipped:** Automated guessing targets the area that holds customer and applicant records. A separate production network control, if present, must be verified rather than assumed.

### 4. [P1] The mobile menu does not open with standard keyboard activation

**Location:** `src/components/Header.tsx:279`, especially line 285. **Category:** accessibility/responsive navigation. **Standard:** WCAG 2.1.1 Keyboard.

- **What this is:** The navigation toggle shown below the desktop breakpoint is a button.
- **Problem:** Its only activation handler is `onPointerDown`. Enter, Space and assistive-technology activation produce button click events without a pointer-down event, so they do not update the menu state.
- **Fix:** Handle activation with `onClick`, which supports pointer, keyboard and assistive technology.
- **If skipped:** Users navigating by keyboard at mobile/tablet widths cannot open the main navigation. The conclusion follows from the handler; a browser reproduction remains pending.

## Should fix

### 5. [P2] Failed and deleted submissions leave personal attachments behind

**Location:** `src/app/api/inquiry/route.ts:454`; `src/lib/store.ts:216`; `src/app/api/admin/files/[name]/route.ts`. **Category:** privacy/storage lifecycle.

- **What this is:** Attachments are saved during the file loop; deleting a submission removes only its JSON record.
- **Problem:** A valid PDF followed by a forbidden extension returned HTTP 400 after the first mocked file write, with no submission saved. Deleting a saved submission also leaves its files on disk. An authenticated admin holding the old download URL can still retrieve the remaining file.
- **Fix:** Validate the batch before writing, clean up files after processing failure, and remove associated files when a submission is deleted according to the intended retention policy.
- **If skipped:** Unused files accumulate and personal documents remain after an administrator believes the submission was removed. This is not anonymous public access.

### 6. [P2] Notification services can hold up the customer response and hide rejected webhooks

**Location:** `src/app/api/inquiry/route.ts:196`, `:344`, `:412`. **Category:** reliability/performance.

- **What this is:** The inquiry response waits for notification delivery.
- **Problem:** Email and optional webhook fetches have no explicit timeout. The webhook path also ignores HTTP error statuses. A stalled provider delays an already-saved inquiry, and a rejected webhook leaves no useful failure result.
- **Fix:** Bound outbound request duration, check response status and retain delivery failures for retry against the existing submission ID.
- **If skipped:** Customers can retry requests that were already saved, while webhook delivery failures go unnoticed.

### 7. [P2] The full-screen mobile menu does not contain keyboard focus

**Location:** `src/components/Header.tsx:108`, `:299`. **Category:** accessibility/responsive interaction. **Standard:** assess against WCAG 2.4.3 Focus Order and 2.4.11 Focus Not Obscured during browser validation.

- **What this is:** Opening the sheet covers the page below the header and stops the smooth-scroll controller.
- **Problem:** Opening it does not move focus into the navigation, contain focus, make the covered page inert or explicitly restore focus. Tab can continue through links in the covered main document rather than through a controlled menu interaction.
- **Fix:** Implement a consistent modal navigation pattern with focus entry, containment and return, while keeping the close control available. If the intended pattern is non-modal, ensure focus never disappears behind the covering sheet.
- **If skipped:** Keyboard users can navigate hidden content while the menu stays open. The missing controls are confirmed in source; exact obscured targets require browser validation.

### 8. [P2] Required fields and invalid groups are not fully announced

**Location:** `src/components/form/Field.tsx:39`, `:75`, and its label/fieldset branches. **Category:** accessibility/forms. **Standard:** WCAG 1.3.1 Info and Relationships; 3.3.2 Labels or Instructions.

- **What this is:** A shared component renders the site's required fields, including radio and checkbox groups.
- **Problem:** The required asterisk is hidden from assistive technology and controls do not receive `required` or `aria-required`. Radio/checkbox group controls also omit the error state used by other controls. Screen-reader users cannot reliably determine these states when inspecting a field.
- **Fix:** Expose required state using the appropriate native/ARIA property, and expose invalid state consistently on supported controls/groups. Keep existing labels and error descriptions.
- **If skipped:** Requiredness and validation state depend on visible punctuation or discovering a separate error message.

### 9. [P2] The visible homepage scene continuously renders while idle

**Location:** `src/components/journey/SceneCanvas.tsx:60`. **Category:** performance.

- **What this is:** The homepage mounts a WebGL scene that follows scroll position.
- **Problem:** Its frame loop is `always` whenever the canvas is visible. Even when the visitor stops scrolling, it continues requesting frames. The offscreen throttle works, but does not address an idle visible hero.
- **Fix:** Drive rendering from changes to scroll/animation state, and request further frames only while interpolation is still settling. Preserve smooth motion when moving to demand-based rendering.
- **If skipped:** The hero spends GPU and battery while the page is still. This is a source-confirmed rendering policy, not a measured frame-rate or battery benchmark.

## Interface audit score

These scores describe inspected source only. They are provisional and must not be read as rendered WCAG compliance or a measured page-speed score.

| Dimension | Score / 4 | Evidence and limitation |
| --- | --- | --- |
| Accessibility | 2 | Shared labels, error descriptions and focus rings exist; mobile activation and form states have confirmed gaps. |
| Performance | 2 | Responsive images, lazy canvas import and offscreen throttling exist; idle frame loop and unbounded notification waits remain. |
| Responsive design | 3 | Layouts and mobile controls use breakpoints and safe-area spacing; actual overflow and touch behavior could not be browser-tested. |
| Theming | 3 | Shared light/dark-section tokens and all 80 configured contrast checks pass; rendered overlays are unverified. A user-switchable dark mode is not an established requirement. |
| Implementation integrity | 2 | Service configuration is reused consistently; server validation does not enforce the form's contract. |
| **Total** | **12 / 20** | **Acceptable under the audit rubric; significant work needed. Provisional source-only assessment.** |

## Implementation integrity verdict

**Fail for release readiness until the high-priority issues are addressed.** The site does have a coherent TKG-specific structure and consistent tokens. The failure is functional: a valid enquiry can be lost and server input rules do not match the interface.

The detector reported a broken image at `src/app/admin/(dashboard)/branding/page.tsx:54`. This is a **false positive**: the match is inside a comment describing `<img>`, and the actual image below has `src={current}`, which resolves to an uploaded favicon or `/icon.svg`. It is excluded from the nine findings.

## Patterns and positive findings

The main backend pattern is relying on browser behavior or atomic file replacement where stronger server guarantees are needed. The main UI pattern is pointer-oriented interaction that omits keyboard/state support.

Keep the existing shared form configurations, native field labels, skip link, focus styles, conservative default contact data, responsive image sizing and explicit vehicle seller attribution. Reduced-motion handling skips the WebGL import and includes static alternatives; the CSS preserves selected colour/opacity feedback after its broad motion override, so that override is not reported as a blanket failure.

## Recommended order

1. Fix lost updates, server form validation and owner login limits before adding quote/customer uploads.
2. Use `$impeccable harden` for keyboard navigation, focus behavior and form states.
3. Use `$impeccable optimize` for idle rendering; fix provider timeouts in the delivery code.
4. Verify desktop/mobile behavior, zoom, keyboard flows and rendered contrast in a working browser, then rerun `$impeccable audit`.
5. Finish with `$impeccable polish` after functional and accessibility fixes.

These can be addressed individually or together. The current request was an audit, so findings have been documented without applying fixes.

**Verdict:** Address the three backend P1 findings and mobile keyboard activation before extending the quotation system.

**Not checked:** Production configuration and reachability, real provider deliveries, Stripe, dependency vulnerabilities, full CRM security, screenshots, measured Core Web Vitals, device testing and screen-reader behavior. No line/dependency reduction estimate is claimed because dead-code removal was not established by this audit.
