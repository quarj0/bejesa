# State machine, dispatch, and security

## Canonical delivery workflow (proposed)

Use a distinct delivery job operational state linked to the existing Shipment/Order, not a second independent financial/order truth. Document mapping and enforce transitions through one transactional service boundary.

| State | Trigger and invariant |
| --- | --- |
| awaiting_pickup | Paid approved local_delivery order; seller not yet ready |
| ready | Seller confirms package ready; valid pickup/dropoff and quote |
| offered | Eligible driver offered time-limited job; may have multiple sequential offers |
| assigned | One accepted offer or authorized manual assignment |
| en_route_to_pickup | Assigned driver starts pickup |
| at_pickup | Driver arrival; not proof of possession |
| picked_up | Seller-issued separate pickup code verified server-side; custody recorded |
| out_for_delivery | Only after pickup; existing commerce start transition, buyer notified |
| delivered | Buyer PIN verified by assigned rider, or authorized audited override; existing commerce completion and buyer-protection logic |
| exception | Failed attempt / damaged parcel / unavailable customer; incident record and custody retained |
| return_required / returning / returned | Authorized return to seller; seller return proof required; not successful delivery |
| cancelled | Allowed before custody; financial consequences reviewed |

An expired/declined offer returns job to ready if no accepted assignment. Dispatch retries stop on cancellation, refund/dispute blocking, or no eligible driver; admin queue remains visible. Do not force an old order into a new state; plan migration/backfill and preserve existing active assignments. Legacy start API must not bypass pickup confirmation for newly gated jobs. Define explicit behavior for old jobs and old clients.

## Concurrency

Lock order, shipment, assignment/job, and relevant driver/offer rows in a consistent documented order; re-read approval, eligibility, payment and current custody after locking. Use unique constraints for one active accepted assignment per shipment, offer acceptance idempotency and unique lifecycle event keys. Test simultaneous accepts, reassign-vs-start, suspend-vs-accept, cancel-vs-pickup, refund-vs-confirm, replay, crash after commit and duplicated worker tasks. Existing rider lookup before lock and service-vs-GraphQL validation differences should be reviewed; all callers must enforce the same business rules. Never release funds or mark delivery complete from GPS, client callbacks or push notifications.

## Dispatch

Start manual plus sequential offers with expiry, then automatic dispatch behind a market/zone gate. Candidate must be approved, active, available, in same market and approved zone, eligible vehicle/capacity, not overloaded, fresh location if distance used. PostGIS proximity and deterministic tie-breaker; stale GPS excludes auto-dispatch, not manual admin review. Store offer snapshot and expiration server-side. Use configurable offer TTL, workload limit and matching radius; do not hardcode final business policy. Decline/timeout triggers next eligible candidate; bounded retries and durable reconciliation. Fairness and reliable performance metrics; no unsafe speed incentives.

## Handoff and privacy

Generate distinct pickup/return codes; one-time, purpose-scoped, hashed with attempt caps and lockout; encrypt only if recipient must retrieve code. Existing buyer PIN encryption, attempt audits and lockout must remain. Codes never logged, pushed to driver, returned by generic order query or stored on device beyond transient input. Rotate encryption secrets safely (existing ciphertext depends on Django secret). Administrative override requires role, reason, recorded actor/time and investigation trail. Strongly consider dual approval for overrides affecting money; owner decides policy.

Enforce authentication, object ownership, market scoping and active approval in every endpoint and websocket subscription. Minimize driver views to operational information; never expose provider secrets, buyer PIN, full payment records, unrelated orders or raw KYC data. Active job-only contact/address; revoke after completion/expiry/reassignment. Use private signed URLs with short TTL, authorization checks, MIME/size/malware validation and document retention policy. Audit KYC access and redaction. Rate-limit application, offer, code, location and payout operations. Preserve existing account deletion/retention behavior and handle legal holds.

Location requires explicit consent, only online/active job, no background tracking before permission and implementation. Validate coordinates, accuracy, timestamp, sequence and stale samples. Buyer sees restricted active-delivery tracking; no driver home history or cross-market lookup. Keep short retention and coarse analytics; confirm retention/consent policy before live use. Offline app queues only safe idempotent operations; display pending until server confirms, never offline-confirm delivery or money.
