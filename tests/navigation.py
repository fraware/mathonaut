"""Optional browser regression checks. Serve docs/ locally before running."""

import os
from playwright.sync_api import sync_playwright


def check(page, base):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(base)
    page.click("#explore")
    page.click("#mapPortal")
    page.wait_for_selector("#vNext")
    assert page.locator("#vActions").is_hidden()
    page.click("#vMore")
    page.get_by_text("Plot route", exact=True).click()
    assert page.locator("#vBody select").count() == 2
    page.click("#vClose")
    for step in range(5):
        assert page.input_value("#stops") == str(step)
        assert page.locator("#vText").inner_text().strip()
        assert page.locator("#vNext").is_visible()
        if step < 4:
            page.click("#vNext")
    page.click("#vMore")
    page.fill("#vActions input", "3003")
    page.get_by_text("Find", exact=True).click()
    page.wait_for_function("document.querySelector('#vTitle').innerText.includes('3003')")
    # Reopen before the old close event runs. A stale canvas must not survive.
    page.evaluate("""() => {
        document.querySelector('#vExit').click();
        location.hash = 'dependencies';
    }""")
    page.wait_for_function("document.querySelector('#vTitle').innerText.includes('2 of 2')")
    page.click("#vMore")
    page.get_by_text("Steps", exact=True).click()
    page.get_by_text("Remove Split by a bit").click()
    assert "1 of 2" in page.inner_text("#vTitle")
    page.click("#vExit")
    page.click("#explore")
    page.click("#labOpen")
    page.click("#goProof")
    assert page.input_value("#stops") == "3"
    assert not errors, errors


def check_recovery(page, base):
    """Simulate missing 3D assets, one failed index load and edge-count links."""
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/vendor/three.min.js", lambda route: route.abort())
    page.route("**/msc.json", lambda route: route.abort(), times=1)
    page.goto(base + "#frontier")
    page.wait_for_selector("#vRetry")
    assert page.locator("#vIndex").is_disabled()
    page.keyboard.press("ArrowRight")
    page.click("#vRetry")
    page.wait_for_function("document.querySelector('#vTitle').innerText.includes('3003')")
    page.click("#vExit")
    page.wait_for_selector("#goFallback")
    for fragment, expected in [
        ("0000&heads=0", "1 = 1 + 0"),
        ("11111&heads=100", "1 = 0 + 1"),
        ("11000&heads=50", "10 = 6 + 4"),
    ]:
        page.goto(base + "#path=" + fragment)
        page.click("#goProof")
        assert page.inner_text("#vTitle") == expected
        page.click("#vNext")
        assert page.input_value("#stops") == "4"
        page.click("#vExit")
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(
            executable_path=os.getenv("CHROMIUM"),
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        )
        for width, height in [(390, 844), (1024, 720)]:
            tab = browser.new_page(
                viewport={"width": width, "height": height}, reduced_motion="reduce"
            )
            check(tab, os.getenv("MATHONAUT_URL", "http://127.0.0.1:8000/"))
            tab.close()
            print(f"Passed navigation at {width} × {height}", flush=True)
        tab = browser.new_page(reduced_motion="reduce")
        check_recovery(tab, os.getenv("MATHONAUT_URL", "http://127.0.0.1:8000/"))
        print("Passed fallback, retry and boundary path checks")
        browser.close()
