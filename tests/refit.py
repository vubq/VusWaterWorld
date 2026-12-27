"""Exercise the public actions only, on a disposable database."""
from os import environ
from playwright.sync_api import sync_playwright
from smoke import Driver, safe_target, projected_cell, check_layout


def exercise(d):
    d.pause()
    d.key("build")
    d.key("filter-edit")
    d.wait("s.placing===90")
    d.p.wait_for_timeout(300)
    x, y = projected_cell(d, -0.5, -0.5)
    # Aim above the roof, directly at the edit marker.
    x2, _ = projected_cell(d, 0.5, -0.5)
    d.viewport_tap(x, y - (x2-x)*1.12)
    d.wait("s.layers[0]?.kind==='refit'")
    d.key("edit-upgrade")
    d.p.wait_for_timeout(300)
    check_layout(d)
    d.screen("rack")
    d.key("edit-confirm")
    d.wait("s.g.sites[0]?.change?.mode==='upgrade'")
    d.key("speed3")
    d.wait("s.g.sites[0]?.work>=7",timeout=20000)
    d.pause()
    d.reload()
    d.pause()
    d.key("speed3")
    d.wait("s.g.racks.length===1", timeout=30000)
    d.pause()
    d.p.wait_for_timeout(300)
    d.screen("upgraded")
    if d.w == 1280:
        d.viewport_tap(*projected_cell(d, -0.5, -0.5))
        d.wait("s.panel==='depot'")
        d.key("upgrade-depot")
        d.wait("s.layers[0]?.mode==='move'")
        d.key("edit-confirm")
        d.wait("s.placing===4")
        d.p.wait_for_timeout(300)
        d.viewport_tap(*projected_cell(d, -1.5, -1.5))
        d.wait("s.g.sites[0]?.change?.mode==='move'")
        d.key("speed3")
        d.wait("s.g.racks[0][0]===-2", timeout=35000)
        d.pause()
        d.p.wait_for_timeout(320)
        d.screen("moved")
    d.key("build")
    d.key("plan5")
    d.key("place5")
    d.wait("s.placing===5")
    d.key("rotate-build")
    d.p.wait_for_timeout(300)
    d.screen("rotate")
    d.viewport_tap(*projected_cell(d, 2, 0.5))
    d.wait("s.g.sites[0]?.turned")
    assert d.snapshot()["game"]["sites"][0]["x"] == 2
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
        for w, h in [(1280, 800), (390, 844), (844, 390)]:
            d = Driver(b, w, h, w != 1280)
            try:
                exercise(d)
                print("PASS refit", w, h, flush=True)
            except BaseException:
                d.screen("refit-failure")
                raise
        b.close()
