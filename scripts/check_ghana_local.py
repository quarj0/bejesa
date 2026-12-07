#!/usr/bin/env python3
"""Read-only Ghana local acceptance check. Run with the backend started.

The optional reverse lookup sends public sample city coordinates, not the
user's actual location, to the configured geocoder.
"""
import argparse
import json
from urllib.parse import urlencode, urlsplit
from urllib.request import urlopen


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--api", default="http://localhost:8000")
    parser.add_argument("--reverse", action="store_true")
    args = parser.parse_args()
    url = urlsplit(args.api)
    if url.scheme != "http" or url.hostname not in {"localhost", "127.0.0.1", "::1"} or url.username or url.password or url.path not in {"", "/"} or url.query or url.fragment:
        parser.error("--api must be a local HTTP origin")
    base = args.api.rstrip("/")

    def get(path, **params):
        with urlopen(base + path + ("?" + urlencode(params) if params else ""), timeout=25) as response:
            return json.load(response)

    def check(condition, message):
        if not condition:
            raise SystemExit("FAIL: " + message)
        print("PASS: " + message)

    try:
        health = get("/api/v1/health/")
        check(health.get("status") == "ok", "Backend health")
        readiness = get("/api/v1/ready/")
        check(readiness.get("status") == "ok", "Backend readiness")
        market = get("/api/v1/market/")
        active = market["active"]
        check(active["countryCode"] == "GH" and active["currency"] == "GHS", "Ghana is the default market with GHS currency")
        check(market["commerce"]["provider"] == "paystack", "Ghana commerce provider is Paystack")
        check(not any(active.get(key) for key in ("paymentsEnabled", "commerceEnabled", "identityVerificationEnabled")), "Live payment and identity capabilities remain disabled for local smoke testing")
        regions = get("/api/v1/locations/states/", countryCode="GH")["states"]
        check(len(regions) == 16, "All 16 Ghana regions are available")
        towns = get("/api/v1/locations/cities/", countryCode="GH", state="AH")["cities"]
        check("Kumasi" in towns and "Accra" not in towns, "Ashanti town selection without a geocoder")
        if args.reverse:
            row = get("/api/v1/locations/reverse/", countryCode="GH", lat=6.6885, lng=-1.6244).get("result")
            check(bool(row and row.get("countryCode") == "GH" and row.get("city") and row.get("locationToken")), "Configured provider resolves sample Ghana coordinates with a signed token")
        else:
            print("SKIP: external reverse geocoder (enable with --reverse)")
    except (OSError, ValueError, KeyError) as error:
        raise SystemExit(f"FAIL: local acceptance request failed ({type(error).__name__}: {error})") from None


if __name__ == "__main__":
    main()
