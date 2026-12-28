"""Exercise the release through *visible* same-canvas controls against one disposable local world per viewport.
Run via documented scratch guard; read-only paint geometry locates targets. Only pointer/keyboard activate them.
"""

from itertools import combinations
from pathlib import Path
from os import environ
from urllib.parse import urlsplit
import base64, math, secrets, hashlib, subprocess, tempfile
from playwright.sync_api import sync_playwright

URL = environ.get("GAME_URL", "")
OUT = Path(environ.get("QA_OUT", tempfile.gettempdir()))
PROBE = "()=>window.__vusHud()"


def safe_target():
    # No public URL or a server using an arbitrary database: this test sends RESTART.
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
    db = Path(env["GAME_PG_SOCKET"]).resolve()
    assert (
        env.get("GAME_ENV") == "local"
        and env.get("GAME_ADDR") == f"127.0.0.1:{u.port}"
        and db.is_relative_to(Path("/tmp"))
        and db == Path(environ["GAME_PG_SOCKET"])
        and (db / ".s.PGSQL.5432").is_socket()
    )
    listeners = subprocess.check_output(["ss", "-lnpt"]).decode().splitlines()
    assert any(
        env["GAME_ADDR"] in line and f"pid={pid}," in line for line in listeners
    ), "GAME_URL does not belong to the scratch PID"
    assert sql("SELECT name FROM environment WHERE singleton") == "local"
    return True


def sql(query):
    return subprocess.run(
        [
            "psql",
            "-XqAt",
            "-v",
            "ON_ERROR_STOP=1",
            "-h",
            environ["GAME_PG_SOCKET"],
            "-d",
            "vuswaterworld-local",
        ],
        check=True,
        text=True,
        input=query,
        stdout=subprocess.PIPE,
    ).stdout.strip()


def account():
    raw = secrets.token_bytes(16)
    digest = hashlib.sha256(raw).hexdigest()
    sql(f"INSERT INTO accounts(code_hash) VALUES(decode('{digest}','hex'))")
    return raw.hex()


def enter(page, code=None):
    if code:
        page.fill("#access", code)
    page.click("#play", timeout=10000)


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
                if r.method == "POST" and "/api/world" in r.url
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
        self.p.fill("#access", account())
        self.ready()
        self.endpoint = URL + "/api/world"
        self.headers = {
            "X-VWW-Session": p.request.get(URL + "/api/session").json()["binding"]
        }

    def ready(self):
        enter(self.p)
        self.p.wait_for_selector("#embark", state="detached", timeout=15000)
        assert self.p.title() == "Thế giới nước vô tận của Vũ"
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
        res = self.p.request.get(self.endpoint, headers=self.headers)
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
                        top = next(
                            r
                            for r in reversed(s["hits"])
                            if r["x"] <= x < r["x"] + r["w"]
                            and r["y"] <= y < r["y"] + r["h"]
                        )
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
                x = a["x"] + a["w"] * (0.75 - 0.1 * i)
                c.send(
                    "Input.dispatchTouchEvent",
                    {
                        "type": "touchMove" if i else "touchStart",
                        "touchPoints": [dict(x=x, y=y, id=1)],
                    },
                )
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

    def drag_turn(self):
        y = self.h * 0.52
        x0, x1 = self.w * 0.62, self.w * 0.34
        if self.t:
            c = self.ctx.new_cdp_session(self.p)
            for i in range(6):
                x = x0 + (x1 - x0) * (i / 5)
                c.send(
                    "Input.dispatchTouchEvent",
                    {
                        "type": "touchMove" if i else "touchStart",
                        "touchPoints": [dict(x=x, y=y, id=1)],
                    },
                )
            c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            c.detach()
        else:
            self.p.mouse.move(x0, y)
            self.p.mouse.down()
            self.p.mouse.move(x1, y, steps=6)
            self.p.mouse.up()

    def zoom_out(self):
        cx, cy = self.w * 0.5, self.h * 0.5
        if self.t:
            c = self.ctx.new_cdp_session(self.p)
            for i in range(6):
                dx = 110 - 15 * i
                c.send(
                    "Input.dispatchTouchEvent",
                    {
                        "type": "touchMove" if i else "touchStart",
                        "touchPoints": [
                            dict(x=cx - dx, y=cy, id=1),
                            dict(x=cx + dx, y=cy, id=2),
                        ],
                    },
                )
            c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            c.detach()
        else:
            self.p.mouse.move(cx, cy)
            self.p.mouse.wheel(0, 420)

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
    d.pause()
    if not d.t:
        # Pick a character directly in the initial scene before the crew moves.
        x, y = projected_cell(d, -1, 1)
        d.viewport_tap(x, y - 34)
        d.wait("s.selectedNpc===0 && !s.panel")
        d.key("info")
        d.wait("s.panel==='character' && s.person===0")
        d.close()
    d.key("speed3")
    d.key("team")
    d.wait("s.panel==='team' && s.speed===3")
    d.key("person1")
    d.wait("s.person===1 && s.panel==='character'")
    p.wait_for_timeout(260)
    check_layout(d)
    first = d.snapshot()["game"]["ticks"]
    ocean = dict(x=12, y=80, width=96, height=64)
    before = p.screenshot(clip=ocean)
    d.wait("s.g.ticks>=arg+2", first)
    assert d.snapshot()["game"]["ticks"] > first
    assert p.screenshot(clip=ocean) != before, "frozen ocean behind panel"
    assert d.hud()["person"] == 1 and d.hud()["panel"] == "character"
    d.pause()
    p.wait_for_timeout(320)
    stopped = d.snapshot()
    p.wait_for_timeout(1100)
    assert d.snapshot() == stopped and d.hud()["panel"] == "character"
    d.close()
    assert d.hud()["speed"] == 0 and not d.hud()["focus"]
    assert p.locator("canvas").evaluate(
        "c => getComputedStyle(c).outlineStyle === 'none'"
    )
    if not d.t:
        p.keyboard.press("Tab")
        assert d.hud()["focus"] == "speed0"
        d.key("bag")
        assert not d.hud()["focus"]
        p.keyboard.press("Tab")
        assert d.hud()["focus"] == "close"
        p.keyboard.press("Tab")
        d.wait("s.focus==='inspect0'")
        p.keyboard.press("Enter")
        d.wait("s.focus==='dismiss' && s.layers.length===1")
        p.keyboard.press("Escape")
        d.wait("s.focus==='inspect0' && s.panel==='bag'")
        p.keyboard.press("Escape")
        d.wait("!s.panel")


def menus(d):
    d.pause()
    p = d.p
    regions = d.hud()["regions"]
    for region in ("cargo", "belt"):
        v = color_bins(p, next(r for r in regions if r["id"] == region))
        assert v[0] >= 12 and v[1] >= 5 and v[2] >= 5, (region, v)
    removed_hits = {
        "goals",
        "log",
        "rotate",
        "plus",
        "minus",
        "person0",
        "person1",
        "person2",
    }
    assert not any(h["key"] in removed_hits for h in d.hud()["hits"])
    assert not any(r["id"] in {"objective", "camera-bar", "crew0"} for r in regions)
    check_layout(d)
    d.screen("opening")
    initial = d.snapshot()["game"]
    assert len(initial["people"]) == 3
    for key, label in [
        ("build", "Xây dựng"),
        ("region", "Vùng biển"),
        ("item4", "Kho đồ"),
        ("team", "Thành viên"),
        ("settings", "Cài đặt"),
    ]:
        d.key(key)
        d.wait("s.page?.title===arg", label)
        assert d.hud()["focus"] == "" and d.hud()["speed"] == 0
        if key == "build":
            plans = [
                r
                for r in d.hud()["page"]["rows"]
                if r.get("key", "").startswith("plan")
            ]
            assert len(plans) == 9 and [r["icon"] for r in plans] == [
                "floor",
                "storage",
                "crafting",
                "still", "rod", "stove", "split", "scoop", "tent",
            ]
            assert all(r["layout"] == "build-grid" and "chips" not in r for r in plans)
            assert not any(h["key"].startswith("place") for h in d.hud()["hits"])
            p.wait_for_timeout(230)
            d.screen("build")
            for group, expected in [("device", ["plan5", "plan6", "plan7", "plan8", "plan9", "plan10"]), ("decor", []), ("structure", ["plan0", "plan4", "plan11"])]:
                d.key("filter-" + group)
                d.wait("s.sheet===0 && JSON.stringify(s.hits.filter(h=>h.key.startsWith('plan')).map(h=>h.key))===JSON.stringify(arg)", expected)
                check_layout(d)
                tabs = [h for h in d.hud()["hits"] if h["key"].startswith("filter-")]
                assert len(tabs) == 5 and all(min(t["w"],t["h"])>=44 for t in tabs)
                d.screen("build-"+group)
            d.key("plan4")
            d.wait(
                "s.layers[0]?.kind==='build' && s.layers[0]?.building===4 && s.placing===-1"
            )
            d.wait("s.hits.some(h=>h.key==='place4' && !h.disabled)")
            check_layout(d)
            p.wait_for_timeout(150)
            d.screen("plan-storage")
            p.keyboard.press("Escape")
            d.wait("s.panel==='build' && !s.layers.length && s.placing===-1")
            assert not any(h["key"]=="plan5" for h in d.hud()["hits"])
            d.key("plan0")
            d.wait("s.layers[0]?.kind==='build' && s.placing===-1")
            assert not any(h["key"] == "plan0" for h in d.hud()["hits"])
            d.wait("s.hits.some(h=>h.key==='place0' && !h.disabled)")
            check_layout(d)
            p.wait_for_timeout(150)
            d.screen("plan")
            p.keyboard.press("Escape")
            d.wait("s.panel==='build' && !s.layers.length && s.placing===-1")
            d.key("filter-all")
            d.wait("s.hits.some(h=>h.key==='plan6')")
            assert d.snapshot()["game"] == initial
        elif key == "region":
            rows = d.hud()["page"]["rows"]
            assert rows[0]["title"] == "Biển Lặng"
            assert [r["key"] for r in rows if r.get("key")] == [
                "regionItem" + str(j) for j in [0, 1, 2, 3, 4, 5, 6, 8, 10, 16, 17, 18, 19, 20]
            ]
            assert not any(r.get("value") or r.get("active") for r in rows)
            assert "leg" not in initial["voyage"]
            assert "drift_weights" not in d.snapshot()
            check_layout(d)
            p.wait_for_timeout(250)
            d.screen("region")
            d.key("regionItem6")
            d.wait("s.layers[0]?.source==='region' && s.layers[0].item===6")
            d.screen("region-item")
            d.key("dismiss")
            d.wait("s.panel==='region' && !s.layers.length")
            assert d.snapshot()["game"] == initial
        elif key == "item4":
            d.wait("s.layers[0]?.item===4 && s.layers[0].source==='stock'")
            assert not any(h["key"].startswith("inspect") for h in d.hud()["hits"])
            check_layout(d)
            d.key("dismiss")
            d.wait("!s.layers.length && s.panel==='bag'")
            cells = d.hud()["page"]["rows"]
            assert len(cells) == 50 and all(r["layout"] == "bag-grid" for r in cells)
            assert d.hud()["sheetCount"] >= 2
            assert sum(bool(r.get("key")) for r in cells) == sum(
                (n + 98) // 99 for n in initial["stock"] + initial["extra"]
            )
            assert all(not r.get("key") or 0 < int(r["value"]) <= 99 for r in cells)
            check_layout(d)
            d.screen("bag")
            d.key("next-page")
            d.wait("s.sheet===1")
            p.wait_for_timeout(220)
            check_layout(d)
            d.key("prev-page")
            d.wait("s.sheet===0")
            p.wait_for_timeout(220)
            d.key("inspect0")
            d.wait("s.layers[0]?.item===0")
            d.screen("item")
            d.key("edit-rule")
            d.wait("s.layers[1]?.kind==='rule'")
            d.key("mode-limit")
            d.key("delta10")
            d.wait("s.layers[1].amount===25")
            check_layout(d)
            d.screen("limit")
            p.keyboard.press("Escape")
            d.wait("s.layers.length===1 && s.g.collection[0].mode==='auto'")
            d.key("dismiss")
            d.key("policies")
            d.wait("s.layers[0]?.kind==='policies'")
            check_layout(d)
            assert sum(h["key"].startswith("policy") for h in d.hud()["hits"]) == 16
            d.screen("policies")
            d.key("policy5")
            d.key("mode-reserve")
            d.key("save-rule")
            d.wait(
                "s.g.collection[5].mode==='reserve' && s.g.collection[5].amount===15"
            )
            d.key("mode-auto")
            d.key("save-rule")
            d.wait("s.g.collection[5].mode==='auto'")
            d.key("dismiss")
            p.keyboard.press("Escape")
            d.wait("!s.layers.length && s.panel==='bag'")
        elif key == "team":
            d.key("person0")
            d.wait("s.panel==='character' && s.characterTab==='stats'")
            d.p.wait_for_timeout(260)
            check_layout(d)
            d.screen("character")
            assert len([h for h in d.hud()["hits"] if h["key"].startswith("slot")]) == 5
            d.key("spin")
            assert all(
                h["disabled"] for h in d.hud()["hits"] if h["key"].startswith("slot")
            )
            _, sx, sy = d.hit("slot4")
            d.viewport_tap(sx, sy)
            assert d.hud()["characterTab"] == "stats" and not d.hud()["layers"]
            for tab in ("pocket", "social", "skills"):
                d.key(tab)
                d.wait("s.characterTab===arg", tab)
                check_layout(d)
            assert [
                h["key"]
                for h in d.hud()["hits"]
                if h["key"].startswith("skill") and h["key"] != "skills"
            ] == ["skill0", "skill4", "skill5", "skill6"]
            d.key("jobs")
            d.wait("s.layers[0]?.kind==='jobs'")
            check_layout(d)
            d.key("priority-0-0")
            d.wait("s.g.people[0].priorities[0]===0")
            d.key("schedule2")
            d.wait("s.g.people[0].shift===2")
            d.screen("jobs")
            d.key("schedule0")
            d.wait("s.g.people[0].shift===0")
            d.key("dismiss")
            d.wait("!s.layers.length && s.characterTab==='skills'")
            d.key("skill0")
            d.key("job0")
            d.wait("s.g.people[0].job===0")
            d.key("back")
            d.wait("s.panel==='team'")
        elif key == "settings":
            assert d.row("volume")["value"] == "60%"
            assert d.hud()["sheet"] == 0 and d.hud()["sheetCount"] >= 2
            assert not any(r["key"] == "restart" for r in d.hud()["hits"])
            p.wait_for_timeout(240)

            def header():
                return next(r for r in d.hud()["regions"] if r["id"] == "chart-sheet")

            def footer_y():
                return next(
                    r["y"] for r in d.hud()["regions"] if r["id"] == "chart-footer"
                )

            anchored = header()
            bottom = footer_y()

            def stable_edge():
                assert header()["stamp"] == anchored["stamp"]
                if d.h > d.w or d.h < 480:
                    assert footer_y() == bottom
                else:
                    assert header() == anchored

            first_height = d.hud()["sheetBody"]["h"]
            d.swipe_page()
            d.wait("s.sheet===1")
            stable_edge()
            assert d.hud()["sound"] and not any(
                r["key"] == "sound" for r in d.hud()["hits"]
            )
            p.wait_for_timeout(230)
            check_layout(d)
            stable_edge()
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
            d.key("back")
            d.wait("s.panel==='settings' && s.hits.some(h=>h.key==='restart')")
        d.close()
    if not d.t:
        for key, panel in [
            ("b", "build"),
            ("i", "bag"),
            ("t", "team"),
            ("r", "science"),
            ("m", "region"),
            ("Escape", "settings"),
        ]:
            p.keyboard.press(key)
            d.wait("s.panel===arg", panel)
            p.keyboard.press("Escape")
            d.wait("!s.panel")
    before = d.hud()["angle"]
    d.drag_turn()
    d.wait("Math.abs(s.angle-arg)>0.1", before)
    d.zoom_out()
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
    # Tap the starter Tier-1 Storage Depot (2x2 centered at -0.5, -0.5) to inspect & open inventory.
    dx, dy = projected_cell(d, -0.5, -0.5)
    d.viewport_tap(dx, dy)
    d.wait("s.panel==='depot'")
    p.wait_for_timeout(220)
    check_layout(d)
    d.screen("depot")
    upg = next(h for h in d.hud()["hits"] if h["key"] == "upgrade-depot")
    assert not upg.get("disabled")
    d.key("open-depot")
    d.wait("s.panel==='bag'")
    d.close()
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
    d.key("plan" + str(kind))
    d.wait("s.layers[0]?.building===arg && s.placing===-1", kind)
    d.key("place" + str(kind))
    d.wait("s.placing===arg", kind)
    d.p.wait_for_timeout(200)
    d.viewport_tap(*projected_cell(d, 3, 0))
    d.wait("s.g.sites.length===1 && s.site!==null")
    placed = d.snapshot()["game"]
    site = placed["sites"][0]
    assert (site["kind"], site["x"], site["z"], site["worker"]) == (kind, 3, 0, None)
    assert prev["stock"] == placed["stock"] and prev["buildings"] == placed["buildings"]
    d.key("priority-work")
    d.wait("s.g.sites[0]?.priority===2")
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
    assert partial["buildings"] == prev["buildings"]
    assert [a + b for a, b in zip(site["spent"], site["supplied"])] == site["cost"]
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
        worker = next(
            i for i, p in enumerate(d.snapshot()["game"]["people"]) if not p["swimming"]
        )
        d.key("staff" + str(worker))
        d.wait("s.g.sites[0].worker===arg", worker)
    d.key("speed3")
    d.wait("s.g.sites.length===0", timeout=20000)
    d.pause()
    done = d.snapshot()["game"]
    assert done["buildings"][-1] == [kind, 3, 0]


def advanced(d):
    # Aim near a visible drifting object in the paused scene.
    before = d.snapshot()["game"]
    for slot, f in enumerate(before["objects"]):
        x, y = projected_cell(d, f["x"] / 100, f["z"] / 100)
        if (
            before["drift"][slot] <= before["ticks"]
            and 95 < x < d.w - 120
            and 140 < y < d.h - 145
        ):
            d.viewport_tap(x, y)
            if d.hud()["panel"] == "float":
                break
            if d.hud()["panel"]:
                d.close()
    d.wait("s.panel==='float'")
    assert d.row("neutral")["active"]
    goods = next(r for r in d.hud()["page"]["rows"] if r.get("layout") == "haul-grid")
    d.key(goods["key"])
    d.wait("s.layers[0]?.source==='float'")
    d.key("dismiss")
    d.wait("s.panel==='float' && !s.layers.length")
    d.p.wait_for_timeout(230)
    check_layout(d)
    d.screen("float")
    d.key("mark")
    d.wait("s.g.objects.some(o=>o.priority===1)")
    marked = d.snapshot()["game"]
    assert (
        marked["stock"] == before["stock"]
        and marked["collected"] == before["collected"]
    )
    d.wait("!s.panel")
    d.key("speed3")
    d.wait("s.g.collected>arg", before["collected"], timeout=18000)
    d.pause()
    d.wait_audio("water")
    initial = d.snapshot()["game"]
    carrier = next(p for p in initial["people"] if p["meals"] and p["bottles"])
    d.key("team")
    d.key("person" + str(carrier["id"]))
    d.key("pocket")
    d.wait("s.characterTab==='pocket'")
    d.p.wait_for_timeout(250)
    d.screen("pocket")
    d.key("cargo3-0")
    d.wait("s.layers[0]?.source==='pocket' && s.layers[0].item===3")
    check_layout(d)
    d.p.wait_for_timeout(150)
    d.screen("food")
    d.viewport_tap(2, 100)
    d.wait("!s.layers.length && s.characterTab==='pocket' && s.panel==='character'")
    d.key("cargo4-0")
    d.wait("s.layers[0]?.item===4")
    d.key("dismiss")
    d.wait("!s.layers.length && s.person===arg", carrier["id"])
    d.key("back")
    d.wait("s.panel==='team'")
    d.close()
    assert initial == d.snapshot()["game"]
    d.key("build")
    d.key("plan0")
    d.key("place0")
    d.p.wait_for_timeout(140)
    d.viewport_tap(*projected_cell(d, 3, 0))
    d.wait("s.g.sites.length===1 && s.site!==null")
    d.p.wait_for_timeout(230)
    check_layout(d)
    d.screen("site")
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
    state = d.snapshot()
    assert len(state["game"]["buildings"]) == 2
    assert (
        d.p.request.post(
            d.endpoint,
            headers=d.headers,
            data={"revision": 0, "action": {"type": "restart"}},
        ).status
        == 409
    )
    # Advance controlled time using the *same* public local simulation API, not game-state injection.
    for _ in range(75):
        if state["game"]["stock"][5] >= 3:
            break
        res = d.p.request.post(
            d.endpoint,
            headers=d.headers,
            data=dict(revision=state["revision"], action=dict(type="tick", steps=12)),
        )
        assert res.ok
        state = res.json()
    d.reload()
    d.pause()
    assert d.hud()["volume"] == 55
    d.key("science")
    d.key("tech2")
    d.wait("s.g.tech[2]")
    d.close()
    d.wait_audio("discover")
    d.key("region")
    d.key("regionItem0")
    d.wait("s.layers[0]?.source==='region'")
    assert not any(r.get("active") or r.get("value") for r in d.hud()["page"]["rows"])
    d.p.wait_for_timeout(230)
    d.screen("region-research")
    d.key("dismiss")
    assert "travel" not in d.posts
    d.close()
    # Approach a boundary on the local server, then let real-time ticks carry
    # the raft across with the region panel open. No clicks and no forced dismissal.
    state = d.snapshot()
    while True:
        v = state["game"]["voyage"]
        remaining = v["duration"] - v["elapsed"]
        if remaining <= 5:
            break
        res = d.p.request.post(
            d.endpoint,
            headers=d.headers,
            data=dict(
                revision=state["revision"],
                action=dict(type="tick", steps=min(12, remaining - 5)),
            ),
        )
        assert res.ok
        state = res.json()
    d.reload()
    d.key("region")
    d.key("speed3")
    d.wait("s.g.zone===arg", v["next"])
    d.pause()
    assert d.hud()["panel"] == "region"
    assert (
        d.hud()["page"]["rows"][0]["title"]
        == ["Biển Lặng", "Rừng Chìm", "Eo Thép", "Vườn Rong", "Rạn Hồng"][v["next"]]
    )
    assert d.snapshot()["game"]["zone"] == v["next"]
    d.close()
    d.key("settings")
    d.key("restart")
    d.key("confirm")
    d.wait("s.g.buildings.length===1 && s.panel===''")
    assert (
        d.snapshot()["game"]["buildings"] == [[4, -1, -1]]
        and d.posts.count("restart") == 1
    )


def crowded_sites(d):
    """Multiple identical plans must stay distinguishable and reachable at min zoom."""
    state = d.snapshot()
    for x in (-3, 3):
        for z in range(-2, 3):
            r = d.p.request.post(
                d.endpoint,
                headers=d.headers,
                data=dict(
                    revision=state["revision"],
                    action=dict(type="build", kind=0, x=x, z=z),
                ),
            )
            assert r.ok
            state = r.json()
    d.reload()
    d.pause()
    d.zoom_out()
    d.zoom_out()
    d.p.wait_for_timeout(300)
    check_layout(d)
    d.key("build")
    rows = [r for r in d.hud()["page"]["rows"] if r.get("layout") == "site-grid"]
    assert len(rows) == len({r["title"] for r in rows}) == 10
    d.key("filter-device")
    assert not any(r.get("layout") == "site-grid" for r in d.hud()["page"]["rows"])
    d.key("filter-structure")
    assert d.row("site25")["cell"] == [-3, -2]
    d.key("site25")
    d.wait("s.site===25")
    d.key("trash-work")
    d.p.keyboard.press("Escape")
    d.wait("s.site===25 && !s.confirmSite")
    assert len(d.snapshot()["game"]["sites"]) == 10


def recover(browser):
    # Conflict is generated by a legitimate second write to the same synthetic world.
    # Offline POST is intentionally blocked at the browser; neither case should lose the save.
    d = Driver(browser, 1050, 720, False)
    for kind in ("conflict", "offline"):
        d.pause()
        s0 = d.snapshot()
        d.key("team")
        d.key("person0")
        if kind == "conflict":
            winner = d.p.request.post(
                d.endpoint,
                headers=d.headers,
                data=dict(
                    revision=s0["revision"],
                    action=dict(type="preference", person=0, skill=4),
                ),
            )
            assert winner.ok
        else:
            d.p.route(
                "**/api/world",
                lambda r: r.abort() if r.request.method == "POST" else r.continue_(),
            )
        # A stale/conflicted or undelivered job assignment cannot replace authoritative state.
        d.key("skills")
        d.key("skill0")
        d.key("job0")
        d.wait("s.speed===0 && s.hits.some(h=>h.key==='retry')")
        text = d.hud()["notice"]
        assert ("gián đoạn" if kind == "conflict" else "Mất kết nối") in text
        before = d.snapshot()
        assert before["game"]["people"][0]["job"] == 4
        if kind == "offline":
            d.p.unroute("**/api/world")
        _, x, y = d.hit("retry")
        with d.p.expect_navigation(wait_until="networkidle"):
            d.viewport_tap(x, y)
        d.ready()
        d.pause()
        # Verify opaque save identity without ever writing the identifier to logs.
        new_id = d.p.request.get(URL + "/api/session").json()["binding"]
        assert new_id == d.headers["X-VWW-Session"]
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
    enter(p, account())
    retry = p.get_by_role("button", name="Thử lại")
    retry.wait_for()
    assert retry.evaluate("b=>document.activeElement===b")
    p.close()
    print(
        "PASS real 409, offline POST, same-save canvas retry and WebGL-unavailable recovery",
        flush=True,
    )


def accounts(browser):
    # Credentials exist only inside this isolated PostgreSQL cluster and browser context.
    a, b = account(), account()
    ctx = browser.new_context(viewport=dict(width=390, height=844))
    p = ctx.new_page()
    p.add_init_script("window.setInterval=()=>0")
    api = ctx.request
    world, session = URL + "/api/world", URL + "/api/session"

    def active():
        return {"X-VWW-Session": api.get(session).json()["binding"]}

    assert api.get(world).status == 401
    assert api.post(URL + "/api/login", data={"code": "invalid"}).status == 401
    assert (
        api.post(URL + "/api/login", data={"code": secrets.token_hex(16)}).status == 401
    )
    assert api.get(session).json() is None
    p.goto(URL)
    p.evaluate("code=>localStorage.setItem('ocean.save',code)", a)
    p.reload()
    p.wait_for_selector("#access")
    assert p.input_value("#access") == a
    field = p.locator("#access")
    # Never put an account credential on the system clipboard.
    def paste(value):
        return field.evaluate("""(el, text) => {
            const clipboardData = new DataTransfer()
            clipboardData.setData('text/plain', text)
            const event = new ClipboardEvent('paste', {clipboardData, cancelable:true})
            if (el.dispatchEvent(event)) {
                el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end')
                el.dispatchEvent(new Event('input', {bubbles:true}))
            }
            return el.value
        }""", value)

    field.focus()
    field.press("End")
    p.keyboard.insert_text("a")
    assert field.input_value() == "a"
    field.fill(a)
    short = secrets.token_hex(4)[:7]
    assert paste(short) == short
    assert p.locator(".code-ink i").count() == 7
    field.press("Shift+ArrowLeft")
    assert paste("bc") == short[:-1] + "bc"
    grouped = "-".join(a[i : i + 8] for i in range(0, len(a), 8))
    assert paste(grouped) == grouped
    assert p.locator(".code-ink .separator").count() == 3
    assert api.get(session).json() is None
    field.fill(a)
    assert not p.locator("#copy-code").count()
    frame = p.locator(".keyhole")
    shadow = frame.evaluate("e=>getComputedStyle(e).boxShadow")
    field.click()
    assert frame.evaluate("e=>getComputedStyle(e).boxShadow") == shadow
    assert field.evaluate("e=>getComputedStyle(e).outlineStyle==='none'")
    assert p.locator(".code-ink i").count() == len(a)
    field.press("Home")
    caret = p.locator(".code-caret")
    p.wait_for_function("""() => {
        const start = document.querySelector('.code-ink').getBoundingClientRect().x
        const cursor = document.querySelector('.code-caret').getBoundingClientRect().x
        return Math.abs(start-cursor)<1
    }""")
    first = caret.bounding_box()
    field.press("ArrowRight")
    p.wait_for_function(
        "x=>document.querySelector('.code-caret').getBoundingClientRect().x>x",
        arg=first["x"],
    )
    assert first["width"] > first["height"]
    for mode in ("text", "password"):
        p.click("#show-code")
        assert field.evaluate("e=>[e.type,e.selectionStart,e.selectionEnd]") == [
            mode,
            1,
            1,
        ]
    field.press("Shift+ArrowRight")
    caret.wait_for(state="hidden")
    field.fill("-".join(a[i : i + 8] for i in range(0, len(a), 8)))
    assert p.locator(".code-ink .separator").count() == 3
    enter(p)
    p.wait_for_selector("#embark", state="detached")
    assert not p.evaluate("localStorage.getItem('ocean.save') || document.cookie")
    cookie = ctx.cookies()[0]
    assert (
        cookie["httpOnly"] and cookie["sameSite"] == "Strict" and cookie["expires"] > 0
    )
    ha = active()
    assert api.get(world, headers=ha).json()["revision"] == 0
    cmd = {"revision": 0, "action": {"type": "tick", "steps": 1}}
    assert api.post(world, headers=ha, data=cmd).ok
    p.reload()
    p.wait_for_selector("#leave")
    assert not p.is_visible("#access") and not p.evaluate("window.__vusHud?.()")
    p.click("#leave")
    p.wait_for_selector("#access")
    assert api.get(world, headers=ha).status == 401
    assert api.post(URL + "/api/login", data={"code": b}).ok
    hb = active()
    assert api.post(world, headers=ha, data=cmd).status == 401
    state = api.get(world, headers=hb).json()
    assert state["revision"] == 0 and len(state["approaches"]) > 12
    assert state["approaches"] and "approaches" not in state["game"]
    assert state["approaches"] == api.get(world, headers=hb).json()["approaches"]
    hint = state["approaches"][0]
    assert set(hint) == {"id","slot","at","parcel","item","x","z","dx","dz"}
    slot = hint["slot"]
    eta = hint["at"] - state["game"]["ticks"]
    assert 0 < eta <= 224 and hint["id"] != state["game"]["objects"][slot]["id"]
    assert api.post(world, headers=hb, data={
        "revision": state["revision"], "action": {"type":"target", "slot":slot, "id":hint["id"], "mode":1}
    }).status == 422
    while eta > 12:
        state = api.post(world, headers=hb, data={
            "revision":state["revision"], "action":{"type":"tick", "steps":12}
        }).json()
        assert hint in state["approaches"]
        eta -= 12
    arrived = api.post(world, headers=hb, data={
        "revision": state["revision"], "action": {"type":"tick", "steps":eta}
    }).json()["game"]["objects"][slot]
    assert arrived["id"] == hint["id"] and arrived["parcel"] == hint["parcel"]
    print("PASS offshore approach, reload, early target rejection and hand-off",flush=True)
    assert api.post(URL + "/api/login", data={"code": a.upper()}).ok
    assert api.get(world, headers=active()).json()["revision"] == 1
    assert api.get(world, headers=hb).status == 401
    number = api.get(session).json()["account"]
    sql(
        f"UPDATE sessions SET created_at=now()-interval '31 days', expires_at=now()-interval '1 day' WHERE account_id={int(number)}"
    )
    assert api.get(session).json() is None
    assert api.get(world, headers=ha).status == 401
    ctx.close()
    print(
        "PASS owner-issued codes, legacy login, persistent session, logout, isolation, stale tab and expiry",
        flush=True,
    )


def loading_screen(browser):
    # A cold Vietnamese subset must not expose fallback metrics on the HUD.
    for fail in (False, True):
        p = browser.new_page(
            viewport=dict(width=390, height=844), reduced_motion="reduce"
        )
        p.add_init_script("""
            window.__VUS_HUD_PROBE__ = true
            window.setInterval = () => 0
            const draw = CanvasRenderingContext2D.prototype.fillText
            window.firstLetter = null
            CanvasRenderingContext2D.prototype.fillText = function(...args) {
              window.firstLetter ??= { font: this.font, loaded: [...document.fonts].filter(f=>f.status==="loaded").length }
              return draw.apply(this,args)
            }
        """)
        held = []
        p.route("**/*baloo-2-vietnamese*.woff2", lambda route: held.append(route))
        p.goto(URL, wait_until="domcontentloaded")
        p.wait_for_function(
            "document.querySelector('#embark')?.style.getPropertyValue('--loaded') >= 0.4"
        )
        assert held and p.locator("link[rel=preload][as=font]").count() == 4
        assert p.evaluate("""() => document.querySelector('canvas').inert && !window.firstLetter &&
            getComputedStyle(document.querySelector('#embark strong')).visibility==='hidden' &&
            document.querySelector('#embark .skiff').getAnimations().length === 0""")
        for route in held:
            route.abort() if fail else route.continue_()
        enter(p, account())
        p.wait_for_selector("#embark", state="detached")
        assert p.evaluate(
            "!document.querySelector('canvas').inert && __vusHud().hits.length > 0"
        )
        first = p.evaluate("window.firstLetter")
        if fail:
            assert "Variable" not in first["font"] and p.evaluate(
                "document.documentElement.classList.contains('system-type')"
            )
        else:
            assert first["loaded"] == 4 and "Variable" in first["font"], first
        p.close()
    print(
        "PASS delayed Vietnamese font, first HUD paint, reduced motion and font failure",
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
            accounts(browser)
            loading_screen(browser)
            for w, h, t in [(1440, 900, False), (390, 844, True), (844, 390, True)]:
                d = Driver(browser, w, h, t)
                try:
                    live_panel(d)
                    menus(d)
                    if not t:
                        advanced(d)
                    else:
                        if h > w:
                            construction(d, 0)
                        d.reload()
                        d.pause()
                        assert d.snapshot()["game"]["people"][0]["job"] == 0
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
                    d.key("person0")
                    d.key("skills")
                    d.key("skill0")
                    d.key("job0")
                    d.wait("s.g.people[0].job===0")
                    check_layout(d)
                    d.screen("compact-team")
                    d.close()
                    d.key("settings")
                    d.key("restart")
                    d.key("back")
                    d.close()
                    assert (
                        d.snapshot()["game"]["collected"] == 0
                        and not d.snapshot()["game"]["sites"]
                    )
                    if w == 320:
                        crowded_sites(d)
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
            p.route("**/api/session", lambda r: r.abort())
            p.goto(URL)
            p.get_by_role("button", name="Thử lại").wait_for()
            p.unroute("**/api/session")
            p.get_by_role("button", name="Thử lại").click()
            enter(p, account())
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
