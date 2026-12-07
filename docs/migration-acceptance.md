# Migration acceptance gates

Do not deploy this branch until all gates are passed.

- Backend: Ghana checkout, refund, payout and reconciliation fixes ported from dev. Review older feature branches against the existing Ghana integrations and Africa pricing service rather than overwriting newer files.
- Mobile: native parity code and tests ported from the November Android branch. Android package ID is com.bejesa.app. Generate launcher resources before building and replace inherited branding before release. Compare the older Ghana checkout branch for unique fixes.
- Branding: public metadata and key API/worker defaults updated. Remaining Marketlift branding, legal entity references, assets and domain references must be removed or explicitly reviewed. Run scripts/audit_migration.py.
- Namespace: internal Python/TypeScript/Dart identifiers may remain until a coordinated contract migration; deployment env names must be documented and consistent across all clients.
- Security: isolated hosted-runner CI, lockfile audits, dependency updates and path-only migration audit. No production secrets should be provided to CI. Complete a dedicated secret scan and review dependency findings before merging.
- Original Marketlift repositories are not deployment sources for Bejesa. Never connect Bejesa to their database, object storage, payment accounts or deployment targets.


## Ghana local acceptance

After applying migrations and starting the local backend, run from the repository root:

```bash
python3 scripts/check_ghana_local.py
python3 scripts/check_ghana_local.py --reverse
```

The first command does not contact a payment, identity or geocoding provider.
The optional second command checks the configured geocoder using sample public
Kumasi coordinates. It does not obtain the user's actual location.

The starter catalog provides all 16 regions and a limited list of towns, plus
inventory-backed suggestions. It is not a comprehensive official locality
dataset and does not create coordinates or signed verification tokens. Check
that a browser can browse by region/town even when geolocation is denied.
Verified listing locations must still be resolved by a configured provider when
required. Production geocoding requires an appropriate provider or self-hosted
endpoint; public Nominatim is not suitable for production autocomplete.

Separate live/sandbox acceptance remains necessary for Paystack, Didit, Google
OAuth, email, real mobile devices and deployment isolation.
