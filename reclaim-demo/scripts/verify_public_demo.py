#!/usr/bin/env python3
"""Fail-closed privacy and structure gate for the public Reclaim demo."""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path, PurePosixPath


ROOT = Path(__file__).resolve().parents[1]

REQUIRED_PATHS = {
    ".github/workflows/privacy-gate.yml",
    ".gitignore",
    ".nojekyll",
    "LICENSE.md",
    "PRIVACY.md",
    "README.md",
    "SECURITY.md",
    "assets/app.js",
    "assets/reclaim-mark.svg",
    "assets/styles.css",
    "changelog/2026-09-04-public-demo/NOTE.md",
    "changelog/2026-09-04-public-demo/reclaim-demo-desktop.png",
    "changelog/2026-09-04-public-demo/reclaim-demo-mobile.png",
    "index.html",
    "scripts/verify_public_demo.py",
    "tests/browser_smoke.py",
}

ALLOWED_PATHS = REQUIRED_PATHS

FORBIDDEN_SUFFIXES = {
    ".7z",
    ".cs",
    ".csproj",
    ".dll",
    ".dmg",
    ".exe",
    ".map",
    ".msi",
    ".pdb",
    ".rar",
    ".xaml",
    ".zip",
}

# Concatenation keeps the gate from matching its own source while still blocking
# production identifiers if they ever enter a tracked file or historical blob.
FORBIDDEN_LITERAL_PARTS = [
    "GAM" + "ING",
    "/" + "Users/" + "imac",
    "src" + "/Reclaim",
    "src" + "\\Reclaim",
    "Mft" + "Scanner",
    "Scan" + "Service",
    "Finder" + "Trash",
    "build_ui_" + "harness",
]

FORBIDDEN_REGEXES = {
    "non-demo Windows user path": re.compile(
        rb"[A-Za-z]:\\Users\\(?!Demo(?:\\|\b))", re.IGNORECASE
    ),
    "non-demo macOS user path": re.compile(
        b"/" + b"Users" + rb"/(?!Demo(?:/|\b))", re.IGNORECASE
    ),
    "email address": re.compile(
        rb"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.IGNORECASE
    ),
    "private key": re.compile(rb"BEGIN [A-Z ]*PRIVATE KEY"),
    "GitHub token": re.compile(
        rb"(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{16,}", re.IGNORECASE
    ),
    "bearer token": re.compile(
        rb"Bearer\s+[A-Za-z0-9._~-]{20,}", re.IGNORECASE
    ),
    "device path": re.compile(rb"\\\\\.\\[A-Za-z]:"),
}


def git(*args: str, check: bool = True) -> subprocess.CompletedProcess[bytes]:
    return subprocess.run(
        ["git", "-C", str(ROOT), *args],
        check=check,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )


def repo_files() -> set[str]:
    if git("rev-parse", "--is-inside-work-tree", check=False).returncode == 0:
        output = git(
            "ls-files",
            "--cached",
            "--others",
            "--exclude-standard",
            "-z",
        ).stdout
        return {
            item.decode("utf-8", errors="strict")
            for item in output.split(b"\0")
            if item
        }
    files: set[str] = set()
    for path in ROOT.rglob("*"):
        if not path.is_file() or ".git" in path.parts:
            continue
        files.add(path.relative_to(ROOT).as_posix())
    return files


def scan_bytes(label: str, data: bytes, failures: list[str]) -> None:
    for literal in FORBIDDEN_LITERAL_PARTS:
        if literal.encode("utf-8").lower() in data.lower():
            failures.append(f"{label}: forbidden production/private identifier")
            break
    for rule, pattern in FORBIDDEN_REGEXES.items():
        if pattern.search(data):
            failures.append(f"{label}: {rule}")


def scan_history(failures: list[str]) -> int:
    if git("rev-parse", "--is-inside-work-tree", check=False).returncode != 0:
        failures.append("repository: Git history is not initialized")
        return 0

    lines = git("rev-list", "--objects", "--all").stdout.decode(
        "utf-8", errors="replace"
    ).splitlines()
    scanned = 0
    for line in lines:
        oid, _, historical_path = line.partition(" ")
        kind = git("cat-file", "-t", oid).stdout.strip()
        if kind != b"blob":
            continue
        scanned += 1
        normalized = historical_path.replace("\\", "/")
        if normalized:
            suffix = PurePosixPath(normalized).suffix.lower()
            if suffix in FORBIDDEN_SUFFIXES:
                failures.append(
                    f"history:{oid[:12]}: forbidden file type {suffix}"
                )
        blob = git("cat-file", "blob", oid).stdout
        scan_bytes(f"history:{oid[:12]}", blob, failures)
    return scanned


def main() -> int:
    failures: list[str] = []
    files = repo_files()
    missing = sorted(REQUIRED_PATHS - files)
    unknown = sorted(files - ALLOWED_PATHS)
    if missing:
        failures.append("missing required paths: " + ", ".join(missing))
    if unknown:
        failures.append("unapproved paths: " + ", ".join(unknown))

    for relative in sorted(files):
        suffix = Path(relative).suffix.lower()
        if suffix in FORBIDDEN_SUFFIXES:
            failures.append(f"{relative}: forbidden file type {suffix}")
        data = (ROOT / relative).read_bytes()
        scan_bytes(relative, data, failures)

    html_path = ROOT / "index.html"
    if html_path.exists():
        html = html_path.read_text(encoding="utf-8")
        for required_text in (
            "SIMULATED DATA",
            "does not scan, upload, access, or delete files",
            "Production source code is not included",
            'data-demo-version="1.0.0"',
            '<meta name="viewport"',
            "Skip to demo",
        ):
            if required_text not in html:
                failures.append(f"index.html: missing boundary/UI marker {required_text!r}")
        if re.search(r"<(?:form|iframe)\b|<input[^>]+type=[\"']file", html, re.I):
            failures.append("index.html: forbidden form, iframe, or file input")

    app_path = ROOT / "assets/app.js"
    if app_path.exists():
        app = app_path.read_text(encoding="utf-8")
        for forbidden_api in (
            "fetch(",
            "XMLHttpRequest",
            "WebSocket",
            "EventSource",
            "sendBeacon",
            "serviceWorker",
            "showOpenFilePicker",
            "showDirectoryPicker",
        ):
            if forbidden_api in app:
                failures.append(f"assets/app.js: forbidden network/filesystem API {forbidden_api}")

    css_path = ROOT / "assets/styles.css"
    if css_path.exists():
        css = css_path.read_text(encoding="utf-8")
        for required_css in (":focus-visible", "prefers-reduced-motion", "@media"):
            if required_css not in css:
                failures.append(f"assets/styles.css: missing {required_css}")

    history_blobs = scan_history(failures)
    failures = list(dict.fromkeys(failures))
    if failures:
        for failure in failures:
            print(f"FAIL {failure}")
        print(f"PUBLIC_DEMO_GATE_RED failures={len(failures)}")
        return 1

    print(
        "PUBLIC_DEMO_GATE_GREEN "
        f"paths={len(files)} history_blobs={history_blobs} private_engine_files=0"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
