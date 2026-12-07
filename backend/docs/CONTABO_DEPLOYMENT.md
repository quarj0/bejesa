# Bejesa deployment — not yet enabled

The imported Marketlift deployment procedure is intentionally not active for Bejesa. The source repository retains its original instructions. Do not use its service IDs, SSH configuration, deployment tokens, runner labels, database or storage resources.

Use the independent verification workflow at `.github/workflows/bejesa-ci.yml`. Production and staging deployment configuration must be created and reviewed separately before activation. See the root `docs/deployment-isolation.md` for the migration requirements.
