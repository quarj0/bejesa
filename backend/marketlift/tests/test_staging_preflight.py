from unittest import TestCase

from scripts.staging_preflight import validate


class StagingPreflightTests(TestCase):
    def setUp(self):
        self.env = {
            "BEJESA_ENV": "staging",
            "DJANGO_SECRET_KEY": "fixture-" * 10,
            "DATABASE_URL": "postgresql://stage:fixture@stage-db/bejesa_staging",
            "REDIS_URL": "redis://:fixture@stage-redis/0",
            "DIDIT_ENVIRONMENT": "sandbox",
        }

    def test_isolated_config_passes(self):
        self.assertEqual(validate(self.env), [])

    def test_local_defaults_and_production_db_are_rejected(self):
        self.assertTrue(validate({}))
        self.env["DATABASE_URL"] = "postgresql://stage:fixture@stage-db/bejesa"
        self.assertTrue(any("DATABASE_URL" in error for error in validate(self.env)))

    def test_live_keys_and_identity_gate_are_rejected(self):
        self.env.update(PAYSTACK_SECRET_KEY="sk_live_fixture", DIDIT_ENVIRONMENT="live", BEJESA_GH_IDENTITY_LIVE_ENABLED="yes")
        errors = validate(self.env)
        for key in ("PAYSTACK_SECRET_KEY", "DIDIT_ENVIRONMENT", "BEJESA_GH_IDENTITY_LIVE_ENABLED"):
            self.assertTrue(any(key in error for error in errors))
        self.assertNotIn("sk_live_fixture", " ".join(errors))

    def test_storage_cannot_use_production_buckets(self):
        self.env.update(R2_ACCOUNT_ID="fixture", R2_PUBLIC_BUCKET="bejesa-public")
        self.assertTrue(any("R2_PUBLIC_BUCKET" in error for error in validate(self.env)))
