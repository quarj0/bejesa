# Decision register — ask the owner here in ChatGPT

Design choices already proposed in the planning conversation: separate driver website/PWA + Flutter client, shared existing backend/accounts, Ghana first and multi-country architecture, existing buyer PIN and new pickup proof, manual dispatch plus automated offers, separate driver ledger, admin delivery operations, no cash-on-delivery or external parcel service initially. These are planning defaults, not approval to enable live operation.

| ID | Clarification | Safe interim approach |
| --- | --- | --- |
| Q01 | Confirm Kumasi pilot, zones and initial recruitment capacity | Keep all zones disabled until approved |
| Q02 | Independent contractors, employees, third-party fleets or mixed? Who insures goods/vehicles? | No live contracts or recruitment claims |
| Q03 | Approved vehicle types, capacity/weight, exclusions and document requirements | Configurable categories; no invented mandatory document rule |
| Q04 | Ghana Card verification, authoritative checks, legal basis and document retention | Existing compliance gate off; synthetic sandbox data only |
| Q05 | Phone OTP vendor, support channels and emergency contact policy | Existing verified email; no unapproved SMS provider or extra personal data |
| Q06 | Pricing base/per-km/minimum/surge/commission, routing vendor and who pays | Versioned configurable quote engine, disabled; illustrative examples only |
| Q07 | Driver compensation timing, payout min/fees/approval, failure/return and cancellation compensation | Separate ledger in test mode, no live payout |
| Q08 | Dispatch radius, offer expiry, max active jobs, reassign/custody escalation | Configurable values, manual pilot dispatch |
| Q09 | GPS frequency, retention, buyer visibility, background permission and contact masking | Foreground active-job only, minimum retained data |
| Q10 | Final driver brand/app naming, domain/DNS and Play signing | Proposed Bejesa Driver, drivers.bejesa.com, com.bejesa.driver |
| Q11 | Approver/dispatcher/finance roles and emergency override policy | Least privilege, reason/audit, financial overrides supervised |
| Q12 | Paystack authorization and driver recipient product/account, tax and provider fees | Sandbox only; no new money movement |
| Q13 | Driver terms, privacy, safety, support and incident SLAs | Draft only, operator/legal sign-off before publication |
| Q14 | Existing manually enabled riders: migration/grandfathering and verification deadline | Preserve active custody, explicit review before new offers |

Owner can answer these in the planning chat; copy decisions into this file with date and rationale. Do not silently promote recommendations into approved policies. Proceed on technical work that does not depend on unresolved questions. Escalate only decisions that materially block the next safe step.
