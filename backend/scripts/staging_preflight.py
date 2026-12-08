"""Fail closed for staging runtime configuration, without printing credentials."""
import os
import sys
from urllib.parse import urlsplit


def validate(env):
    problems = []
    if env.get("BEJESA_ENV") != "staging" or env.get("MARKETLIFT_ENV", "staging") != "staging":
        problems.append("staging environment required")
    secret = env.get("DJANGO_SECRET_KEY", "")
    if len(secret) < 50 or secret.startswith(("django-insecure-", "local-development")):
        problems.append("independent strong DJANGO_SECRET_KEY required")
    for key in ("DATABASE_URL", "REDIS_URL"):
        raw = env.get(key, "")
        try:
            parsed = urlsplit(raw)
            scheme_ok = parsed.scheme in ({"postgres", "postgresql"} if key == "DATABASE_URL" else {"redis", "rediss"})
            valid = scheme_ok and bool(parsed.hostname) and bool(parsed.password)
            if key == "DATABASE_URL":
                valid = valid and parsed.path.rstrip("/").rsplit("/", 1)[-1] == "bejesa_staging"
            if not valid:
                problems.append(f"{key} must refer to a separate authenticated staging service")
        except ValueError:
            problems.append(f"{key} is invalid")
    for key, prefix in (("PAYSTACK_SECRET_KEY", "sk_test_"), ("PAYSTACK_PUBLIC_KEY", "pk_test_"), ("STRIPE_SECRET_KEY", "sk_test_")):
        if env.get(key) and not env[key].startswith(prefix):
            problems.append(f"{key} must be a test-mode key")
    if env.get("DIDIT_ENVIRONMENT", "sandbox").lower() != "sandbox":
        problems.append("DIDIT_ENVIRONMENT must be sandbox")
    for key in ("BEJESA_GH_IDENTITY_LIVE_ENABLED", "MARKETLIFT_GH_IDENTITY_LIVE_ENABLED", "DJANGO_DEBUG"):
        if env.get(key, "").lower() in {"true", "1", "yes", "on"}:
            problems.append(f"{key} must remain disabled")
    expected = {
        "R2_PUBLIC_BUCKET": "bejesa-stage-public",
        "R2_PRIVATE_BUCKET": "bejesa-stage-private",
        "R2_EVIDENCE_BUCKET": "bejesa-stage-evidence",
        "R2_TEMP_BUCKET": "bejesa-stage-temp",
    }
    if any(env.get(key) for key in ("R2_ACCOUNT_ID", "R2_ENDPOINT_URL", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY")):
        for key, value in expected.items():
            if env.get(key) != value:
                problems.append(f"{key} must be the designated staging bucket")
        if env.get("R2_MEDIA_BUCKET", expected["R2_PRIVATE_BUCKET"]) != expected["R2_PRIVATE_BUCKET"]:
            problems.append("R2_MEDIA_BUCKET cannot override the staging private bucket")
    return problems


if __name__ == "__main__":
    errors = validate(os.environ)
    if errors:
        sys.exit("Staging preflight failed: " + "; ".join(errors))
    if len(sys.argv) < 2:
        sys.exit("Staging preflight requires a process command")
    print("Bejesa staging preflight passed", flush=True)
    os.execvp(sys.argv[1], sys.argv[1:])
