# Ordered backlog and handoff status

Status at handoff: documentation and branch setup only. All runtime items below are open. Baseline main 8cecba4b317a8baa227d75390c76b55c99eb3294.

| ID | Work item | Depends on | Acceptance |
| --- | --- | --- | --- |
| D01 | Inspect baseline, model/API/permission inventory, feature gates and migration strategy | — | ADR with actual code references, legacy compatibility tests, no activation |
| D02 | Driver domain and onboarding | D01 | Application/profile/vehicle/doc models, migrations, owner-scoped REST, private uploads, audit, approval tests |
| D03 | Admin application review and restricted roles | D02 | Approval/revision/rejection/suspension queue, least privilege, no self-activation |
| D04 | driver-web foundation | D02 | Next.js project/lockfile, public landing, shared account auth, draft/resume/status, accessible PWA, CI |
| D05 | Delivery operational states and pickup/return proof | D02 | Transactional job mapping to existing Order/Shipment, security and concurrency tests |
| D06 | Zones, availability, offer dispatch and manual fallback | D05 | Market isolation, PostGIS query, atomic accept, expiry, reassign/custody tests |
| D07 | Driver-web operational screens | D04,D05,D06 | Offers, job progress, pickup/dropoff, history, incidents, refresh/recovery |
| D08 | driver-mobile foundation and operational parity | D02,D05,D06 | Flutter app com.bejesa.driver, secure auth, registration, assignment, PIN, device debug build |
| D09 | Notifications and active delivery tracking | D06,D08 | FCM sandbox, authorized WebSocket/polling, permission/stale/offline tests |
| D10 | Pricing engine and checkout quote integration | D05,D06,Q06 | Versioned server quote, amount/expiry/address binding, buyer/seller regression |
| D11 | Driver ledger and payout adapter | D05,D10,Q07,Q12 | Balanced idempotent financial entries, sandbox reconciliation, no live funds |
| D12 | Delivery admin operations and analytics | D03,D06,D09,D10,D11 | Dispatch/zone/rate/incident/finance views and permission tests |
| D13 | Integrate earnings and withdrawals in both clients | D07,D08,D11 | Accurate own-balance views, verified payout flow, errors/limits |
| D14 | Release infrastructure and hardening | D04,D08,D09,D12 | Staging builds, isolated config, CI, monitoring, security/a11y, rollback |
| D15 | End-to-end acceptance and pilot | D10–D14, owner decisions | Sandbox evidence, actual device tests, legal/provider approval, explicit pilot go/no-go |

## Execution protocol

1. Work on feat/bejesa-driver or small feature branches based on it. Avoid force push and coordinate multiple agents on disjoint files; inspect branch head before changing it.
2. Begin D01/D02; create small implementation PRs with scoped tests. Do not merge implementation to main until checks and review requirements pass. Docs-only handoff is not deployment authorization.
3. Keep this table current by adding completed item IDs, commit/PR, commands and results under Evidence. Distinguish implemented, CI verified, sandbox verified, live verified and blocked.
4. For owner decisions use DECISIONS.md; bring blockers to the owner in ChatGPT, not speculative production defaults. Do not spend time waiting on business answers when independent code/tests can proceed.
5. Before each merge, check latest head, full existing regression, migration consistency and dependency audits. Never weaken current buyer/seller payment or delivery security.

## Evidence

- Planning baseline inspected: existing rider/assignment/PIN, GraphQL services, marketplace delivery page and admin controls.
- Handoff: documents and project structure placeholders only. No driver web/mobile packages, runtime models, provider sessions, credentials, deployed domains or money flows created.
