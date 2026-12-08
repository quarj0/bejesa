#!/usr/bin/env python3
"""Inventory remaining brand references without printing secrets or file contents."""
import re
import subprocess
from pathlib import Path

paths = subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")
patterns = {
    "legacy display name": re.compile(r"\bMarketlift\b"),
    "legacy brand asset reference": re.compile(r"(?:marketlift-(?:logo|mark|social)[\w-]*\.(?:png|svg|ico)|/icons/icon-(?:192|512)\.png)"),
    "legacy public configuration": re.compile(r"\bNEXT_PUBLIC_MARKETLIFT_[A-Z_]+\b"),
}
counts = {key: 0 for key in patterns}
asset_violations = []
for raw in filter(None, paths):
    path = Path(raw)
    if not raw.startswith(("backend/", "frontend/", "admin/", "mobile/")):
        continue
    if "/migrations/" in raw or "/vendor/" in raw or path.suffix not in {
        ".py", ".tsx", ".ts", ".js", ".mjs", ".dart", ".md", ".html", ".json", ".svg", ".xml", ".sh", ".yaml", ".yml", ".example"
    } or not path.is_file() or path.is_symlink():
        continue
    if path.name in {"pnpm-lock.yaml", "pubspec.lock", "package-lock.json"}:
        continue
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except (UnicodeError, OSError):
        continue
    for label, pattern in patterns.items():
        matches = [str(number) for number, line in enumerate(lines, 1) if pattern.search(line)]
        if matches:
            counts[label] += len(matches)
            if label == "legacy brand asset reference" and raw.startswith(("frontend/src/", "frontend/public/", "admin/src/", "admin/public/", "mobile/lib/")):
                asset_violations.append(raw)
            print(f"{label}: {raw}:{','.join(matches[:20])}")
for label, count in counts.items():
    print(f"{label}: {count} matching lines (review inventory, not a release gate)")

if asset_violations:
    raise SystemExit("Runtime legacy brand assets must be replaced before merging.")
