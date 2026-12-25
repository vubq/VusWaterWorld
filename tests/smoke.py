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
    # Icon URLs and inline drawings must be visible and distinct at both pixel ratios.
    def distinct_art(selector, count):
        art = page.locator(selector)
        expect(art).to_have_count(count)
        assert art.evaluate_all("""async nodes => {
          const drawings = await Promise.all(nodes.map(async node => {
            const box = node.getBoundingClientRect()
            if (!box.width || !box.height) return null
            if (node instanceof SVGSVGElement && node.querySelector("path"))
              return node.innerHTML
            if (node instanceof HTMLImageElement) {
              await node.decode()
              const src = node.currentSrc
              if (node.naturalWidth && (src.startsWith("data:image/svg+xml") || src.endsWith(".svg")))
                return src
            }
            return null
          }))
          return drawings.every(Boolean) && new Set(drawings).size === nodes.length
        }"""), selector

    distinct_art("nav .art", 5)
    distinct_art(".resources .art", 5)
    distinct_art(".portraits .portrait", 3)
    distinct_art("#quest .art", 1)
    expect(page.locator("nav")).to_have_text("")
    expect(page.locator("#quest")).not_to_contain_text("Nhiệm vụ")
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
    distinct_art("header .scene-art-build", 1)
    distinct_art(".plan .illustration .art", 4)
    expect(page.locator(".plan")).to_have_count(4)
    expect(page.locator(".plan .stat")).to_have_count(4)
    expect(page.locator(".plan").nth(1).get_by_role("button")).to_be_disabled()
    key("close")
    key("map")
    expect(page.locator(".destination").last.get_by_role("button")).to_be_disabled()
    key("spot2")
    expect(page.locator(".destination.inspected")).to_contain_text("Eo Thép")
    key("close")
    key("item4")
    distinct_art(".inventory .art", 6)
    expect(page.locator('.inventory [data-key="inspect4"]')).to_have_attribute("aria-pressed", "true")
    expect(page.locator(".stock-detail")).to_contain_text("Nước ngọt")
    key("inspect0")
    expect(page.locator('.inventory [data-key="inspect0"]')).to_have_attribute("aria-pressed", "true")
    expect(page.locator(".stock-detail")).to_contain_text("Gỗ")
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
    distinct_art(".need .art", 3)
    expect(page.locator(".rank")).to_have_count(4)
    expect(page.locator(".rest .art")).to_have_count(1)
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
            previous = snapshot()["game"]
            key("build")
            key(f"place{kind}")
            page.wait_for_timeout(180)
            tap(1001,586)
            expect(page.locator("#placing")).to_be_hidden()
            expect(page.locator(".site-tag")).to_have_text("0%")
            placed = snapshot()["game"]
            assert placed["stock"] == previous["stock"]
            assert placed["buildings"] == previous["buildings"]
            assert placed["sites"][0]["worker"] is None
            key("staff0")
            expect(page.locator('[data-key="staff0"]')).to_have_attribute("aria-pressed","true")
            assert snapshot()["game"]["stock"] == previous["stock"]
            key("speed3")
            page.wait_for_function("parseInt(document.querySelector('.site-tag').textContent) >= 25")
            key("speed0")
            partial = snapshot()["game"]
            site = partial["sites"][0]
            assert site["worker"] == 0 and 0 < site["work"] < site["total"]
            assert 0 < sum(site["spent"]) < sum(site["cost"])
            assert partial["buildings"] == previous["buildings"]
            assert partial["stock"][:3] == [a-b for a,b in zip(previous["stock"][:3],site["spent"])]
            if not kind:
                page.wait_for_function("window.played.includes('water') && window.played.includes('hammer')")
                key("pause-work")
                expect(page.locator('[data-key="staff0"]')).to_be_enabled()
                page.reload(wait_until="networkidle")
                key("speed0")
                assert snapshot()["game"]["sites"][0]["work"] == site["work"]
                key("build")
                page.locator(".site-list button").first.click()
                key("staff0")
            key("speed3")
            expect(page.locator(".site-tag")).to_have_count(0,timeout=18000)
            key("speed0")
            completed = snapshot()["game"]
            assert completed["stock"][:3] == [a-b for a,b in zip(previous["stock"][:3],site["cost"])]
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
        key("settings")
        expect(slider).to_have_value("55")
        key("close")
        key("science")
        distinct_art(".tech-tree .art", 3)
        expect(page.locator(".research-detail")).to_contain_text("nước")
        key("inspect2")
        expect(page.locator('.tech-tree [data-key="inspect2"]')).to_have_attribute("aria-pressed", "true")
        expect(page.locator(".research-detail")).to_contain_text("Eo Thép")
        key("tech2")
        expect(page.locator(".research-detail")).to_contain_text("Đã học")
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
        before = page.locator("#needle").evaluate("node => node.style.transform")
        key("rotate")
        page.wait_for_function("initial => document.querySelector('#needle').style.transform !== initial", arg=before)
        key("reset")
        nav_build = page.locator('nav [data-key="build"]')
        nav_build.dispatch_event("pointerdown", {"isPrimary": True, "pointerType": "touch", "clientX": 10, "clientY": 10})
        page.wait_for_timeout(460)
        expect(nav_build).to_have_class("plank hint")
        nav_build.dispatch_event("pointerup", {"isPrimary": True, "pointerType": "touch"})
        expect(nav_build).to_have_class("plank")
        nav_build.dispatch_event("click", {"detail": 1})
        expect(page.locator("#veil")).to_be_hidden()
        key("bag")
        expect(page.locator(".inventory .item")).to_have_count(6)
        key("inspect3")
        expect(page.locator(".stock-detail")).to_contain_text("Thức ăn")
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
