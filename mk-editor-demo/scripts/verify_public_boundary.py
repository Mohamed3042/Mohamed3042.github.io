#!/usr/bin/env python3
"""Fail-closed checks for the public MK Editor demo repository."""

from __future__ import annotations

import argparse
import hashlib
import re
import shutil
import subprocess
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
REQUIRED = {
    ".nojekyll",
    "404.html",
    "PRIVACY.md",
    "README.md",
    "assets/demo.js",
    "assets/image-workspace.png",
    "assets/styles.css",
    "assets/video-workspace.png",
    "index.html",
    "scripts/verify_public_boundary.py",
    "tests/test_demo.py",
}
FORBIDDEN_DIRS = {
    "3d assets",
    "apps",
    "dist",
    "models",
    "node_modules",
    "output",
    "packages",
    "products",
    "reference",
    "templates",
}
FORBIDDEN_SUFFIXES = {
    ".7z",
    ".asar",
    ".dmg",
    ".env",
    ".exe",
    ".key",
    ".map",
    ".onnx",
    ".p12",
    ".pem",
    ".pfx",
    ".tar",
    ".wasm",
    ".zip",
}
TEXT_SUFFIXES = {".css", ".html", ".js", ".json", ".md", ".py", ".txt", ""}
PRIVATE_CODE_SUFFIXES = {".cjs", ".css", ".html", ".js", ".jsx", ".mjs", ".py", ".ts", ".tsx"}
SECRET_PATTERNS = {
    "private key": re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
    "GitHub token": re.compile(r"\b(?:ghp|github_pat)_[A-Za-z0-9_]{20,}\b"),
    "OpenAI key": re.compile(r"\bsk-[A-Za-z0-9_-]{20,}\b"),
}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def repo_files(root: Path) -> list[Path]:
    return sorted(
        path
        for path in root.rglob("*")
        if path.is_file() and ".git" not in path.relative_to(root).parts
    )


def private_code_hashes(private_source: Path) -> dict[str, list[str]]:
    result = subprocess.run(
        ["git", "-C", str(private_source), "ls-files", "-z"],
        check=True,
        capture_output=True,
    )
    hashes: dict[str, list[str]] = {}
    for raw_name in result.stdout.split(b"\0"):
        if not raw_name:
            continue
        relative = raw_name.decode("utf-8", errors="strict")
        path = private_source / relative
        if path.suffix.lower() not in PRIVATE_CODE_SUFFIXES or not path.is_file():
            continue
        if path.stat().st_size > 5 * 1024 * 1024:
            continue
        hashes.setdefault(sha256(path), []).append(relative)
    return hashes


def validate(root: Path, private_source: Path | None = None) -> tuple[list[str], dict[str, int]]:
    errors: list[str] = []
    files = repo_files(root)
    relatives = {path.relative_to(root).as_posix() for path in files}

    for missing in sorted(REQUIRED - relatives):
        errors.append(f"missing required public file: {missing}")

    text_count = 0
    asset_count = 0
    for path in files:
        relative = path.relative_to(root)
        normalized_parts = {part.casefold() for part in relative.parts[:-1]}
        if normalized_parts & FORBIDDEN_DIRS:
            errors.append(f"forbidden product directory: {relative.as_posix()}")
        if path.suffix.casefold() in FORBIDDEN_SUFFIXES:
            errors.append(f"forbidden product/binary artifact: {relative.as_posix()}")
        if path.is_symlink():
            errors.append(f"symlink is not allowed in the public demo: {relative.as_posix()}")
        if path.stat().st_size > 3 * 1024 * 1024:
            errors.append(f"public file exceeds 3 MiB: {relative.as_posix()}")

        if path.suffix.casefold() in TEXT_SUFFIXES:
            text_count += 1
            try:
                text = path.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                errors.append(f"text file is not strict UTF-8: {relative.as_posix()}")
                continue
            for label, pattern in SECRET_PATTERNS.items():
                if pattern.search(text):
                    errors.append(f"possible {label} in {relative.as_posix()}")
        else:
            asset_count += 1

    if (root / "index.html").is_file():
        index = (root / "index.html").read_text(encoding="utf-8")
        required_markers = {
            'data-public-demo="true"': "public-demo identity",
            "Product source is private": "visible private-source boundary",
            "This is a simulated tour": "simulation disclosure",
            "connect-src 'none'": "zero-connect CSP",
        }
        for marker, label in required_markers.items():
            if marker not in index:
                errors.append(f"index missing {label}: {marker}")

    private_matches = 0
    if private_source is not None:
        known = private_code_hashes(private_source)
        for path in files:
            if path.suffix.casefold() not in PRIVATE_CODE_SUFFIXES:
                continue
            match = known.get(sha256(path))
            if match:
                private_matches += 1
                errors.append(
                    f"exact private-source code match: {path.relative_to(root).as_posix()} -> {match[0]}"
                )

    return errors, {
        "files": len(files),
        "text": text_count,
        "assets": asset_count,
        "private_code_exact_matches": private_matches,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--private-source", type=Path)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()

    errors, stats = validate(ROOT, args.private_source)
    if errors:
        for error in errors:
            print(f"PUBLIC_BOUNDARY_RED {error}")
        return 1

    if args.self_test:
        with tempfile.TemporaryDirectory(prefix="mk-editor-demo-boundary-") as temp:
            scratch = Path(temp) / "demo"
            shutil.copytree(ROOT, scratch, ignore=shutil.ignore_patterns(".git", "docs"))
            planted = scratch / "apps" / "web" / "src" / "leak.js"
            planted.parent.mkdir(parents=True)
            planted.write_text("export const plantedLeak = true;\n", encoding="utf-8")
            planted_errors, _ = validate(scratch)
            expected = f"forbidden product directory: {planted.relative_to(scratch).as_posix()}"
            if not any(expected in error for error in planted_errors):
                print("PUBLIC_BOUNDARY_RED self-test did not reject planted product source")
                return 1
        print("PUBLIC_BOUNDARY_SELFTEST_OK planted_product_source=rejected")

    print(
        "PUBLIC_BOUNDARY_OK "
        + " ".join(f"{key}={value}" for key, value in stats.items())
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
