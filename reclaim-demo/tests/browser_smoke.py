#!/usr/bin/env python3
"""Rendered browser acceptance for the public Reclaim simulator."""

from __future__ import annotations

import argparse
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import Page, sync_playwright


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="http://127.0.0.1:4173/")
    parser.add_argument(
        "--output-dir",
        default="changelog/2026-09-04-public-demo",
    )
    return parser.parse_args()


def assert_page_geometry(page: Page, expected_width: int) -> None:
    geometry = page.evaluate(
        """() => ({
          innerWidth: window.innerWidth,
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth
        })"""
    )
    assert geometry["innerWidth"] == expected_width, geometry
    assert geometry["clientWidth"] == expected_width, geometry
    assert geometry["scrollWidth"] <= expected_width, geometry


def exercise(page: Page, base_url: str, screenshot: Path, mobile: bool) -> float:
    console_errors: list[str] = []
    failed_requests: list[str] = []
    external_requests: list[str] = []
    expected_host = urlparse(base_url).netloc

    page.on("console", lambda message: console_errors.append(message.text) if message.type == "error" else None)
    page.on("requestfailed", lambda request: failed_requests.append(request.url))
    page.on(
        "request",
        lambda request: external_requests.append(request.url)
        if urlparse(request.url).netloc not in {"", expected_host}
        else None,
    )

    page.goto(base_url, wait_until="networkidle")
    assert page.title() == "Reclaim — public product tour"
    assert page.get_by_text("SIMULATED DATA", exact=True).is_visible()
    assert page.get_by_text("Production source code is not included", exact=False).is_visible()
    assert_page_geometry(page, 390 if mobile else 1440)

    page.get_by_role("button", name="Run simulated scan").click()
    page.get_by_text("2,620,000 files", exact=False).wait_for()
    assert "no device data was read" in page.locator("#toast").inner_text().lower()

    page.get_by_role("checkbox", name="Select Model cache").check()
    page.get_by_role("checkbox", name="Select Build cache").check()
    assert page.get_by_text("2 items selected", exact=True).is_visible()
    assert page.get_by_text("74.4 GB ready for review", exact=True).is_visible()
    assert page.get_by_role("checkbox", name="Windows is protected").is_disabled()

    page.get_by_role("button", name="Review selection").click()
    dialog = page.get_by_role("dialog")
    assert dialog.is_visible()
    assert "C:\\Users\\Demo\\AI\\Cache" in dialog.inner_text()
    assert "C:\\Users\\Demo\\Projects\\BuildCache" in dialog.inner_text()
    assert "74.4 GB" in dialog.inner_text()
    page.get_by_role("button", name="Simulate Recycle Bin").click()

    free_text = page.locator("#free-space").inner_text()
    assert free_text == "384.4 GB", free_text
    assert page.locator('[data-item-id="model-cache"]').count() == 0
    assert page.locator('[data-item-id="build-cache"]').count() == 0
    assert "Simulation complete" in page.locator("#scan-status").inner_text()

    page.keyboard.press("Home")
    page.wait_for_timeout(150)
    screenshot.parent.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(screenshot), full_page=True)

    assert not console_errors, console_errors
    assert not failed_requests, failed_requests
    assert not external_requests, external_requests
    return 74.4


def main() -> None:
    args = parse_args()
    output = Path(args.output_dir).resolve()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", headless=True)

        desktop = browser.new_page(viewport={"width": 1440, "height": 1050})
        reclaimed = exercise(
            desktop,
            args.base_url,
            output / "reclaim-demo-desktop.png",
            mobile=False,
        )
        desktop.close()

        mobile = browser.new_page(
            viewport={"width": 390, "height": 844},
            device_scale_factor=1,
            is_mobile=True,
            has_touch=True,
        )
        exercise(
            mobile,
            args.base_url,
            output / "reclaim-demo-mobile.png",
            mobile=True,
        )
        mobile.close()
        browser.close()

    print(
        "BROWSER_SMOKE_GREEN "
        f"desktop=1440x1050 mobile=390x844 reclaimed={reclaimed:.1f}GB "
        "external_requests=0 console_errors=0 overflow=0"
    )


if __name__ == "__main__":
    main()
