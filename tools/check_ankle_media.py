"""Check ankle touch gestures and offline media; run with chrome or webkit.

Requires Playwright and a local server at http://127.0.0.1:3100.
Chrome checks touch input through CDP; both engines check offline playback.
"""
import sys
from datetime import date, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

engine = sys.argv[1]
out = Path("/tmp/xbook-ankle-check")
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome") if engine == "chrome" else pw.webkit.launch()
    context = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True,
                                  is_mobile=True, reduced_motion="reduce")
    page = context.new_page()
    page.goto("http://127.0.0.1:3100/ankle/")
    page.locator("#surgery-date").fill((date.today() + timedelta(days=7)).isoformat())
    page.locator("#date-form button").click()
    expect(page.locator("#tab-preop")).to_have_attribute("aria-selected", "true")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    if engine == "chrome":
        cdp = context.new_cdp_session(page)
        def drag(start, end):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": start[0], "y": start[1]}]})
            for i in range(1, 11):
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{
                    "x": start[0] + (end[0] - start[0]) * i / 10,
                    "y": start[1] + (end[1] - start[1]) * i / 10}]})
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        paragraph = page.locator("#basic-media > figure:visible .media-copy p")
        paragraph.scroll_into_view_if_needed()
        rect = paragraph.bounding_box()
        y = rect["y"] + rect["height"] / 2
        drag((290, y), (90, y))
        expect(page.locator("#ankle-pager output")).to_have_text("2 / 5")
        paragraph.scroll_into_view_if_needed()
        rect = paragraph.bounding_box()
        y = min(700, rect["y"] + rect["height"] - 10)
        before = page.evaluate("scrollY")
        drag((180, y), (180, y - 160))
        assert page.evaluate("scrollY") > before
        expect(page.locator("#ankle-pager output")).to_have_text("2 / 5")
        video = page.locator("#basic-media > figure:visible video")
        video.scroll_into_view_if_needed()
        rect = video.bounding_box()
        drag((290, rect["y"] + 40), (90, rect["y"] + 40))
        expect(page.locator("#ankle-pager output")).to_have_text("2 / 5")
        page.locator("[data-prev]").click()
        expect(page.locator("#ankle-pager output")).to_have_text("1 / 5")
        print("Touch: horizontal paging, vertical scroll, video isolation and button alternative passed", flush=True)

    video = page.locator("#basic-media > figure:visible video")
    video.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('#basic-media video').readyState >= 2")
    media_url = video.evaluate("v => v.currentSrc")
    page.wait_for_function("""async () => {
      const req = indexedDB.open('xbook-offline:' + location.origin + '/');
      const db = await new Promise((ok,fail) => {req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)});
      const rows = await new Promise((ok,fail) => {
        const r=db.transaction('index').objectStore('index').getAll();
        r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error);
      }); db.close();
      return rows.some(r=>r.key==='resources/media/1视频髋关节前屈.mp4')
        && ['ankle/index.html','app.js','styles.css'].every(key=>rows.some(r=>r.key===key));
    }""", timeout=30000)
    context.set_offline(True)
    page.reload()
    expect(page.locator("#hero-title")).to_have_text("踝关节康复")
    expect(page.locator("#tab-preop")).to_have_attribute("aria-selected", "true")
    page.locator("#text-size").select_option("1.5")
    expect(page.locator("#text-size")).to_have_value("1.5")
    result = page.evaluate("""async url => {
      const r=await fetch(url,{headers:{Range:'bytes=0-1023'}});
      return [r.status,(await r.arrayBuffer()).byteLength];
    }""", media_url)
    assert result == [206, 1024], result
    page.locator("#basic-media > figure:visible video").scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('#basic-media video').currentTime > 0")
    page.locator("#text-size").select_option("1")
    page.locator("#basic-media > figure:visible h4").scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('#basic-media video').readyState >= 2")
    page.screenshot(path=str(out / f"{engine}-offline-video.png"))
    page.locator("#text-size").select_option("1.25")
    page.locator(".header .brand").click()
    page.goto("http://127.0.0.1:3100/stroke/")
    expect(page.locator("#text-size")).to_have_value("1.25")
    page.goto("http://127.0.0.1:3100/ankle/")
    page.locator("#text-size").select_option("1")
    page.locator(".header .brand").scroll_into_view_if_needed()
    page.screenshot(path=str(out / f"{engine}-top.png"))
    print(engine, "offline refreshed page, confirmed date, new CSS, cached video playback/Range and shared text size passed", flush=True)
    browser.close()
