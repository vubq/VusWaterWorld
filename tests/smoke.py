"""Run against a disposable local server. Creates a new isolated save per viewport."""
from os import environ
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright, expect

URL = environ.get("GAME_URL", "http://127.0.0.1:3111")
OUT = Path(tempfile.gettempdir())


def run(browser, w, h, touch=False):
    page = browser.new_page(viewport={"width": w, "height": h}, has_touch=touch,
                            is_mobile=touch, device_scale_factor=2 if touch else 1)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.set_default_timeout(6000)
    page.goto(URL, wait_until="networkidle")
    page.wait_for_selector("#quest")
    page.wait_for_timeout(5200)
    print(w, h, page.locator("canvas").get_attribute("data-stats"),flush=True)
    page.screenshot(path=OUT / f"ocean-{w}.png")

    def key(name):
        button = page.locator(f'[data-key="{name}"]').last
        if touch:
            button.tap()
        else:
            button.click()

    def tap(x,y):
        if touch:
            page.touchscreen.tap(x,y)
        else:
            page.mouse.click(x,y)

    def snapshot():
        endpoint = URL + "/api/world/" + page.evaluate("localStorage.getItem('ocean.save')")
        return page.request.get(endpoint).json()

    key("speed0")
    key("team")
    key("person0")
    key("job2")
    expect(page.locator('[data-key="job2"]')).to_have_class("job selected")
    key("close")
    key("log")
    expect(page.locator(".entry").first).to_contain_text("Mưa")
    key("close")
    if not touch:
        # Select each character on the deck with the original isometric camera.
        for i, (x, y) in enumerate([(570,420), (699,547), (864,480)]):
            tap(x,y)
            expect(page.locator(f'.tabs [data-key="person{i}"]')).to_have_class("selected")
            key("close")
        for i, (x,y) in enumerate([(1227,487),(158,704),(1245,292)]):
            tap(x,y)
            expect(page.locator("#quest")).to_contain_text([ "1/3","2/3","Mở rộng"][i])
        for kind in range(2):
            key("build")
            key(f"place{kind}")
            page.wait_for_timeout(180)
            tap(1001,586)
            expect(page.locator("#placing")).to_be_hidden()
        state = snapshot()
        assert len(state["game"]["buildings"]) == 2
        assert state["game"]["people"][0]["job"] == 2
        # A stale revision must not overwrite progress.
        endpoint = URL + "/api/world/" + page.evaluate("localStorage.getItem('ocean.save')")
        assert page.request.post(endpoint, data={"revision":0,"action":{"type":"restart"}}).status == 409
        for _ in range(17):
            res = page.request.post(endpoint,data={"revision":state["revision"],"action":{"type":"tick","steps":12}})
            assert res.ok
            state=res.json()
        page.reload(wait_until="networkidle")
        key("science")
        key("tech2")
        expect(page.locator(".row").last).to_contain_text("Đã học")
        key("close")
        key("map")
        key("zone1")
        expect(page.locator("#veil")).to_be_hidden()
        assert snapshot()["game"]["zone"] == 1
        key("settings")
        key("restart")
        key("confirm")
        expect(page.locator("#veil")).to_be_hidden()
        assert snapshot()["game"]["buildings"] == []
    else:
        if h > w:
            tap(298,533)
            expect(page.locator("#quest")).to_contain_text("1/3")
        key("plus")
        key("minus")
        key("rotate")
        key("reset")
        key("bag")
        expect(page.locator(".row")).to_have_count(6)
        key("close")
        page.reload(wait_until="networkidle")
        assert snapshot()["game"]["people"][0]["job"] == 2
    assert not errors, errors
    page.close()


with sync_playwright() as pw:
    args = environ.get("CHROME_FLAGS","--enable-unsafe-swiftshader --use-angle=swiftshader")
    chrome = pw.chromium.launch(executable_path=environ.get("CHROME_PATH"),args=args.split())
    try:
        run(chrome,1440,900)
        run(chrome,390,844,True)
        run(chrome,844,390,True)
    finally:
        for page in chrome.contexts:
            for tab in page.pages:
                tab.screenshot(path=OUT / "ocean-failure.png")
        chrome.close()
