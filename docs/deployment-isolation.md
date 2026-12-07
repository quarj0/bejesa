# Deployment isolation and launch gates

Bejesa is a separate marketplace. No original deployment credentials or service IDs may be reused. Imported component-level workflows are not active GitHub Actions workflows; do not move them into the root workflow directory.

| Component | Production | Staging |
| --- | --- | --- |
| Marketplace | bejesa.com | dev.bejesa.com |
| API | api.bejesa.com | api-dev.bejesa.com |
| Admin | dash.bejesa.com | dash-dev.bejesa.com |

These are proposed targets, not a claim that DNS or hosting exists. Create separate Coolify resources, PostGIS databases/roles, Redis services, R2 buckets and scoped credentials for each environment. Configure independent Google OAuth clients/redirects, Didit workflows, Paystack accounts/webhooks, email domain and VAPID keys. Keep provider secrets in the deployment secret store, not Git. Start with payment and identity gates disabled; activate only after sandbox acceptance. Preserve country-specific prices and market enablement in the database.

The root verification workflow does not deploy. Use disposable CI services for tests. Review every inherited deployment script and container build context before creating deployment automation. Do not use imported CI runners, infrastructure paths or external service IDs.

Category photographs are disabled by default until assets that Bejesa is entitled to use are uploaded to its own storage. Final logo, icons and social preview assets must be replaced. The legal pages are draft only: confirm the operator, contact details, governing law, actual privacy practices and applicable legal requirements before public release. Verify that all domains and credentials are independently controlled, the migration audit is clean, and CI is green before merging or deploying.
