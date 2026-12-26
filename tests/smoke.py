"""Exercise the release through *visible* same-canvas controls against one disposable local world per viewport.
Run via documented scratch guard; read-only paint geometry locates targets. Only pointer/keyboard activate them.
"""

from itertools import combinations
from pathlib import Path
from os import environ
from urllib.parse import urlsplit
import base64, math, sqlite3, subprocess, tempfile
from playwright.sync_api import sync_playwright

URL = environ.get("GAME_URL", "")
OUT = Path(environ.get("QA_OUT", tempfile.gettempdir()))
PROBE = "()=>window.__vusHud()"


def safe_target():
    # No public URL or a server using an arbitrary SQLite file: this test sends RESTART.
    u = urlsplit(URL)
    assert (
        u.scheme == "http"
        and u.hostname == "127.0.0.1"
        and u.port not in (None, 19091, 19092)
        and not u.path.strip("/")
    ), "set GAME_URL to a disposable loopback server"
    pid = int(environ["GAME_LOCAL_PROCESS"])
    env = dict(
        i.split("=", 1)
        for i in Path(f"/proc/{pid}/environ").read_bytes().decode().split(chr(0))
        if "=" in i
    )
    db = Path(env["GAME_DB"]).resolve()
    assert (
        env.get("GAME_ENV") == "local"
        and env.get("GAME_ADDR") == f"127.0.0.1:{u.port}"
        and db.is_relative_to(Path("/tmp"))
        and db.is_file()
    )
    listeners = subprocess.check_output(["ss", "-lnpt"]).decode().splitlines()
    assert any(
        env["GAME_ADDR"] in line and f"pid={pid}," in line for line in listeners
    ), "GAME_URL does not belong to the scratch PID"
    with sqlite3.connect(db.as_uri() + "?mode=ro", uri=True) as c:
        assert c.execute(
            "SELECT name FROM environment WHERE singleton=1"
        ).fetchone() == ("local",)
    return True


def color_bins(page, bounds):
    """Sample a PNG actually read from the browser compositor, not the UI description."""
    x, y, w, h = [bounds[k] for k in ("x", "y", "w", "h")]
    buf = page.screenshot(clip=dict(x=x, y=y, width=w, height=h))
    return page.evaluate(
        """async data=>{
      const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
      const bmp=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
      const ctx=new OffscreenCanvas(bmp.width,bmp.height).getContext('2d');
      ctx.drawImage(bmp,0,0);const a=ctx.getImageData(0,0,bmp.width,bmp.height).data,bins=new Set();
      let paper=0,ink=0;
      for(let i=0;i<a.length;i+=16){let [r,g,b]=[a[i],a[i+1],a[i+2]];
        bins.add((r>>4)*256+(g>>4)*16+(b>>4));if(r>180 && g>140 && b<g && r>b+25)paper++;if(r<80 && g<110 && b<125)ink++;}
      return [bins.size,paper,ink];}""",
        base64.b64encode(buf).decode(),
    )


class Driver:
    def __init__(self, b, w, h, t):
        self.w, self.h, self.t = w, h, t
        self.ctx = b.new_context(
            viewport=dict(width=w, height=h),
            has_touch=t,
            is_mobile=t,
            device_scale_factor=2 if t else 1,
        )
        self.p = p = self.ctx.new_page()
        self.errors = []
        self.posts = []
        p.on("pageerror", lambda e: self.errors.append(str(e)))
        p.on(
            "console",
            lambda m: self.errors.append(m.text) if m.type == "error" else None,
        )
        p.on(
            "request",
            lambda r: (
                self.posts.append(r.post_data_json["action"]["type"])
                if r.method == "POST" and "/api/world/" in r.url
                else None
            ),
        )
        p.set_default_timeout(4500)
        p.add_init_script("""window.__VUS_HUD_PROBE__=true;
          window.__played=[]; const names=new WeakMap();const arr=Response.prototype.arrayBuffer;
          Response.prototype.arrayBuffer=async function(){const a=await arr.call(this);if(!this.url.startsWith('data:'))names.set(a,this.url.split('/').pop().split('-')[0]);return a;};
          const decode=AudioContext.prototype.decodeAudioData;AudioContext.prototype.decodeAudioData=async function(a){const b=await decode.call(this,a);names.set(b,names.get(a));return b;};
          const go=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){window.__played.push(names.get(this.buffer)||this.buffer.duration);return go.apply(this,args);};
        """)
        p.goto(URL, wait_until="networkidle")
        self.ready()
        self.endpoint = (
            URL + "/api/world/" + p.evaluate("localStorage.getItem('ocean.save')")
        )

    def ready(self):
        self.p.wait_for_function("window.__vusHud?.()?.hits?.length>0")
        assert self.p.locator("canvas").count() == 1
        assert (
            self.p.locator(
                "body button,body input,body img,body svg,body nav,body article,body [data-key]"
            ).count()
            == 0
        ), "DOM gameplay controls or artwork present"
        self.p.evaluate("()=>document.fonts.ready.then(()=>true)")
        assert self.p.evaluate(
            """()=>document.fonts.check('700 18px "Signika Variable"','Ước')&&document.fonts.check('800 18px "Baloo 2 Variable"','Biển')"""
        )

    def hud(self):
        return self.p.evaluate(PROBE)

    def wait(self, expr, arg=None, timeout=5500):
        self.p.wait_for_function(
            "arg=>{const s=window.__vusHud();return (" + expr + ")}",
            arg=arg,
            timeout=timeout,
        )

    def snapshot(self):
        res = self.p.request.get(self.endpoint)
        assert res.ok
        return res.json()

    def pause(self):
        if self.hud()["speed"] != 0:
            self.key("speed0")
        self.wait("s.speed===0")

    def row(self, key):
        return next(r for r in self.hud()["page"]["rows"] if r.get("key") == key)

    def viewport_tap(self, x, y):
        if self.t:
            self.p.touchscreen.tap(x, y)
        else:
            self.p.mouse.click(x, y)

    def hit(self, k):
        # Navigate with the visible arrows. No access to rows on a hidden sheet.
        for button in ("next-page", "prev-page"):
            while True:
                s = self.hud()
                for h in reversed(s["hits"]):
                    if h["key"] == k and h.get("kind") != "shield":
                        x, y = h["x"] + h["w"] / 2, h["y"] + h["h"] / 2
                        top = next(r for r in reversed(s["hits"])
                                   if r["x"] <= x < r["x"] + r["w"]
                                   and r["y"] <= y < r["y"] + r["h"])
                        assert top["key"] == k and 0 <= x < self.w and 0 <= y < self.h
                        return h, x, y
                if not any(r["key"] == button and not r["disabled"] for r in s["hits"]):
                    break
                self.key(button)
                self.wait("s.sheet!==arg", s["sheet"])
                self.p.wait_for_timeout(210)
        raise AssertionError(f"unreachable control {k} in {self.hud()['panel']}")

    def swipe_page(self):
        a = self.hud()["sheetBody"]
        y = a["y"] + 22
        if self.t:
            c = self.ctx.new_cdp_session(self.p)
            for i in range(6):
                x = a["x"] + a["w"] * (0.75 - 0.1*i)
                c.send("Input.dispatchTouchEvent", {
                    "type": "touchMove" if i else "touchStart",
                    "touchPoints": [dict(x=x, y=y, id=1)]})
            c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            c.detach()
        else:
            self.p.keyboard.press("ArrowRight")

    def key(self, k):
        h, x, y = self.hit(k)
        assert not h.get("disabled"), k
        self.viewport_tap(x, y)
        self.p.wait_for_timeout(35)

    def close(self):
        self.key("close")
        self.wait("s.panel===''")

    def screen(self, name):
        self.p.screenshot(path=str(OUT / f"{name}-{self.w}.png"))

    def reload(self):
        self.p.reload(wait_until="networkidle")
        self.ready()

    def hold(self, k):
        _, x, y = self.hit(k)
        c = self.ctx.new_cdp_session(self.p)
        c.send(
            "Input.dispatchTouchEvent",
            {"type": "touchStart", "touchPoints": [dict(x=x, y=y, id=1)]},
        )
        self.p.wait_for_timeout(520)
        self.wait("s.hover===arg", k)
        c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        c.detach()
        self.wait("s.panel===''")

    def wait_audio(self, name):
        self.p.wait_for_function(
            "n=>window.__played.includes(n)", arg=name, timeout=6000
        )

    def finish(self):
        gl_error = self.p.evaluate(
            "()=>document.querySelector('canvas').getContext('webgl2').getError()"
        )
        assert gl_error == 0, ("WebGL error after HUD interaction", gl_error)
        assert not self.errors, self.errors
        self.ctx.close()


def check_layout(d):
    """Settled paint and interactive geometry must fit the visible game area."""
    hud = d.hud()
    for r in hud["regions"]:
        assert r["x"] >= 0 and r["y"] >= 0, r["id"]
        assert r["x"] + r["w"] <= d.w + 0.01, r["id"]
        assert r["y"] + r["h"] <= d.h + 0.01, r["id"]
    controls = [h for h in hud["hits"] if h["key"] and h.get("kind") != "shield"]
    for a, b in combinations(controls, 2):
        dx = min(a["x"] + a["w"], b["x"] + b["w"]) - max(a["x"], b["x"])
        dy = min(a["y"] + a["h"], b["y"] + b["h"]) - max(a["y"], b["y"])
        assert dx < 0.01 or dy < 0.01, (d.w, a["key"], b["key"])


def live_panel(d):
    # A real panel covers the right edge (or bottom on a phone). Check the
    # authoritative simulation and a patch of ocean away from all HUD surfaces.
    p = d.p
    d.key("speed3")
    d.key("team")
    d.wait("s.panel==='team' && s.speed===3")
    d.key("person1")
    d.wait("s.person===1")
    p.wait_for_timeout(260)
    check_layout(d)
    first = d.snapshot()["game"]["ticks"]
    ocean = dict(x=12, y=80, width=96, height=64)
    before = p.screenshot(clip=ocean)
    d.wait("s.g.ticks>=arg+2", first)
    assert d.snapshot()["game"]["ticks"] > first
    assert p.screenshot(clip=ocean) != before, "frozen ocean behind panel"
    assert d.hud()["person"] == 1 and d.hud()["panel"] == "team"
    d.pause()
    p.wait_for_timeout(320)
    stopped = d.snapshot()
    p.wait_for_timeout(1100)
    assert d.snapshot() == stopped and d.hud()["panel"] == "team"
    d.close()
    assert d.hud()["speed"] == 0 and not d.hud()["focus"]
    assert p.locator("canvas").evaluate("c => getComputedStyle(c).outlineStyle === 'none'")
    if not d.t:
        p.keyboard.press("Tab")
        assert d.hud()["focus"] == "speed0"
        d.key("bag")
        assert not d.hud()["focus"]
        p.keyboard.press("Tab")
        assert d.hud()["focus"] == "close"
        p.keyboard.press("Enter")
        d.wait("!s.panel")


def menus(d):
    d.pause()
    p = d.p
    regions = d.hud()["regions"]
    for region in ("cargo", "belt"):
        v = color_bins(p, next(r for r in regions if r["id"] == region))
        assert v[0] >= 12 and v[1] >= 5 and v[2] >= 5, (region, v)
    check_layout(d)
    d.screen("opening")
    initial = d.snapshot()["game"]
    assert len(initial["people"]) == 3
    for key, label in [
        ("build", "Xây dựng"),
        ("goals", "Nhiệm vụ"),
        ("map", "Hải đồ"),
        ("item4", "Kho đồ"),
        ("team", "Thành viên"),
        ("settings", "Cài đặt"),
        ("log", "Nhật ký"),
    ]:
        d.key(key)
        d.wait("s.page?.title===arg", label)
        assert d.hud()["focus"] == "" and d.hud()["speed"] == 0
        if key == "build":
            plans = [
                r
                for r in d.hud()["page"]["rows"]
                if r.get("key", "").startswith("place")
            ]
            assert (
                len(plans) == 4
                and not plans[0].get("disabled")
                and all(r.get("disabled") for r in plans[1:])
            )
            h, x, y = d.hit("place1")
            d.viewport_tap(x, y)
            assert d.hud()["panel"] == "build" and d.snapshot()["game"]["sites"] == []
            d.screen("build")
        elif key == "goals":
            assert any(
                r["title"] == "Vớt vật trôi nổi" and r.get("active")
                for r in d.hud()["page"]["rows"]
            )
        elif key == "map":
            assert d.row("zone2")["disabled"]
            d.key("spot2")
            assert d.row("spot2")["active"] and d.row("spot2")["title"] == "Eo Thép"
        elif key == "item4":
            assert (
                d.row("inspect4")["active"]
                and len(
                    [
                        r
                        for r in d.hud()["page"]["rows"]
                        if r.get("key", "").startswith("inspect")
                    ]
                )
                == 6
            )
            d.key("inspect0")
            assert d.row("inspect0")["active"]
        elif key == "team":
            d.key("person0")
            d.key("job4")
            d.wait("s.g.people[0].job===4")
            d.key("job2")
            d.wait("s.g.people[0].job===2")
            assert d.snapshot()["game"]["people"][0]["job"] == 2
        elif key == "settings":
            assert d.row("volume")["value"] == "60%"
            assert d.hud()["sheet"] == 0 and d.hud()["sheetCount"] >= 2
            assert not any(r["key"] == "restart" for r in d.hud()["hits"])
            p.wait_for_timeout(240)
            def header():
                return next(r for r in d.hud()["regions"] if r["id"] == "chart-sheet")

            anchored = header()
            first_height = d.hud()["sheetBody"]["h"]
            d.swipe_page()
            d.wait("s.sheet===1")
            assert header() == anchored
            assert d.hud()["sound"] and not any(r["key"]=="sound" for r in d.hud()["hits"])
            p.wait_for_timeout(230)
            check_layout(d)
            assert header() == anchored
            assert d.hud()["sheetBody"]["h"] != first_height
            d.key("prev-page")
            d.wait("s.sheet===0")
            p.wait_for_timeout(230)
            assert header() == anchored and d.hud()["sheetBody"]["h"] == first_height
            v, x, y = d.hit("volume")
            if d.t:
                d.viewport_tap(v["x"] + 0.55 * v["w"], y)
            else:
                p.mouse.move(v["x"] + 0.9 * v["w"], y)
                p.mouse.down()
                p.mouse.move(v["x"] + 0.55 * v["w"], y, steps=5)
                p.mouse.up()
            d.wait("s.volume===55 && s.sheet===0")
            d.key("sound")
            assert not d.hud()["sound"] and d.row("volume")["disabled"]
            d.close()
            plays = p.evaluate("window.__played.length")
            d.key("settings")
            assert p.evaluate("window.__played.length") == plays
            assert d.row("volume")["value"] == "55%"
            d.key("sound")
            assert d.hud()["sound"]
            # Pressing restart opens a confirmation, not a command; back out with no mutation.
            state = d.snapshot()
            d.key("restart")
            d.wait("s.panel==='restart'")
            assert d.snapshot() == state
            d.key("settings")
            d.wait("s.panel==='settings'")
        elif key == "log":
            assert any("Mưa" in r["title"] for r in d.hud()["page"]["rows"])
        d.close()
    d.key("plus")
    d.key("minus")
    before = d.hud()["angle"]
    d.key("rotate")
    d.wait("Math.abs(s.angle-arg)>0.1", before)
    d.key("reset")
    d.wait("Math.abs(s.angle)<.001")
    if d.t:
        d.hold("build")
    else:
        p.keyboard.press("Tab")
        p.keyboard.press("Tab")
        assert d.hud()["focus"]
        d.key("bag")
        p.keyboard.press("Tab")
        assert d.hud()["focus"] in d.hud()["tabKeys"]
        p.keyboard.press("Escape")
        d.wait("s.panel===''")
    assert d.snapshot()["game"]["collected"] == initial["collected"]
    assert not d.snapshot()["game"]["sites"]


def projected_cell(d, x, z):
    # Independent projection of an existing green placement marker for the default camera.
    w, h = d.w, d.h
    span = max(11.95, 7.98 * w / h) * (0.62 + 0.38 * min(w / h / 1.47, 1))
    wpx = w / max(span, 8.63)
    return w / 2 + wpx * (x * math.cos(0.59) - z * math.sin(0.59)), h / 2 + wpx * (
        (0.68 - 0.045) * 16 + (x * math.sin(0.59) + z * math.cos(0.59)) * 11.33
    ) / math.hypot(16, 11.33)


def construction(d, kind):
    prev = d.snapshot()["game"]
    d.key("build")
    d.key("place" + str(kind))
    d.wait("s.placing===arg", kind)
    d.p.wait_for_timeout(200)
    d.viewport_tap(*projected_cell(d, 3, 0))
    d.wait("s.g.sites.length===1 && s.site!==null")
    placed = d.snapshot()["game"]
    site = placed["sites"][0]
    assert (site["kind"], site["x"], site["z"], site["worker"]) == (kind, 3, 0, None)
    assert prev["stock"] == placed["stock"] and prev["buildings"] == placed["buildings"]
    d.key("staff0")
    d.wait("s.g.sites[0]?.worker===0")
    assert d.snapshot()["game"]["stock"] == prev["stock"]
    d.key("speed3")
    d.wait(
        "s.g.sites[0] && s.g.sites[0].work*100/s.g.sites[0].total>=25", timeout=18000
    )
    d.pause()
    partial = d.snapshot()["game"]
    site = partial["sites"][0]
    assert 0 < site["work"] < site["total"] and 0 < sum(site["spent"]) < sum(
        site["cost"]
    )
    assert (
        partial["stock"][:3]
        == [a - b for a, b in zip(prev["stock"][:3], site["spent"])]
        and partial["buildings"] == prev["buildings"]
    )
    if kind == 0:
        d.wait_audio("hammer")
        d.key("pause-work")
        d.wait("s.g.sites[0].worker===null")
        saved = d.snapshot()
        d.reload()
        d.pause()
        assert (
            d.snapshot()["game"]["sites"][0]["work"]
            == saved["game"]["sites"][0]["work"]
        )
        d.key("build")
        d.key("site" + str((site["x"] + 5) * 11 + site["z"] + 5))
        d.key("trash-work")
        d.wait("s.confirmSite")
        d.key("keep-work")
        d.wait("!s.confirmSite")
        d.key("staff0")
        d.wait("s.g.sites[0].worker===0")
    d.key("speed3")
    d.wait("s.g.sites.length===0", timeout=20000)
    d.pause()
    done = d.snapshot()["game"]
    assert done["stock"][:3] == [
        a - b for a, b in zip(prev["stock"][:3], site["cost"])
    ] and done["buildings"][-1] == [kind, 3, 0]


def advanced(d):
    # Start with actual world picks; no direct calls into the game controller.
    for i, (x, y) in enumerate([(570, 420), (699, 547), (864, 480)]):
        d.viewport_tap(x, y)
        d.wait("s.panel==='team' && s.person===arg", i)
        d.close()
    for i, xy in enumerate([(1227, 487), (158, 704), (1245, 292)]):
        d.viewport_tap(*xy)
        d.wait("s.g.collected===arg", i + 1)
    d.wait_audio("water")
    initial = d.snapshot()["game"]
    d.key("build")
    d.key("place0")
    d.p.wait_for_timeout(140)
    d.viewport_tap(*projected_cell(d, 3, 0))
    d.wait("s.g.sites.length===1 && s.site!==null")
    d.key("trash-work")
    d.wait("s.confirmSite")
    d.key("keep-work")
    d.wait("!s.confirmSite")
    assert len(d.snapshot()["game"]["sites"]) == 1
    d.key("trash-work")
    d.key("remove-work")
    d.wait("s.g.sites.length===0")
    cancelled = d.snapshot()["game"]
    assert (
        cancelled["stock"] == initial["stock"]
        and cancelled["buildings"] == initial["buildings"]
        and d.posts.count("cancel_build") == 1
    )
    construction(d, 0)
    construction(d, 1)
    state = d.snapshot()
    assert len(state["game"]["buildings"]) == 2
    assert (
        d.p.request.post(
            d.endpoint, data={"revision": 0, "action": {"type": "restart"}}
        ).status
        == 409
    )
    # Advance controlled time using the *same* public local simulation API, not game-state injection.
    for _ in range(17):
        res = d.p.request.post(
            d.endpoint,
            data=dict(revision=state["revision"], action=dict(type="tick", steps=12)),
        )
        assert res.ok
        state = res.json()
    d.reload()
    d.pause()
    assert d.hud()["volume"] == 55
    d.key("science")
    d.key("inspect2")
    d.key("tech2")
    d.wait("s.g.tech[2]")
    d.close()
    d.wait_audio("discover")
    d.key("map")
    d.key("zone1")
    d.wait("s.g.zone===1 && s.panel===''")
    assert d.snapshot()["game"]["zone"] == 1
    d.key("settings")
    d.key("restart")
    d.key("confirm")
    d.wait("s.g.buildings.length===0 && s.panel===''")
    assert d.snapshot()["game"]["buildings"] == [] and d.posts.count("restart") == 1


def recover(browser):
    # Conflict is generated by a legitimate second write to the same synthetic world.
    # Offline POST is intentionally blocked at the browser; neither case should lose the save.
    d = Driver(browser, 1050, 720, False)
    for kind in ("conflict", "offline"):
        d.pause()
        s0 = d.snapshot()
        d.key("team")
        if kind == "conflict":
            winner = d.p.request.post(
                d.endpoint,
                data=dict(
                    revision=s0["revision"], action=dict(type="assign", person=0, job=3)
                ),
            )
            assert winner.ok
        else:
            d.p.route(
                "**/api/world/*",
                lambda r: r.abort() if r.request.method == "POST" else r.continue_(),
            )
        # A stale/conflicted or undelivered job assignment cannot replace authoritative state.
        d.key("job4")
        d.wait("s.speed===0 && s.hits.some(h=>h.key==='retry')")
        text = d.hud()["notice"]
        assert ("gián đoạn" if kind == "conflict" else "Mất kết nối") in text
        before = d.snapshot()
        assert before["game"]["people"][0]["job"] != 4
        if kind == "offline":
            d.p.unroute("**/api/world/*")
        _, x, y = d.hit("retry")
        with d.p.expect_navigation(wait_until="networkidle"):
            d.viewport_tap(x, y)
        d.ready()
        d.pause()
        # Verify opaque save identity without ever writing the identifier to logs.
        new_id = d.p.evaluate("localStorage.getItem('ocean.save')")
        assert d.endpoint == URL + "/api/world/" + new_id
        after = d.snapshot()
        assert after["game"]["people"][0]["job"] == before["game"]["people"][0]["job"]
        assert after["revision"] >= before["revision"] and not d.hud()["notice"]
    errors = [s for s in d.errors if not ("409" in s or "net::ERR_FAILED" in s)]
    assert not errors, errors
    d.ctx.close()
    # WebGL unavailable cannot draw buttons to its own canvas. Show a real, focused retry instead.
    p = browser.new_page()
    p.add_init_script(
        """const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:orig.call(this,k,...a)}"""
    )
    p.goto(URL, wait_until="networkidle")
    retry = p.get_by_role("button", name="Thử lại")
    retry.wait_for()
    assert retry.evaluate("b=>document.activeElement===b")
    p.close()
    print(
        "PASS real 409, offline POST, same-save canvas retry and WebGL-unavailable recovery",
        flush=True,
    )


def main():
    safe_target()
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=environ.get("CHROME_PATH"),
            args=environ.get(
                "CHROME_FLAGS", "--enable-unsafe-swiftshader --use-angle=swiftshader"
            ).split(),
        )
        try:
            for w, h, t in [(1440, 900, False), (390, 844, True), (844, 390, True)]:
                d = Driver(browser, w, h, t)
                try:
                    live_panel(d)
                    menus(d)
                    if not t:
                        advanced(d)
                    else:
                        if h > w:
                            d.viewport_tap(298, 533)
                            d.wait("s.g.collected===1")
                            construction(d, 0)
                        d.reload()
                        d.pause()
                        assert d.snapshot()["game"]["people"][0]["job"] == 2
                    d.finish()
                    print(
                        f"PASS canvas pointer, state and visual gates {w}x{h}",
                        flush=True,
                    )
                except BaseException:
                    d.screen("failure")
                    print(
                        "failed view",
                        w,
                        h,
                        "panel",
                        d.hud()["panel"],
                        "paint keys",
                        [(q["id"], q["w"], q["h"]) for q in d.hud()["regions"]],
                        flush=True,
                    )
                    raise
            for w, h in [(320, 640), (667, 375)]:
                d = Driver(browser, w, h, True)
                try:
                    d.pause()
                    d.p.emulate_media(reduced_motion="reduce")
                    check_layout(d)
                    d.screen("compact-opening")
                    for h0 in d.hud()["hits"]:
                        if h0["key"]:
                            assert h0["w"] >= 44 and h0["h"] >= 44, (w, h0)
                    d.key("team")
                    d.key("job4")
                    d.wait("s.g.people[0].job===4")
                    d.key("job1")
                    d.wait("s.g.people[0].job===1")
                    check_layout(d)
                    d.screen("compact-team")
                    d.close()
                    d.key("settings")
                    d.key("restart")
                    d.key("settings")
                    d.close()
                    assert (
                        d.snapshot()["game"]["collected"] == 0
                        and not d.snapshot()["game"]["sites"]
                    )
                    d.finish()
                    print(
                        f"PASS narrow/touch page turns and 44px primary targets {w}x{h}",
                        flush=True,
                    )
                except BaseException:
                    d.screen("failure")
                    raise
            recover(browser)
            # Simulate offline bootstrap with no save mutation; user must get a reachable recovery path.
            p = browser.new_page()
            p.route("**/api/world/*", lambda r: r.abort())
            p.goto(URL)
            p.get_by_role("button", name="Thử lại").wait_for()
            p.unroute("**/api/world/*")
            p.get_by_role("button", name="Thử lại").click()
            p.wait_for_function("document.querySelector('canvas')?.dataset.stats")
            assert p.get_by_role("button", name="Thử lại").count() == 0
            p.close()
            print(
                "PASS boot error retry via keyboard-focusable recovery; no hidden gameplay DOM",
                flush=True,
            )
        finally:
            browser.close()


if __name__ == "__main__":
    main()
