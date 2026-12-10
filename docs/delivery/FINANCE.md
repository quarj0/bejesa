# Delivery pricing and money movement

No production rates are approved by this document. Keep pricing/withdrawals disabled until business approval, provider acceptance and end-to-end reconciliation.

## Quotes

Compute server-side, using market, zone, approved vehicle/package class, route distance, versioned base and per-distance rates, minimum and applicable surcharges. Prefer contracted routing provider road distance; never silently represent straight-line distance as driving distance. Define fallback/requote policy with owner. Store quote ID, amount in integer minor units, GHS (pesewas), currency, rate version, distance source, expiry, origin/destination references, driver compensation and platform share. Bind quote to buyer/order inputs; validate expiration and address at checkout. Existing checkout must remain authoritative; review actual payment amount, fees and seller settlement fields before introducing delivery split. Never add unapproved fees or recalculate paid order totals.

Illustrative only: GHS 20 delivery charge = GHS 17 driver compensation + GHS 3 gross platform delivery share, before provider fees, tax, refunds and incentives. This is not a recommended final price.

## Ledger

Separate immutable driver delivery ledger from seller settlements. Prefer balanced journal entries or auditable double-entry accounting; integer minor units, currency isolation, unique source event and idempotency keys, reversal entries instead of mutating history. Derive pending/available/reserved/paid balances from postings and reconcile. Record delivery fee allocation on verified payment; recognize driver compensation at verified completion and release under approved driver-specific policy. Existing seller buyer-protection release remains unchanged; never release seller proceeds early because driver was paid.

Payout request locks balance, reserves amount atomically, validates verified masked recipient, limits, currency, minimum and approval policy. Submit transfer only once using durable provider reference. Webhook signature verification plus provider status/reference/amount checks; pending/OTP/unknown remain pending, not paid. Terminal success posts payout; failure reverses reservation exactly once. Reconcile missing/duplicate/out-of-order callbacks, timeouts, provider ambiguity and transfer reversal. Keep separate ledger and provider identifiers from marketplace seller payout. Reuse Paystack adapter patterns only after verifying product/account authorization, test transfer support and recipient eligibility; do not assume holding buyer funds or paying third parties is permitted. No live keys, no real withdrawals during CI.

Refunds, cancellations, failed pickup, return compensation, chargebacks, incentives, platform fee treatment and negative-balance recovery require explicit policy; use controlled manual review until agreed. Do not debit drivers automatically for customer disputes. All payouts/overrides audited; segregate duties between dispatch and finance. Tax, employment/contractor classification, insurance and payout schedules need owner/legal/accounting approval.
