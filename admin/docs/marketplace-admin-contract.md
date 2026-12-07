# Marketlift admin ↔ marketplace contract

This admin frontend uses the backend GraphQL API as the source of truth for users, sellers, categories, listings, moderation, payments, promotions, and commerce. No client-side demo records or fake marketplace transactions may be substituted for API results.

## Account model

- Marketlift has one user account type.
- Buying and selling use the same account.
- Selling is an optional capability/profile attached to a user account.
- Suspending a selling profile does not automatically delete or suspend the underlying user account.

## Listing lifecycle

Supported listing states:

- `draft`
- `published`
- `paused`
- `sold`
- `expired`
- `under_review`
- `rejected`
- `removed`

Ordinary listings publish after automated validation. `under_review` is exceptional and should be driven by risk signals, reports or category policy rather than a universal admin approval queue.

## Verification

- Buyers do not need CPF verification.
- Seller identity verification is optional by default.
- Verification may be required for higher-risk categories or activity.
- CPF is private and must never be displayed publicly.
- A verified badge is a trust signal, not a transaction guarantee.

## Product payments

Two independent payment products exist:

- **Seller plans and listing promotions:** Paystack is the supported provider for configured markets. Brazil (BRL) service billing is disabled until a supported BRL provider is integrated. A plan or promotion activates only after the backend verifies the provider payment.
- **Buyer-to-seller online checkout:** the separately gated Stripe Connect commerce integration, with connected seller onboarding, payment verification and category-level policies. It must not be inferred from seller-billing readiness.

Payment provider secrets are server-only. The admin reads current provider, enabled methods, per-market prices and readiness through the backend, not hard-coded defaults.

## Selling plans and promotions

Admin /subscriptions, /promotions and /markets read the current plan and promotion catalog, market prices, and paid orders from GraphQL. All prices, active listing quotas, promotion durations and credits are managed by the backend. Historical or example BRL price tables must not be treated as production data.

## Top-level category IDs

The stable IDs are API contracts and should not change when display labels are renamed:

- `phones` — Mobile Phones
- `electronics` — Electronics
- `computers` — Computers
- `vehicles` — Vehicles
- `properties` — Properties
- `land` — Land
- `home` — Home & Garden
- `fashion` — Fashion
- `services` — Services
- `jobs` — Jobs
- `agriculture` — Agriculture
- `business` — Business
- `other` — Other

## Availability reports

A buyer can report that a seller said an item is sold or unavailable while its listing remains live. A single report is a moderation signal and must not automatically remove another user's listing. Production policy may use seller confirmation, multiple independent reports, risk signals and moderator decisions before changing listing status.

## Admin listings collection

The admin Listings screen reads actual marketplace records from backend GraphQL through `src/components/admin/admin-data-provider.tsx`, including status, seller, moderation and category information. All administrative actions must update the backend and then refresh the relevant collections.

Never substitute hard-coded listing arrays, fake result counts, invented payment transactions or illustrative API responses in production when a request fails. Show a meaningful error or an empty state based on the actual response.

Test-only Playwright route fixtures and unit-test stubs remain isolated from production data.
