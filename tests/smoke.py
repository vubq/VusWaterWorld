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
    page.add_init_script("""{
      window.played = []
      const names = new WeakMap()
      const fetchBuffer = Response.prototype.arrayBuffer
      Response.prototype.arrayBuffer = async function() {
        const data = await fetchBuffer.call(this)
        if (!this.url.startsWith("data:")) names.set(data, this.url.split("/").pop().split("-")[0])
        return data
      }
      const decode = AudioContext.prototype.decodeAudioData
      AudioContext.prototype.decodeAudioData = async function(data) {
        const buffer = await decode.call(this, data)
        names.set(buffer, names.get(data))
        return buffer
      }
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function(...args) {
        window.played.push(names.get(this.buffer) || this.buffer.duration)
        return start.apply(this,args)
      }
    }""")
    page.goto(URL, wait_until="networkidle")
    page.wait_for_selector("#quest")
    page.wait_for_timeout(5200)
    print(w, h, page.locator("canvas").get_attribute("data-stats"),flush=True)
    # Each control must show a distinct sprite from the packed UI assets.
    def distinct_art(selector, count):
        sprites = page.locator(selector)
        expect(sprites).to_have_count(count)
        assert sprites.evaluate_all("""nodes => {
          const styles = nodes.map(node => getComputedStyle(node))
          return styles.every(s => s.backgroundImage !== "none" && parseFloat(s.width) > 0)
            && new Set(styles.map(s => s.backgroundPosition)).size === nodes.length
        }"""), selector

    distinct_art("nav .art", 5)
    distinct_art(".resources .art", 5)
    distinct_art(".portraits .portrait", 3)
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
    key("goals")
    expect(page.locator(".milestone.current")).to_contain_text("Vớt vật trôi nổi")
    key("close")
    key("build")
    expect(page.locator("header .scene-art-build")).to_be_visible()
    distinct_art(".plan .illustration .art", 4)
    expect(page.locator(".plan")).to_have_count(4)
    expect(page.locator(".plan").nth(1).get_by_role("button")).to_be_disabled()
    key("close")
    key("map")
    expect(page.locator(".destination").last.get_by_role("button")).to_be_disabled()
    key("spot2")
    expect(page.locator(".destination.inspected")).to_contain_text("Eo Thép")
    key("close")
    key("item4")
    expect(page.locator(".inspected")).to_contain_text("Nước ngọt")
    key("close")
    page.wait_for_function("window.played.length > 0")
    key("settings")
    slider = page.locator("#volume")
    expect(slider).to_have_value("60")
    slider.press("ArrowLeft")
    expect(page.locator("#volume-value")).to_have_text("55%")
    key("sound")
    expect(slider).to_be_disabled()
    expect(page.get_by_role("switch")).to_have_attribute("aria-checked","false")
    count = page.evaluate("window.played.length")
    key("close")
    key("settings")
    assert page.evaluate("window.played.length") == count
    expect(slider).to_have_value("55")
    key("sound")
    expect(page.get_by_role("switch")).to_have_attribute("aria-checked","true")
    key("close")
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
        page.wait_for_function("window.played.includes('water') && window.played.includes('hammer')")
        # A stale revision must not overwrite progress.
        endpoint = URL + "/api/world/" + page.evaluate("localStorage.getItem('ocean.save')")
        assert page.request.post(endpoint, data={"revision":0,"action":{"type":"restart"}}).status == 409
        for _ in range(17):
            res = page.request.post(endpoint,data={"revision":state["revision"],"action":{"type":"tick","steps":12}})
            assert res.ok
            state=res.json()
        page.reload(wait_until="networkidle")
        key("settings")
        expect(slider).to_have_value("55")
        key("close")
        key("science")
        key("tech2")
        expect(page.locator(".row").last).to_contain_text("Đã học")
        key("close")
        page.wait_for_function("window.played.includes('discover')")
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
