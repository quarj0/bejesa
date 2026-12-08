# Deployment isolation and launch gates

Bejesa is a separate marketplace. No original deployment credentials or service IDs may be reused. Imported component-level workflows are not active GitHub Actions workflows; do not move them into the root workflow directory.

| Component | Production | Staging |
| --- | --- | --- |
| Marketplace | bejesa.com | dev.bejesa.com |
| API | api.bejesa.com | api-dev.bejesa.com |
| Admin | dash.bejesa.com | dash-dev.bejesa.com |

These are proposed targets, not a claim that DNS or hosting exists. Create separate Coolify resources, PostGIS databases/roles, Redis services, R2 buckets and scoped credentials for each environment. Configure independent Google OAuth clients/redirects, Didit workflows, Paystack accounts/webhooks, email domain and VAPID keys. Keep provider secrets in the deployment secret store, not Git. Start with payment and identity gates disabled; activate only after sandbox acceptance. Preserve country-specific prices and market enablement in the database.

The root verification workflow does not deploy. Use disposable CI services for tests. Review every inherited deployment script and container build context before creating deployment automation. Do not use imported CI runners, infrastructure paths or external service IDs.

Category photographs are disabled by default until assets that Bejesa is entitled to use are uploaded to its own storage. Bejesa logo, icons and social preview assets have been added; verify every published asset and obtain final brand approval. The legal pages are draft only: confirm the operator, contact details, governing law, actual privacy practices and applicable legal requirements before public release. Verify that all domains and credentials are independently controlled, the migration audit is clean, and CI is green before merging or deploying.


## Staging deployment template

`deploy/compose.staging.yml` defines the API, Celery worker, single beat
scheduler and admin image. Use a **separate** authenticated PostGIS database
named `bejesa_staging` and Redis instance, neither exposed publicly. Copy
`deploy/.env.staging.example` to `deploy/.env.staging` and supply the values in
a secure local editor or secret store. The staging preflight rejects production
payment keys, live Didit mode, weak secrets and incorrectly named buckets.

```bash
docker compose -f deploy/compose.staging.yml config --quiet
docker compose -f deploy/compose.staging.yml build api admin
docker compose -f deploy/compose.staging.yml up -d
docker compose -f deploy/compose.staging.yml ps
```

Run these only on the intended staging server. The API and admin bind host
loopback ports 18000 and 13000. Terminate TLS at a trusted reverse proxy for
api-dev.bejesa.com and dash-dev.bejesa.com; preserve the original Host,
overwrite X-Forwarded-Proto with https, support WebSocket upgrades, and
restrict direct access. For Coolify-managed routing, remove host port
publication and route the services' internal ports. No DNS or infrastructure
is created by this repository.

The marketplace Worker uses its own staging cache/metadata bindings:
`cd frontend && pnpm install --frozen-lockfile && pnpm deploy:dev:vinext`.
Run this only from an authorized Cloudflare account after provisioning staging
DNS and R2 bindings. No live deployment runs in GitHub CI.

Once staging is reachable, run `cd frontend && pnpm check:dev`, verify the
admin readiness report, and follow the Ghana Paystack/Didit checklists with
test accounts. Seed starter prices only after approval. Keep live Ghana
identity approval disabled until legal/provider requirements are satisfied.
