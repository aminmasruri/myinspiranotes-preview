#!/usr/bin/env python3
"""
Pack and validate Moodle MyInspiraPresentation HTML5 ZIP packages.

Usage:
  python scripts/pack_moodle_presentations.py                  # pack & validate all
  python scripts/pack_moodle_presentations.py wave-properties  # pack & validate one
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
MOODLE_DIR = ROOT_DIR / "moodle-presentations"
EXPECTED_FILES = ["index.html", "styles.css", "app.js", "inspira.json"]
FORBIDDEN_PATTERNS = [
    r"https?://",
    r"\bfetch\s*\(",
    r"XMLHttpRequest",
    r"document\.cookie",
    r"localStorage",
    r"sessionStorage",
    r"\balert\s*\(",
    r"\bconfirm\s*\(",
    r"window\.open\s*\(",
]
REQUIRED_BRIDGE_TOKENS = [
    "inspira:init",
    "slideChanged",
    "navigate",
    "launchNonce",
    "capabilities",
]


def pack_and_validate(pkg_dir: Path) -> None:
    slug = pkg_dir.name
    zip_path = MOODLE_DIR / f"{slug}.zip"

    for fname in EXPECTED_FILES:
        fpath = pkg_dir / fname
        if not fpath.is_file():
            raise SystemExit(f"FAIL [{slug}]: missing required file {fname}")

    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for fname in EXPECTED_FILES:
            zf.write(pkg_dir / fname, arcname=fname)

    with zipfile.ZipFile(zip_path, "r") as zf:
        names = zf.namelist()
        if names != EXPECTED_FILES:
            raise SystemExit(f"FAIL [{slug}]: expected ZIP root {EXPECTED_FILES}, got {names}")

        manifest = json.loads(zf.read("inspira.json").decode("utf-8"))
        if set(manifest.keys()) != {"version", "entry", "aspectRatio", "slides"}:
            raise SystemExit(f"FAIL [{slug}]: extra or missing keys in inspira.json: {list(manifest.keys())}")
        if manifest["version"] != 1 or manifest["entry"] != "index.html" or manifest["aspectRatio"] != "16:9":
            raise SystemExit(f"FAIL [{slug}]: invalid manifest header values")

        ids = [s["id"] for s in manifest["slides"]]
        if not ids:
            raise SystemExit(f"FAIL [{slug}]: inspira.json has no slides")
        for sid in ids:
            if not re.fullmatch(r"[a-zA-Z0-9_-]{1,64}", sid):
                raise SystemExit(f"FAIL [{slug}]: invalid slide id {sid!r}")

        html = zf.read("index.html").decode("utf-8")
        if "deck-footer" in html:
            raise SystemExit(f"FAIL [{slug}]: bottom navigation footer (deck-footer) must be removed")
        if "title-slide" not in html:
            raise SystemExit(f"FAIL [{slug}]: missing title-slide cover slide")
        html_ids = re.findall(r'data-slide-id="([^"]+)"', html)
        if html_ids != ids:
            raise SystemExit(f"FAIL [{slug}]: HTML data-slide-id {html_ids} != inspira.json {ids}")

        js = zf.read("app.js").decode("utf-8")
        for token in REQUIRED_BRIDGE_TOKENS:
            if token not in js:
                raise SystemExit(f"FAIL [{slug}]: app.js missing MessageChannel bridge token {token!r}")

        for fname in EXPECTED_FILES:
            text = zf.read(fname).decode("utf-8")
            for pat in FORBIDDEN_PATTERNS:
                match = re.search(pat, text)
                if match:
                    raise SystemExit(f"FAIL [{slug}/{fname}]: forbidden pattern {pat} matched {match.group(0)!r}")

    if shutil.which("node"):
        res = subprocess.run(["node", "--check", str(pkg_dir / "app.js")], capture_output=True, text=True)
        if res.returncode != 0:
            raise SystemExit(f"FAIL [{slug}/app.js]: JS syntax error:\n{res.stderr}")

    print(f"PASS: {zip_path.relative_to(ROOT_DIR)} ({zip_path.stat().st_size} bytes, {len(ids)} slides)")


def main() -> int:
    targets = sys.argv[1:]
    if targets:
        dirs = [MOODLE_DIR / t for t in targets]
    else:
        dirs = sorted(p for p in MOODLE_DIR.iterdir() if p.is_dir())

    if not dirs:
        print("No Moodle presentation folders found under moodle-presentations/.")
        return 1

    for pkg_dir in dirs:
        if not pkg_dir.is_dir():
            raise SystemExit(f"Folder not found: {pkg_dir}")
        pack_and_validate(pkg_dir)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
