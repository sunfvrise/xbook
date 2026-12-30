"""Browser regression for the stroke reader. Requires Playwright + Chrome/WebKit.

Start the local HTTP server first. Run: python tools/check_reader.py chrome
Outputs screenshots to --output (defaults to /tmp/xbook-reader-check).
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("engine", choices=["chrome", "webkit"])
parser.add_argument("--url", default="http://127.0.0.1:3100")
parser.add_argument("--output", default="/tmp/xbook-reader-check")
args = parser.parse_args()
# WebKit caps pushState at 100 calls / 10 seconds. Hold clicks at a human cadence
# during exhaustive traversal; this also exercises a sustained pointer press.
click_delay = 150 if args.engine == "webkit" else 0
out = Path(args.output)
out.mkdir(parents=True, exist_ok=True)
counts = {"upper-limb": 68, "lower-limb": 44, "speech": 120, "mood": 68}

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome") if args.engine == "chrome" else pw.webkit.launch()
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True,
                              reduced_motion="reduce", service_workers="block")
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(args.url + "/stroke/")
    expect(page.locator(".position")).to_have_text("1 / 68")
    assert page.locator(".card:visible").count() == 1
    assert page.locator("input[type=search]").count() == 0
    page.screenshot(path=str(out / f"{args.engine}-standard.png"), full_page=True)
    default_size = page.locator(".card li").first.evaluate("el => parseFloat(getComputedStyle(el).fontSize)")

    # Layout and touch targets across narrow phones, tablets and desktop.
    for width in [320, 390, 768, 1280]:
        page.set_viewport_size({"width": width, "height": 844})
        for size in ["1", "1.25", "1.5", "2"]:
            page.locator("#text-size").select_option(size)
            for topic in counts:
                page.locator(f"#topics a[href='#{topic}']").click(delay=click_delay)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, size, topic)
            for control in page.locator("#topics a, .pager button, #text-size, .urgent a").all():
                box = control.bounding_box()
                assert box["height"] >= 48 and box["width"] >= 48, (width, size, box)
    page.set_viewport_size({"width": 320, "height": 844})
    page.locator("#topics a[href='#upper-limb']").click()
    enlarged = page.locator(".card li").first.evaluate("el => parseFloat(getComputedStyle(el).fontSize)")
    assert abs(enlarged - default_size * 2) < 0.1
    page.screenshot(path=str(out / f"{args.engine}-200-percent.png"), full_page=True)
    page.reload()
    expect(page.locator("#text-size")).to_have_value("2")

    # Every card remains reachable and uncut at the smallest width / largest font.
    titles = []
    for topic, count in counts.items():
        page.locator(f"#topics a[href='#{topic}']").click(delay=click_delay)
        for n in range(1, count + 1):
            try:
                expect(page.locator(".position")).to_have_text(f"{n} / {count}")
            except AssertionError:
                print("Navigation failure", topic, n, page.url, errors, flush=True)
                page.screenshot(path=str(out / f"{args.engine}-failure.png"))
                raise
            card = page.locator(".card:visible")
            assert card.count() == 1
            title = card.locator("h3").inner_text()
            titles.append(title)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (topic, n)
            overflow = card.evaluate("""el => [...el.querySelectorAll('p,li,h3,summary')]
              .filter(n => n.getClientRects().length && n.scrollWidth > n.clientWidth + 1)
              .map(n => n.textContent)""")
            assert not overflow, (topic, n, overflow)
            for link in card.locator("a[href^='#']").all():
                assert page.locator(link.get_attribute("href")).count() == 1
            if topic == "speech":
                assert card.locator("video").get_attribute("preload") == "none"
                assert card.locator(".note").is_visible()
            if n < count:
                page.locator("[data-next]").click(delay=click_delay)
        assert page.locator("[data-next]").is_disabled()
    assert len(titles) == 300 and len(set(titles)) == 300
    print(args.engine, "300 unique cards reachable; 64 layout combinations; 200% text, targets and sources OK")

    page.locator("#text-size").select_option("1")
    page.goto(args.url + "/stroke/#upper-limb/2")
    page.locator(".card h3").focus()
    page.keyboard.press("ArrowRight")
    expect(page.locator(".position")).to_have_text("3 / 68")
    page.locator("#text-size").focus()
    page.keyboard.press("ArrowLeft")
    expect(page.locator(".position")).to_have_text("3 / 68")
    page.locator(".card .ref a").first.click()
    assert page.locator(".sources").get_attribute("open") is not None
    page.go_back()
    expect(page.locator(".position")).to_have_text("3 / 68")
    page.goto(args.url + "/stroke/#speech/39")
    expect(page.locator(".card h3")).to_have_text("说清眼镜需要擦拭")
    page.locator(".card > details > summary").click()
    expect(page.locator(".card > details")).to_contain_text("眼镜上有个手印")
    assert not errors, errors
    ctx.close()

    # Fresh install: newly changed text and media must survive an offline reload.
    cache_ctx = browser.new_context(viewport={"width": 390, "height": 844})
    page = cache_ctx.new_page()
    page.goto(args.url + "/stroke/#speech/39")
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    page.wait_for_function("""async () => {
      const db = await new Promise((resolve,reject) => {
        const req = indexedDB.open('xbook-offline:' + location.origin + '/');
        req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
      });
      const rows = await new Promise((resolve,reject) => {
        const req = db.transaction('index').objectStore('index').getAll();
        req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
      });
      db.close();
      return ['mp4','m4a','vtt'].every(ext => rows.some(r => r.key === 'resources/speech/scene-015.'+ext));
    }""", timeout=30000)
    cache_ctx.set_offline(True)
    page.reload()
    expect(page.locator(".card h3")).to_have_text("说清眼镜需要擦拭")
    page.locator(".card > details > summary").click()
    expect(page.locator(".card > details")).to_contain_text("眼镜上有个手印")
    media = page.evaluate("""async () => {
      const r = await fetch('../resources/speech/scene-015.mp4', {headers:{Range:'bytes=0-1023'}});
      const vtt = await fetch('../resources/speech/scene-015.vtt').then(r => r.text());
      return {status:r.status, bytes:(await r.arrayBuffer()).byteLength, vtt};
    }""")
    assert media["status"] == 206 and media["bytes"] == 1024
    assert "眼镜上有个手印" in media["vtt"]
    print(args.engine, "keyboard, source return, corrected transcript, offline shell/media and Range OK")
    browser.close()
