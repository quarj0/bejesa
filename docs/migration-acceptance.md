# Migration acceptance gates

Do not deploy this branch until all gates are passed.

- Backend: Ghana checkout, refund, payout and reconciliation fixes ported from dev. Review older feature branches against the existing Ghana integrations and Africa pricing service rather than overwriting newer files.
- Mobile: native parity code and tests ported from the November Android branch. Android package ID is com.bejesa.app. Generate launcher resources before building and replace inherited branding before release. Compare the older Ghana checkout branch for unique fixes.
- Branding: public metadata and key API/worker defaults updated. Remaining Marketlift branding, legal entity references, assets and domain references must be removed or explicitly reviewed. Run scripts/audit_migration.py.
- Namespace: internal Python/TypeScript/Dart identifiers may remain until a coordinated contract migration; deployment env names must be documented and consistent across all clients.
- Security: isolated hosted-runner CI, lockfile audits, dependency updates and path-only migration audit. No production secrets should be provided to CI. Complete a dedicated secret scan and review dependency findings before merging.
- Original Marketlift repositories are not deployment sources for Bejesa. Never connect Bejesa to their database, object storage, payment accounts or deployment targets.
