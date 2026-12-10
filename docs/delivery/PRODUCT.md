# Driver product and operations

## Onboarding

Public driver landing page with requirements, coverage, apply/sign-in, FAQ and support. Existing marketplace users apply with the same User account. New users register and verify account/email; verify phone ownership using approved mechanism (do not imply existing SMS provider). Do not allow self-activation or staff privilege escalation. Save draft and resume from both clients.

Application states: draft, submitted, under_review, changes_requested, approved, rejected, withdrawn. Driver access is separate: inactive/pending approval, active, suspended; availability offline/online/busy separate again. Approval is an explicit authorized transition with audit record and verified eligibility. Preserve existing admin-enabled riders with an explicit legacy-review policy; do not silently elevate new users or disable active deliveries mid-trip.

Fields: personal name, verified contacts, operating country/region/zone, vehicle type and capacity, private identity/vehicle document references, expiry dates where relevant, terms/privacy version and accepted_at. Proposed vehicle categories motorcycle/tricycle/car/van/bicycle; require only applicable verified documents. Emergency contact is optional pending owner decision and privacy review. Payout destination onboarding is separate from application approval. Ghana Card verification uses existing approved provider workflow; no fake NIA-authoritative approval, no unnecessary copies of identity documents, no real identity capture in CI.

## Screens and flows

Driver web: public recruitment, sign-up/sign-in, application wizard, status/revisions, approved dashboard, offers, current delivery, history, earnings/wallet, payout methods, notifications, documents, support and settings. Installable PWA; no sensitive responses in service-worker caches. Native Flutter: equivalent workflow with permission-aware navigation, foreground GPS, offline read-only recovery, push notifications, secure session storage and app lifecycle handling. Bottom navigation Home / Deliveries / Earnings / Account. Mobile-first, keyboard accessible, light/dark contrast and low-bandwidth usability. Never claim background GPS if not implemented/authorized.

Offer preview: zone/approximate pickup/dropoff, distance estimate, package category/size, expected compensation, expiry. Exact addresses/contact only after accepted assignment when necessary. Pickup and dropoff show directions, contact safely, parcel summary, report problem, confirmation code input. Do not show buyer PIN or pickup PIN to driver. Do not expose seller financial details to driver.

Admin: separate Delivery Operations navigation; applications/review, drivers/documents/expiry, zones, dispatch queue, incidents/returns, active tracking where authorized, pricing, driver ledger/withdrawals, analytics. Introduce least-privilege reviewer/dispatcher/finance roles; do not simply grant ADMIN to operational staff. Existing admin manual assignment remains until replacement parity. Suspensions revoke new offers; in-progress package must enter a safe supervised handoff/recovery workflow.

Buyer and seller: quote at checkout, seller pickup readiness and pickup confirmation code, status/ETA, buyer PIN only after handoff, incident/support flow. Existing buyer/seller routes remain compatible. No public tracking of private rider movements. No unrelated parcel requests or cash-on-delivery in v1.
