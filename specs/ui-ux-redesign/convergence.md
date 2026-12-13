# Converge and technical verification

## Scope and reproducibility

Source baseline is main 7cba5b5. The handoff package is on codex/ui-ux-handoff. The accepted workflow for the redesign uses only frontend, test and documentation changes. Compare with 7cba5b5 using git diff for apps/api/src, deploy, compose.yaml and apps/web/src/api.ts. That comparison returned no changes. Runtime OpenAPI has the same 81 method/path pairs as the handoff.

Start the demo with docker compose up -d --build --wait. Open http://127.0.0.1:8087/dang-nhap for members or http://127.0.0.1:8087/noi-bo/dang-nhap for staff. The seed identities and local DEMO_PASSWORD continue to apply. Demo and dedicated PostgreSQL test schemas were used separately.

## Visual evidence and revisions

The supplied HTML reference was opened in Chrome at 1440×900. Live V2 screenshots were taken at 1440×900, 1366×768, 1280×800, 1920×1080, 768×1024 and 390×844. Playwright additionally checks 360px where specified. The gallery, evidence.json and network.json are local in D:/UI_UX_Redesign_V2_Preview. The final diagnostic recorded 300 PNGs and zero body overflows across its sampled states. Each of the 37 route/role rows in the screen ledger has screenshot evidence. The four catalog customer/cashier variants were checked separately.

- Delivery at 1366×768 uses a full desktop staff shell, queue/history tables and a separate action drawer. The empty assigned view links to the actual waiting work. The waiting queue shows only authorized minimal data.
- POS at 1440×900 separates product selection and payment, shows real attempt and invoice history in tabs and opens the stored invoice in a drawer. The reference inspired spacing and grouping; the API supplies all amounts.
- Staff and campaign management show search, tables and drawers. A test in Edge exposed a race while the campaign drawer was closing and the list search regained focus. Its test now waits for the original save confirmation and drawer close before filtering.
- Helpdesk has inbox, conversation and history areas. The selected ticket stays visible and filtering uses only the already-authorized ticket list. The manager keeps read/transfer capability.
- Order details use a two-column desktop summary and timeline; checkout groups cart and payment form. Dashboard M09 shows actual Online and POS shares from the current response, with N/A when an observed denominator is absent.

The working design does not imply a full WCAG audit. Some rare states remain covered by test assertions rather than their own visual capture, including D11 timeout/late receipt combinations, the full permutation of account lock states and every historical support transition. Browser screenshots sample live states and are not separate assertions for all API or role/action combinations.

## Ledgers and gates

- 54 FR across 160 source relationships, 226 source control declarations reviewed, 81 API operations compared. The interaction ledger distinguishes static JSX matching, equivalent relocated controls and role-keyed navigation. The screen ledger records each verified snapshot and leaves owner acceptance open.
- Existing F01–F10 tests still use real PostgreSQL. The redesign adds exact E2E-19, E2E-20 and E2E-32 cases, extends direct ownership, persisted consent and refund assertions, and adds a POS account-menu/role-gate browser test.
- Browser interaction edits use role, row, tab or dialog selectors for the relocated controls. Existing business assertions remain. The ledger maps the 34 baseline scenarios to relevant assertions and distinguishes mixed source/runtime coverage.
- NFR-01 and the final UI review by the owner are pending. No main integration or F11 work.

## Local verification results

Application and test commit 2f74fd9. Repository lint and production build passed, including the final Docker web build. PostgreSQL Jest passed 67/67, Vitest 2/2, and Playwright passed 21/21 in Chrome and 21/21 in Edge. The 34 baseline rows cite individual assertions, including the static check that the threshold display did not introduce a notification feature. The GitHub workflow is checked separately by commit. Neither technical results nor screenshot review replaces the owner acceptance gate.
