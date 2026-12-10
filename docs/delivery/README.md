# Bejesa Driver — implementation handoff

Status: planning foundation; no new driver product runtime has been implemented by this handoff. Baseline: main at 8cecba4b317a8baa227d75390c76b55c99eb3294. Feature branch: feat/bejesa-driver. Ghana first, multi-market architecture. Proposed pilot: Kumasi; confirm with owner before activation.

## Objective

Create an independent driver-facing website/PWA and Flutter application that allow a person to apply, complete onboarding, receive deliveries, navigate to pickup/dropoff, record verified handoffs, report incidents and receive compensation. Integrate into the existing marketplace rather than building standalone parcel delivery in v1.

## Read in order

1. [Architecture and source inventory](ARCHITECTURE.md)
2. [Onboarding and operations](PRODUCT.md)
3. [State machine and security](WORKFLOW.md)
4. [API and data contracts](CONTRACTS.md)
5. [Pricing and financial correctness](FINANCE.md)
6. [Acceptance and deployment](ACCEPTANCE.md)
7. [Decisions needing owner input](DECISIONS.md)
8. [Implementation backlog](IMPLEMENTATION.md)

## Starting instructions for Codex or the dot

Inspect current main and this branch; rebase/merge main safely if it has advanced. Review the existing delivery models/services/tests listed in ARCHITECTURE. Begin D01 then D02; mark each completed item with commit, tests and evidence. Do not implement every phase in one unreviewable change. Work on independent technical items while awaiting product clarification. Keep main deployable. Report blockers and ask the owner about decisions in DECISIONS, not already settled implementation details.

Done means deployed/tested behavior with evidence, not placeholder screens or an unchecked migration. A green mocked test is not live provider/device certification.
