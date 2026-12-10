# Architecture and current source inventory

## Verified baseline

- backend/payments/delivery_models.py: DeliveryRider (one-to-one User, active flag, activated_by); DeliveryAssignment (one-to-one Shipment, assigned rider, audit fields, encrypted PIN and lockout); DeliveryConfirmationAttempt.
- backend/commerce/delivery_services.py: rider access, admin assignment, start, delivery PIN confirmation and admin override; paid-order checks, transactions, notifications and seller protection.
- backend/commerce/delivery_security.py and delivery_guards.py: PIN protection and restrictions on local buyer confirmation.
- backend/commerce/graphql/delivery_mutations.py, queries.py, types.py, mappers.py: existing myDeliveryRider/myDeliveryOrders/adminDeliveryRiders, setDeliveryRider, assignCommerceDeliveryRider, startCommerceDelivery, confirmCommerceRiderDeliveryPin, override. Confirm exact schema against current checkout.
- backend/payments/commerce_models.py: Order, Shipment, CommercePayment, Settlement; local_delivery, shipping, pickup; existing status and address snapshot.
- backend/payments/tests_delivery_security.py: existing regression coverage. backend/commerce/ghana_checkout.py and services.py: Ghana checkout and address normalization.
- frontend/src/app/delivery/page.tsx: basic assigned-rider queue, start and PIN UI. No public driver application funnel.
- admin/src/components/commerce/commerce-client.tsx: existing admin rider enable/disable and assignment UI. No dedicated dispatch workspace.
- mobile/: marketplace Flutter app. No standalone driver client.
- Existing shared authentication, private uploads, market catalog, Paystack, Didit, notification infrastructure and Celery/Channels remain the integration points. Do not assume sandbox or live credentials are configured.

## Target topology

Use the existing Django backend, PostGIS, Redis, Celery and Channels. Create backend/delivery/ for the new domain, extending/reference-linking existing payments.DeliveryRider and DeliveryAssignment rather than moving historical models or migrations. Keep payment/order lifecycle in commerce services; delivery services orchestrate them transactionally. Add dedicated minimal driver projections, not broad OrderType exposure. Expose versioned REST for new driver mobile/web workflows, preserving existing GraphQL contracts until migrated and tested.

driver-web/: Next.js TypeScript Tailwind PWA; separate brand surface, reuse accessible design tokens and safe auth patterns. driver-mobile/: Flutter, Android first, iOS build when supported. Share backend contracts, not cross-app session storage. Existing mobile remains buyer/seller app. Admin gets Delivery Operations under existing admin shell.

Proposed targets: drivers.bejesa.com and drivers-dev.bejesa.com; API api.bejesa.com / api-dev.bejesa.com. Android package com.bejesa.driver (verify availability and final signing); separate app icon, release pipeline and FCM registration. Browser origins/cookies/CSRF must explicitly support these sites without wildcards or exposing admin sessions. Native auth uses existing supported flows with separate OAuth client/signing registration.

PostGIS for proximity and zone boundaries; Redis for short-lived availability/location, queues/cache only; PostgreSQL authoritative offers, assignments, state events and money. Use outbox/transaction.on_commit with durable recovery for notification/dispatch work. Realtime is enhancement, polling fallback required. No Go service initially; consider extraction only if measured tracking/dispatch load warrants it.

Environments remain isolated. No production deployment, live providers, or driver recruitment until release gates pass.
