# Desktop-first V2

## Scope
Redesign the F01–F10 frontend on a branch from 7cba5b5. Preserve routes, business controls, API contracts, permissions, source records and transaction semantics. F11 and owner acceptance are outside this change.

## Scenarios
- A guest may sign in through either existing portal, register, or browse the public catalog.
- Each authenticated role finds its real tasks in a desktop workspace. Direct links are checked against the authenticated account.
- Users can complete existing online, counter, inventory, delivery, support, review and reporting flows with original constraints and real data.

## Acceptance
Use the approved V2 reference and traceability CSVs. Review real screens at 1440×900, 1366×768, 1280×800, 1920×1080, and fallback widths. Compare F01–F10 regression and keep main at the accepted source revision until owner review.

## Clarifications
Desktop-first includes delivery. Mobile and tablet are fallback. Preserve existing workflow behavior and use approved design as the visual source. F10 values come from existing aggregate API. Owner retains direct UI approval.
