#!/usr/bin/env python3
"""Report remaining production cross-links and likely tracked credentials.
Print paths, never secret values. Run from repository root."""
import re
import subprocess
import sys
from pathlib import Path

paths = subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")
host = re.compile(r"(?i)(?:[a-z0-9-]+\.)*marketlift\.com\.br")
secret = re.compile(
    r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|"
    r"\b(?:sk_live_|rk_live_|ghp_|github_pat_)[a-zA-Z0-9_]{12,}|"
    r"\bAKIA[A-Z0-9]{16}\b"
)
issues = []
for raw in filter(None, paths):
    path = Path(raw)
    if not path.is_file() or path.is_symlink():
        continue
    if path.name in {".env", "key.properties", "debug.keystore"} or (
        path.suffix in {".jks", ".keystore", ".p12", ".pfx"}
    ):
        issues.append((raw, "tracked credential file"))
    try:
        content = path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        continue
    if raw.startswith(("backend/", "frontend/", "admin/", "mobile/", "deploy/")):
        if host.search(content):
            issues.append((raw, "inherited Marketlift hostname"))
        if secret.search(content):
            issues.append((raw, "possible embedded credential; inspect locally"))
for path, reason in issues:
    print(f"{reason}: {path}")
if issues:
    sys.exit(f"Migration audit blocked: {len(issues)} findings require review.")
print("Migration hostname and heuristic credential checks passed.")
