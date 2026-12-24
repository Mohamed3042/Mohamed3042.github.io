#!/usr/bin/env python3
"""Rendered browser acceptance for the public MK Editor demo."""

from __future__ import annotations

import json
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import Page, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
PROOF = Path(os.environ.get("MK_DEMO_PROOF_DIR", ROOT / "docs" / "proof"))
BASE_URL = os.environ.get("MK_DEMO_URL", "http://127.0.0.1:4173")
BASE_ORIGIN = urlsplit(BASE_URL)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def install_error_capture(page: Page, bucket: list[str]) -> None:
    page.on("console", lambda message: bucket.append(f"console:{message.type}:{message.text}") if message.type == "error" else None)
    page.on("pageerror", lambda error: bucket.append(f"page:{error}"))
    page.on("requestfailed", lambda request: bucket.append(f"request:{request.url}:{request.failure}"))
    page.on(
        "request",
        lambda request: bucket.append(f"external-request:{request.url}")
        if (urlsplit(request.url).scheme, urlsplit(request.url).netloc)
        != (BASE_ORIGIN.scheme, BASE_ORIGIN.netloc)
        else None,
    )


def main() -> int:
    PROOF.mkdir(parents=True, exist_ok=True)
    checks: list[str] = []
    errors: list[str] = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", headless=True)

        desktop = browser.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
        install_error_capture(desktop, errors)
        desktop.goto(BASE_URL, wait_until="networkidle")
        require(desktop.title() == "MK Editor Studio Demo", "unexpected document title")
        require(desktop.locator("html").get_attribute("data-public-demo") == "true", "public-demo marker missing")
        require(desktop.locator("[data-i18n='privateTitle']").get_by_text("Product source is private", exact=True).is_visible(), "privacy boundary not visible")
        require(desktop.get_by_text("This is a simulated tour", exact=False).is_visible(), "simulation disclosure not visible")
        checks.extend(["desktop-load", "privacy-boundary", "simulation-disclosure"])

        desktop.get_by_role("button", name="Plan").click()
        require(desktop.locator("[data-demo-state]").get_attribute("data-demo-state") == "plan", "plan state did not render")
        desktop.get_by_role("button", name="Approve").click()
        require(desktop.locator("[data-demo-state]").get_attribute("data-demo-state") == "approve", "approval state did not render")
        desktop.get_by_role("button", name="Receipt").click()
        require(desktop.locator("[data-demo-state]").get_attribute("data-demo-state") == "receipt", "receipt state did not render")
        require(desktop.locator(".state-note").get_by_text("Undo remains available", exact=False).is_visible(), "receipt boundary missing")
        checks.extend(["plan-state", "approval-state", "receipt-state"])

        desktop.get_by_role("button", name="Image workspace").click()
        require(desktop.locator("[data-workspace-panel='image']").is_visible(), "image workspace did not render")
        desktop.get_by_role("button", name="Video workspace").click()
        require(desktop.locator("[data-workspace-panel='video']").is_visible(), "video workspace did not render")
        checks.extend(["image-workspace", "video-workspace"])

        desktop.get_by_role("button", name="العربية").click()
        require(desktop.locator("html").get_attribute("dir") == "rtl", "Arabic mode did not switch document direction")
        require(desktop.locator("[data-i18n='privateTitle']").get_by_text("المصدر البرمجي للمنتج خاص", exact=True).is_visible(), "Arabic privacy copy missing")
        expected_arabic_labels = {
            "header.site-header": "التنقل الرئيسي",
            ".brand": "الصفحة الرئيسية لعرض استوديو MK Editor",
            ".header-status": "حالة العرض",
            ".header-actions": "إجراءات الصفحة",
            ".control-tape": "مسار أمان اطلب من MK",
            ".workspace-switcher": "اختيار مساحة العمل",
            ".command-console": "مراجعة الأمر الإرشادية",
            ".step-buttons": "نقاط مراجعة العرض",
            ".boundary-table": "الحد الفاصل بين المحتوى العام والخاص",
        }
        for selector, expected in expected_arabic_labels.items():
            require(desktop.locator(selector).get_attribute("aria-label") == expected, f"Arabic accessible label missing: {selector}")
        require(desktop.locator("[data-workspace-panel='image'] img").get_attribute("alt").startswith("مساحة الصور"), "Arabic image alt missing")
        require(desktop.locator("[data-workspace-panel='video'] img").get_attribute("alt").startswith("مساحة الفيديو"), "Arabic video alt missing")
        require(desktop.locator("#dieline-title").text_content() == "مخطط علبة اصطناعي", "Arabic SVG title missing")
        require(desktop.locator("#dieline-desc").text_content().startswith("شبكة علبة تجريبية"), "Arabic SVG description missing")
        require(desktop.title() == "عرض استوديو MK Editor", "Arabic document title missing")
        require(desktop.locator("[data-language-toggle]").get_attribute("lang") == "en", "language-of-parts marker missing")
        checks.extend(["arabic-rtl", "arabic-accessible-names"])
        desktop.screenshot(path=PROOF / "arabic-desktop.png", full_page=True)

        desktop.get_by_role("button", name="English").click()
        desktop.screenshot(path=PROOF / "desktop.png", full_page=True)

        mobile = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        install_error_capture(mobile, errors)
        mobile.goto(BASE_URL, wait_until="networkidle")
        mobile.get_by_role("button", name="Run the guided demo").click()
        mobile.get_by_role("button", name="Receipt").click()
        overflow = mobile.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        require(overflow <= 1, f"mobile horizontal overflow: {overflow}px")
        require(mobile.get_by_role("button", name="Plan").bounding_box()["height"] >= 44, "mobile demo controls are under 44px")
        require(mobile.get_by_role("link", name="See what stays private").bounding_box()["height"] >= 44, "mobile boundary link is under 44px")
        mobile.screenshot(path=PROOF / "mobile.png", full_page=True)
        checks.extend(["mobile-no-overflow", "mobile-touch-targets"])

        reduced = browser.new_page(viewport={"width": 900, "height": 700}, reduced_motion="reduce")
        reduced.goto(BASE_URL, wait_until="networkidle")
        require(reduced.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"), "reduced-motion emulation failed")
        checks.append("reduced-motion")

        browser.close()

    require(not errors, "browser errors: " + " | ".join(errors))
    report = {
        "result": "PASS",
        "url": BASE_URL,
        "checks": checks,
        "checkCount": len(checks),
        "consoleAndRequestErrors": errors,
        "viewports": ["1440x1000", "390x844", "900x700 reduced-motion"],
    }
    (PROOF / "browser-report.json").write_text(
        json.dumps(report, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"BROWSER_DEMO_OK checks={len(checks)} desktop=1440x1000 mobile=390x844 external_requests=0 errors=0")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
