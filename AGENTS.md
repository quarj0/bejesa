# Repository instructions

This is Bejesa's independent marketplace monorepo. Preserve existing buyer/seller, admin, mobile, commerce, payment and multi-market behavior. Do not modify the original Marketlift repositories or reuse their infrastructure/credentials. Internal legacy identifiers are compatibility contracts, not a request to rename migrations or tables.

## Driver project

For driver-related work, start with [the delivery handoff](docs/delivery/README.md) and [ordered backlog](docs/delivery/IMPLEMENTATION.md). The existing commerce code is the source of truth for actual behavior. Proposed contracts in the handoff are design targets, not already implemented endpoints.

- Implement in small reviewed PRs; run relevant tests and existing root CI. Never disable checks to merge. Keep documentation and the backlog updated with actual commits, tests and blockers.
- Preserve existing Django/PostGIS/Redis/Celery architecture. Do not introduce a second account system, another database, or a parallel order/settlement state machine. Choose an extraction only after measuring a real need.
- All delivery changes must be market-scoped, deny unauthorized access, be safe under retries/concurrency, and leave buyer protection intact.
- Keep provider/live capability gates off until approved sandbox and compliance acceptance. Never invent credentials or use real customer data for tests.
- Read docs/delivery/DECISIONS.md before making product, payout, tracking, pricing or legal decisions. Bring unresolved business decisions back to the owner; do not block independent technical work.
