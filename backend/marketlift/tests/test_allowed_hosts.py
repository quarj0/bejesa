from django.core.exceptions import DisallowedHost
from django.test import RequestFactory, SimpleTestCase, override_settings

from marketlift.settings import allowed_hosts_for_environment


class AllowedHostsTests(SimpleTestCase):
    def test_development_accepts_loopback_hosts(self):
        with override_settings(ALLOWED_HOSTS=allowed_hosts_for_environment("development")):
            for host in ("localhost:8000", "127.0.0.1:8000", "[::1]:8000"):
                with self.subTest(host=host):
                    self.assertEqual(RequestFactory().get("/", HTTP_HOST=host).get_host(), host)

    def test_production_and_staging_reject_loopback_and_unknown_hosts(self):
        for environment in ("production", "prod", "staging"):
            with override_settings(ALLOWED_HOSTS=allowed_hosts_for_environment(environment)):
                for host in ("localhost:8000", "127.0.0.1:8000", "[::1]:8000", "untrusted.example"):
                    with self.subTest(environment=environment, host=host):
                        with self.assertRaises(DisallowedHost):
                            RequestFactory().get("/", HTTP_HOST=host).get_host()

    def test_staging_api_hostname_is_staging_only(self):
        self.assertIn("api-dev.bejesa.com", allowed_hosts_for_environment("staging"))
        self.assertNotIn("api-dev.bejesa.com", allowed_hosts_for_environment("production"))
