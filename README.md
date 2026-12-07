# Bejesa

Multi-country marketplace, with Ghana as the intended first active market.

- `backend/`: Django, GraphQL, REST and Celery.
- `frontend/`: consumer web application.
- `admin/`: administration console.
- `mobile/`: Flutter application.
- `deploy/`: reserved for independent Bejesa deployment configuration.
- `docs/source-provenance.tsv`: exact imported source commits.

**Migration baseline only — not deployable as Bejesa yet.** Imported code can still contain Marketlift branding, legacy domains, Brazil defaults and deployment identifiers. Do not deploy, reuse production credentials or activate imported CI workflows until these are reviewed. Only tracked files are imported; existing databases, working-tree environment files and Git history are not intentionally transferred. Tracked files must still be audited for secrets and customer data before pushing.

## Migration priorities

1. Compare backend `master` with `dev`, Ghana Paystack/Didit and African pricing branches; selectively port missing changes and regressions.
2. Compare frontend `master` with `feat/android-marketplace-parity-20261116` and `release/mobile-ghana-checkout-20261110`; integrate missing mobile changes after review.
3. Replace branding, environment variable namespaces, package/application IDs, callback URLs, storage, worker names and hardcoded domains. Retain multi-country behavior.
4. Set Ghana as the initial default/enabled market; use independent database, Redis, R2, email, payment, identity, OAuth and signing configuration.
5. Review imported CI files under component directories before authoring root workflows; ensure all deployments target only Bejesa.
6. Run backend, web, admin and Flutter tests, then staging payment/identity/device acceptance before production.
