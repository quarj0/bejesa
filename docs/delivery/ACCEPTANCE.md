# Acceptance and deployment gates

## Automated quality

Existing root .github/workflows/bejesa-ci.yml remains required. Extend branch triggers/PR path coverage for driver modules and add driver-web frozen dependency install, lint/typecheck/build, dependency audit and Playwright; driver-mobile pub lock, analyze, tests, debug APK. Build actual deployment images and validate environment config; no auto-deploy in initial feature work. Use disposable PostGIS/Redis, fake provider adapters, deterministic clocks and synthetic identity documents. No production secrets or identity data. Add targeted tests to full regressions, not replace them. Run migration consistency and rollback/upgrade rehearsal with legacy rider/active assignment fixtures.

Required scenarios: signup/resume/application approval/reject/revision; unauthorized self-approval; document ACL/expiry; same-account login; market/zone isolation; offer race and expiry; no assignment for unpaid/cancelled/disputed job; pickup before dropoff, wrong PIN lockouts, repeated success, manual override audit; safe suspension/reassignment/returns; limited customer/driver projections and websocket access; location permission denied/stale/offline; push delivery retries; quote expiry and changed address; immutable ledger balancing, duplicate payout/refund/webhooks and reconciliation; no provider secret exposure; old buyer/seller checkout and existing PIN/protection regressions. Include access control negative tests for every resource and API action. Test 320px/mobile and 1366x768 desktop, accessibility, network loss and resumed session.

## Deployment

Separate driver website staging/prod targets and build-time API origins. Extend backend origin/CSRF/host/redirect allowlists narrowly; do not reuse admin auth privileges. Separate Android signing, app ID, FCM config, deep links, privacy/data-safety disclosures; secret store only. Stage private uploads, PostGIS, Redis and provider sandbox with Bejesa-specific credentials. Use existing isolated staging Compose and deploy docs as base; inspect current infrastructure rather than assuming it exists. Monitor queue lag, offer acceptance latency, stale GPS, delivery success/returns, duplicate claims, payout reconciliation and error rates. Backups/restoration and rollback documented; migrations additive/compatible. Gate by market/zone, disabled by default, reversible without stranding parcels or losing records.

## Pilot acceptance

Owner approves coverage/rates/contracts and verification requirements; operator confirms actual payment/identity provider permissions. Test real sandbox onboarding, payout and failure/reconciliation, Google sign-in and email/phone verification. Real Android device on mobile data with denied/revoked GPS, background/foreground, notification and offline behavior. End-to-end pilot: buyer pays test order, seller ready, driver receives/accepts, seller pickup proof, buyer handoff PIN, settlement protection, earnings and authorized sandbox payout; failed delivery/return with audit. No public recruitment or live funds until signed-off legal/provider and operational safety gates. Pilot size, timing and service coverage chosen by owner.

Record evidence (commit, test command/result, environment, date, approver) in IMPLEMENTATION. Do not mark live acceptance passed based on mocks or a green build.
