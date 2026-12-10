# Proposed data and API contracts

These are design targets. Inspect actual Django schema before migration and use existing User, DeliveryRider, DeliveryAssignment, Order, Shipment, Market and private Upload models. Do not create duplicate users or shipment/order/payment rows.

## Data entities

- DriverApplication: user, market, status, submitted/review timestamps, reviewer, reason, version and consent version; enforce one current application per user/market and preserve historical review events.
- DriverProfile: references existing rider, approval status, market eligibility, verified contacts, availability and suspension reason. Decide one rider with per-market eligibility vs globally exclusive market; no cross-country assignment.
- DriverVehicle: profile, type, capacity, plate where applicable, status.
- DriverDocument: private upload reference, category, review state, expiry, reviewer; never public URL or plaintext Ghana Card number unless strictly required and approved.
- DriverZone/ZoneMembership: market, region/city, validated PostGIS geometry or explicit service area; active/versioned. Driver eligibility per zone.
- DeliveryJob: unique shipment reference; operational state/version, zone, pickup/dropoff snapshot restricted to authorized view, quote reference, custody timestamps.
- DeliveryOffer: job, eligible rider, expiry, compensation snapshot, state; unique accepted offer constraint.
- DeliveryEvent: append-only transition, actor, idempotency key, timestamps and redacted metadata.
- DeliveryIncident: job, reason, custody state, limited evidence uploads, resolution and audit.
- DeliveryQuote/RateVersion, DriverLedgerEntry, DriverPayoutRequest: see FINANCE. Do not reuse seller settlement balances.
- Driver location: ephemeral latest sample in Redis with expiry; authorized durable evidence only when justified. Redis loss never loses accepted assignments or ledger entries.

## New REST namespace (proposed /api/v1/driver/)

| Method/path | Access |
| --- | --- |
| GET /capabilities/ | Public, enabled markets/zones and supported vehicles |
| GET/PUT /application/ | Authenticated applicant, own draft/status |
| POST /application/submit/ | Applicant with complete verified prerequisites |
| POST /application/documents/ | Authorized private upload workflow |
| GET /me/ | Own driver status/eligibility |
| POST /availability/ | Approved driver, online/offline |
| GET /offers/ | Own valid offers, redacted |
| POST /offers/{id}/accept/ or /decline/ | Eligible recipient, idempotent |
| GET /deliveries/ and /deliveries/{id}/ | Assigned driver, minimal projection |
| POST /deliveries/{id}/arrive-pickup/ | Assigned driver |
| POST /deliveries/{id}/confirm-pickup/ | Assigned driver with seller code |
| POST /deliveries/{id}/start/ | Assigned driver after custody |
| POST /deliveries/{id}/confirm-dropoff/ | Assigned driver with buyer PIN |
| POST /deliveries/{id}/incidents/ | Assigned driver |
| POST /deliveries/{id}/confirm-return/ | Authorized return workflow |
| POST /location/ | Approved online driver with consent |
| GET /earnings/ and /ledger/ | Own balance and redacted entries |
| GET/POST /payouts/ | Own payout history/request, gated |

Admin paths under /api/v1/admin/delivery/ or existing admin GraphQL, whichever fits established admin auth and permissions. Include applications, review decisions, dispatch assignment/reassignment, zone/rate version management, incidents, audited override and finance operations. Buyer/seller quote and pickup-code APIs belong in existing authorized commerce surfaces. Exact URLs/schema to be confirmed by implementation; generated OpenAPI/schema tests or typed contract docs are required, not Swagger UI.

Use UUIDs, UTC ISO timestamps, ISO country/currency, integer minor units, cursor pagination for histories, structured stable errors, retry hints where appropriate. Mutation idempotency keys scoped to actor/operation/resource with request-body consistency; state_version/expected_version rejects stale actions. Return 401 unauthenticated, 403 role denial, 404 for unowned sensitive objects, 409 transition/idempotency conflicts, 429 throttling. No mass assignment of role/status/compensation. All auth, cache and realtime keys scope by user and market; purge on logout. Add compatibility tests for legacy GraphQL operations and versioned job projection.
