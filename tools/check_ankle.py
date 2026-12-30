"""Check ankle reader using real browser interactions. Run with chrome or webkit.

Requires Playwright and a local server at http://127.0.0.1:3100.
"""
import json
import sys
from datetime import date, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

engine = sys.argv[1] if len(sys.argv) > 1 else "chrome"
out = Path("/tmp/xbook-ankle-check")
out.mkdir(exist_ok=True)
stages = ["preop", "protect", "restore", "balance", "late", "sport", "competition"]

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome") if engine == "chrome" else pw.webkit.launch()
    ctx = browser.new_context(viewport={"width": 390, "height": 844},
                              has_touch=True, reduced_motion="reduce", service_workers="block")
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto("http://127.0.0.1:3100/ankle/")
    expect(page.locator("#date-dialog")).to_be_visible()
    page.locator("#close-date").click()
    page.locator("#tab-preop").click()
    expect(page.locator("#ankle-pager output")).to_have_text("1 / 5")
    page.locator("[data-next]").click()
    expect(page.locator("#ankle-pager output")).to_have_text("2 / 5")
    page.locator("#tab-protect").click()
    expect(page.locator("#ankle-pager output")).to_have_text("1 / 6")
    page.locator("#tab-preop").click()
    expect(page.locator("#ankle-pager output")).to_have_text("2 / 5")
    page.locator("#basic-media > figure:visible h4").focus()
    page.keyboard.press("ArrowRight")
    expect(page.locator("#ankle-pager output")).to_have_text("3 / 5")

    # All date boundaries, cancellation and persisted confirmed values.
    for days, stage in [(-3, "preop"), (0, "protect"), (13, "protect"), (14, "restore"),
                        (41, "restore"), (42, "balance"), (55, "balance"), (56, "late"),
                        (83, "late"), (84, "sport"), (111, "sport"), (112, "competition")]:
        page.locator("#edit-date").click()
        value = (date.today() - timedelta(days=days)).isoformat()
        page.locator("#surgery-date").fill(value)
        page.locator("#date-form button").click()
        expect(page.locator(f"#tab-{stage}")).to_have_attribute("aria-selected", "true")
    page.locator("#edit-date").click()
    page.locator("#surgery-date").fill(date.today().isoformat())
    page.keyboard.press("Escape")
    page.reload()
    expect(page.locator("#date-dialog")).not_to_be_visible()
    expect(page.locator("#tab-competition")).to_have_attribute("aria-selected", "true")
    assert page.evaluate("localStorage.getItem('ankle-rehab-start-date')") == value
    page.locator("#tab-restore").click()
    page.locator("[data-exercise='sensory']").click()
    expect(page.locator("#exercise-dialog")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("[data-exercise='sensory']")).to_be_focused()
    page.locator("#recommended-stage").click()
    expect(page.locator("#tab-competition")).to_have_attribute("aria-selected", "true")

    # Every stage at each viewport/text size, including expanded goals.
    default_size = None
    for width in [320, 390, 768, 1280]:
        page.set_viewport_size({"width": width, "height": 844})
        for size in ["1", "1.25", "1.5", "2"]:
            page.locator("#text-size").select_option(size)
            for stage in stages:
                page.locator(f"#tab-{stage}").click()
                page.locator(".stage-goals summary").click()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, size, stage)
                clipped = page.locator("main").evaluate("""el => [...el.querySelectorAll('p,li,h1,h2,h3,h4,summary')]
                  .filter(n => n.getClientRects().length && n.scrollWidth > n.clientWidth + 1)
                  .map(n => n.textContent)""")
                assert not clipped, (width, size, stage, clipped)
            page.locator("#tab-restore").click()
            font = page.locator(".steps li").first.evaluate("el => parseFloat(getComputedStyle(el).fontSize)")
            if default_size is None:
                default_size = font
            assert abs(font - default_size * float(size)) < .1
            for control in page.locator("#text-size, #edit-date, .section-nav a, .stage-tabs button, #ankle-pager button").all():
                box = control.bounding_box()
                assert box["height"] >= 48 and box["width"] >= 48, box
    page.set_viewport_size({"width": 320, "height": 844})
    page.locator("#text-size").select_option("2")
    page.locator("[data-exercise='sensory']").click()
    assert page.locator("#exercise-dialog").evaluate("el => el.scrollWidth <= el.clientWidth")
    page.keyboard.press("Escape")
    page.locator("#featured-exercises").scroll_into_view_if_needed()
    page.screenshot(path=str(out / f"{engine}-200-percent.png"))
    page.reload()
    expect(page.locator("#text-size")).to_have_value("2")

    # Date editor also reflows at the narrowest, largest size.
    page.locator("#edit-date").click()
    assert page.locator("#date-dialog").evaluate("el => el.scrollWidth <= el.clientWidth")
    page.keyboard.press("Escape")
    page.locator("#text-size").select_option("1")
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#tab-preop").click()
    page.locator("#stage-panel").scroll_into_view_if_needed()
    page.screenshot(path=str(out / f"{engine}-stage.png"))
    page.locator("#basic-media > figure:visible").scroll_into_view_if_needed()
    video = page.locator("#basic-media > figure:visible video").element_handle()
    page.wait_for_function("!![...document.querySelectorAll('#basic-media video')].find(v => !v.paused && v.currentTime > 0)")
    page.locator("[data-next]").click()
    assert video.evaluate("v => v.paused")
    assert page.locator("#basic-media > figure:visible").count() == 1
    page.screenshot(path=str(out / f"{engine}-practice.png"))
    page.locator("#tab-balance").click()
    page.locator("#featured-exercises").scroll_into_view_if_needed()
    page.screenshot(path=str(out / f"{engine}-balance.png"))
    page.locator("#edit-date").scroll_into_view_if_needed()
    page.keyboard.press("Control+Home" if sys.platform != "darwin" else "Meta+Home")
    page.locator("#hero-title").scroll_into_view_if_needed()
    page.screenshot(path=str(out / f"{engine}-overview.png"))
    assert not errors, errors
    result = {"engine": engine, "layouts": 112, "date_boundaries": 12,
              "date_cancel_persistence": True, "stage_card_memory": True,
              "keyboard_dialog_focus": True, "font_200_percent": True,
              "video_pause_on_turn": True, "page_errors": errors}
    (out / f"{engine}.json").write_text(json.dumps(result, indent=2))
    print(json.dumps(result))
    browser.close()
