"""Exercise station picking, order controls, delivery and reload on a disposable server."""

from os import environ
import json

from playwright.sync_api import sync_playwright
from smoke import Driver, safe_target, sql, projected_cell, check_layout


def setup(d):
    d.pause()
    d.p.wait_for_timeout(300)
    state = d.snapshot()
    if not state["revision"]:
        response = d.p.request.post(
            d.endpoint,
            headers=d.headers,
            data=dict(revision=0, action=dict(type="tick", steps=1)),
        )
        assert response.ok
    # Only this test's freshly issued synthetic account, before any production.
    g = d.snapshot()["game"]
    g["buildings"] += [[5, -2, 2], [6, 0, -2], [7,-2,0], [8,1,1], [9,0,2]]
    g["extra"][1] = 12
    g["extra"][8] = 3
    g["stock"][2] = 4
    for p in g["people"]:
        if p["id"] == 1:
            p["pos"] = [2,2]
        p["priorities"][0] = 0
        p["target"] = None
        p["meals"] = p["bottles"] = 1
        p["swimming"] = False
    assert safe_target()
    sql(f"""UPDATE saves SET data=$game${json.dumps(g)}$game$
           WHERE account_id=(SELECT MAX(id) FROM accounts)""")
    d.reload()
    d.pause()
    d.wait("s.g.buildings.length===6")


def station(d, kind):
    x, z = {5:(-1.5,2),6:(0.5,-2),7:(-2,0),8:(1,1),9:(0.5,2)}[kind]
    px, py = projected_cell(d, x, z)
    d.viewport_tap(
        px,
        py
        - 0.25
        * d.w
        / max(
            8.63,
            max(11.95, 7.98 * d.w / d.h) * (0.62 + 0.38 * min(1, d.w / d.h / 1.47)),
        ),
    )
    d.wait("s.panel==='station'")
    check_layout(d)


def exercise(d):
    setup(d)
    d.p.wait_for_timeout(350)
    d.screen("stations")
    for kind, item in [(7,15),(8,3),(9,0),(9,14),(9,18),(9,6)]:
        station(d, kind)
        d.key(f"recipe{item}")
        check_layout(d)
        d.screen(f"order-{kind}-{item}")
        d.key("dismiss")
        d.close()
    d.key("build")
    d.key("plan6")
    check_layout(d)
    d.screen("still-plan")
    d.key("dismiss")
    d.close()
    station(d, 5)
    d.screen("bench")
    d.key("recipe12")
    d.key("operator1")
    d.key("produce")
    d.wait("s.g.production[0]?.assigned===1")
    d.key("speed3")
    d.wait("!s.g.production.length", timeout=18000)
    d.pause()
    assert d.snapshot()["game"]["extra"][6] == 1
    d.close()
    station(d, 6)
    d.key("recipe4")
    d.key("more")
    d.key("more")
    d.key("operator0")
    d.wait("s.layers[0].quantity===5")
    check_layout(d)
    d.screen("water-order")
    d.key("produce")
    d.wait("s.g.production[0]?.quantity===5")
    d.key("speed3")
    d.wait("s.g.production[0]?.work>=8", timeout=18000)
    d.key("toggle-run")
    d.wait("s.g.production[0].paused")
    d.pause()
    check_layout(d)
    d.screen("water-progress")
    old = d.snapshot()["game"]["production"][0]
    d.reload()
    d.pause()
    assert d.snapshot()["game"]["production"][0] == old
    station(d, 6)
    d.key("recipe4")
    d.key("operator1")
    d.wait("s.g.production[0].assigned===1")
    d.key("stop-run")
    d.wait("s.layers[0].confirm")
    check_layout(d)
    d.key("keep")
    d.key("toggle-run")
    d.wait("!s.g.production[0].paused")
    d.key("speed3")
    d.wait("!s.g.production.length", timeout=30000)
    d.pause()
    g = d.snapshot()["game"]
    assert (g["stock"][4], g["extra"][1], g["extra"][8]) == (30, 7, 1)
    d.key("recipe4")
    d.key("produce")
    d.wait("s.g.production.length===1")
    d.key("stop-run")
    d.key("discard")
    d.wait("!s.g.production.length")
    d.close()
    # Real placement, material delivery and assembly on an unused pair of cells.
    if d.w == 1280:
        d.key("build")
        d.key("plan5")
        d.key("place5")
        d.wait("s.placing===5")
        d.p.wait_for_timeout(250)
        d.viewport_tap(*projected_cell(d, -2, -2))
        d.wait("s.g.sites[0]?.kind===5")
        assert d.snapshot()["game"]["stock"] == g["stock"]
        d.key("speed3")
        d.wait("s.g.sites[0]?.work>8", timeout=22000)
        d.screen("bench-assembly")
        d.wait("s.g.buildings.length===7", timeout=30000)
        d.pause()
    d.finish()


if __name__ == "__main__":
    assert safe_target()
    with sync_playwright() as pw:
        b = pw.chromium.launch(
            executable_path=environ.get("CHROME_PATH"),
            args=environ.get(
                "CHROME_FLAGS", "--enable-unsafe-swiftshader --use-angle=swiftshader"
            ).split(),
        )
        for w, h, touch in [(1280, 800, False), (390, 844, True), (844, 390, True)]:
            driver = Driver(b, w, h, touch)
            try:
                exercise(driver)
                print("PASS production", w, h, flush=True)
            except BaseException:
                driver.screen("station-failure")
                print(driver.errors, flush=True)
                raise
        b.close()
