"""Render and verify the public tour with installed Chrome via Playwright."""

from __future__ import annotations

import os
from pathlib import Path

from playwright.sync_api import Browser, Playwright, expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
PROOF = ROOT / "proof"
BASE_URL = os.getenv("SBMS_DEMO_URL", "http://127.0.0.1:51237")
PROOF_PREFIX = os.getenv("SBMS_PROOF_PREFIX", "local")

if PROOF_PREFIX not in {"local", "live"}:
    raise ValueError("SBMS_PROOF_PREFIX must be 'local' or 'live'.")


def launch_browser(playwright: Playwright) -> Browser:
    try:
        return playwright.chromium.launch(channel="chrome", headless=True)
    except Exception as channel_error:
        for executable in (
            Path("C:/Program Files/Google/Chrome/Application/chrome.exe"),
            Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"),
        ):
            if executable.exists():
                return playwright.chromium.launch(executable_path=executable, headless=True)
        raise RuntimeError("Installed Chrome or Edge was not available.") from channel_error


def main() -> None:
    PROOF.mkdir(parents=True, exist_ok=True)
    console_errors: list[str] = []
    page_errors: list[str] = []
    failed_requests: list[str] = []
    requested_urls: list[str] = []

    with sync_playwright() as playwright:
        browser = launch_browser(playwright)
        context = browser.new_context(
            viewport={"width": 1440, "height": 900},
            device_scale_factor=1,
            reduced_motion="reduce",
        )
        page = context.new_page()
        page.on(
            "console",
            lambda message: console_errors.append(message.text)
            if message.type == "error"
            else None,
        )
        page.on("pageerror", lambda error: page_errors.append(str(error)))
        page.on("request", lambda request: requested_urls.append(request.url))
        page.on(
            "requestfailed",
            lambda request: failed_requests.append(
                f"{request.method} {request.url}: {request.failure}"
            ),
        )

        response = page.goto(BASE_URL, wait_until="networkidle")
        assert response is not None and response.ok, "Root page did not return HTTP success."
        expect(page.get_by_role("heading", name="A working flock system, viewed through a public window.")).to_be_visible()
        expect(page.get_by_text("Synthetic demo data").first).to_be_visible()
        expect(page.get_by_text("PRIVATE PRODUCT").first).to_be_visible()

        page.keyboard.press("Tab")
        expect(page.locator(".skip-link")).to_be_focused()
        expect(page.locator(".skip-link")).to_be_visible()
        page.locator(".skip-link").evaluate("element => element.blur()")

        hero_geometry = {
            "section": page.locator(".hero").bounding_box(),
            "copy": page.locator(".hero-copy").bounding_box(),
            "screen": page.locator(".vault-frame").bounding_box(),
        }
        assert hero_geometry["section"] and hero_geometry["section"]["height"] < 1100, f"Hero exceeded the first-view envelope: {hero_geometry}"
        assert hero_geometry["copy"] and hero_geometry["copy"]["y"] < 300, f"Hero copy fell below the first viewport: {hero_geometry}"
        assert hero_geometry["screen"] and hero_geometry["screen"]["y"] < 350, f"Product screen fell below the first viewport: {hero_geometry}"

        image_results = page.locator("img").evaluate_all(
            "imgs => imgs.map(img => ({alt: img.alt, complete: img.complete, width: img.naturalWidth, height: img.naturalHeight}))"
        )
        assert all(item["alt"] for item in image_results), "An image is missing alternative text."
        assert all(item["complete"] and item["width"] >= 1000 for item in image_results), "A rendered image failed to load at proof resolution."

        initial_scroll = page.evaluate("window.scrollY")
        assert initial_scroll == 0, f"Initial page unexpectedly scrolled to {initial_scroll}px."
        page.screenshot(path=PROOF / f"{PROOF_PREFIX}-hero-desktop.png", full_page=False)

        first_tab = page.get_by_role("tab", name="01 Know today")
        first_tab.focus()
        first_tab.press("ArrowRight")
        expect(page.get_by_role("tab", name="02 Review the flock")).to_have_attribute("aria-selected", "true")
        expect(page.get_by_role("heading", name="Review individually recorded animals in one flock ledger.")).to_be_visible()
        expect(page.locator("#stageImage")).to_have_attribute("src", "assets/synthetic-herd.png")
        expect(page.locator("#stageImage")).to_have_js_property("complete", True)
        expect(page.locator("#stageImage")).to_have_js_property("naturalWidth", 1424)

        page.locator("#tour").screenshot(path=PROOF / f"{PROOF_PREFIX}-tour-desktop.png")

        page.locator("#localeToggle").click()
        expect(page.locator("html")).to_have_attribute("lang", "ar")
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
        expect(page.locator("#localeToggle")).to_have_attribute("aria-label", "الواجهة العربية")
        expect(page.locator("#localeToggle")).to_have_attribute("aria-pressed", "true")
        expect(page.locator("#heroImage")).to_have_attribute("alt", "لوحة قطيع عربية ببيانات تجريبية مصطنعة")
        expect(page.locator("header")).to_have_attribute("aria-label", "التنقل الرئيسي")
        expect(page.get_by_role("heading", name="نظام عامل لإدارة القطيع، عبر نافذة عامة.")).to_be_visible()
        expect(page.get_by_text("بيانات تجريبية مصطنعة").first).to_be_visible()
        expect(page.get_by_text("الكل / لا شيء")).to_be_visible()

        scroll_behavior = page.locator("html").evaluate("el => getComputedStyle(el).scrollBehavior")
        assert scroll_behavior == "auto", "Reduced-motion preference did not disable smooth scrolling."

        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(BASE_URL, wait_until="networkidle")
        page.locator("#localeToggle").click()
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
        expect(page.locator(".mobile-nav")).to_be_visible()
        expect(page.get_by_role("link", name="المستودع العام")).to_be_visible()
        mobile_first_tab = page.get_by_role("tab", name="01 اعرف اليوم")
        mobile_first_tab.focus()
        mobile_first_tab.press("ArrowRight")
        expect(page.get_by_role("tab", name="03 تتبع التغييرات")).to_have_attribute("aria-selected", "true")
        page.wait_for_timeout(100)
        overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        overflow_sources = page.locator("body *").evaluate_all(
            "els => els.map(el => { const r = el.getBoundingClientRect(); return {tag: el.tagName, cls: el.className || '', id: el.id || '', left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width)}; }).filter(x => x.left < -1 || x.right > document.documentElement.clientWidth + 1).slice(0, 12)"
        )
        assert overflow <= 1, f"Mobile page overflows horizontally by {overflow}px: {overflow_sources}"
        expect(page.locator("#tour")).to_be_visible()
        page.screenshot(path=PROOF / f"{PROOF_PREFIX}-mobile-arabic.png", full_page=True)

        assert not console_errors, f"Console errors: {console_errors}"
        assert not page_errors, f"Page errors: {page_errors}"
        assert not failed_requests, f"Failed requests: {failed_requests}"
        allowed_origin = BASE_URL.rstrip('/') + '/'
        unexpected_urls = [url for url in requested_urls if not url.startswith(allowed_origin)]
        assert not unexpected_urls, f"Unexpected external requests: {unexpected_urls}"

        print("BROWSER_GATE GREEN | desktop=1440x900 | mobile=390x844 | locale=en+ar")
        print("GEOMETRY first-view=PASS | rendered-images=PASS | mobile-overflow=0")
        print("INTERACTION keyboard-tabs=PASS | bilingual-rtl=PASS | reduced-motion=PASS")
        print("RUNTIME console-errors=0 | page-errors=0 | failed-requests=0 | external-requests=0 | horizontal-overflow=0")
        browser.close()


if __name__ == "__main__":
    main()
