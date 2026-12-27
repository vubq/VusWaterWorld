"""Build from linked supplies in Rust tests, exercise real rail-net UI here on a temporary DB."""

import json
from os import environ
from playwright.sync_api import sync_playwright
from smoke import Driver, safe_target, sql, projected_cell, check_layout


def exercise(d):
    d.pause()
    if not d.snapshot()["revision"]:
        assert d.p.request.post(
            d.endpoint,
            headers=d.headers,
            data=dict(revision=0, action=dict(type="tick", steps=1)),
        ).ok
    g = d.snapshot()["game"]
    g["buildings"].append([10, -1, 2])
    g["scoops"] = [
        dict(x=-1, z=2, worker=None, items=[dict(item=k, work=0) for k in [18, 0, 1]])
    ]
    for p in g["people"]:
        p.update(target=None, swimming=False, returning=False)
        p["priorities"][0] = 0
    g["drift"] = [9999] * 12
    g["drift"][0] = 0
    g["objects"][0].update(
        x=-190,
        z=426,
        speed=30,
        parcel=0,
        priority=0,
        goods=[int(k == 8) for k in range(len(g["collection"]))],
    )
    for k, count in [(1, 4), (6, 2), (8, 2), (18, 3)]:
        if k < 6:
            g["stock"][k] = count
        else:
            g["extra"][k - 6] = count
    assert safe_target()
    sql(
        f"""UPDATE saves SET data=$game${json.dumps(g)}$game$
           WHERE account_id=(SELECT MAX(id) FROM accounts)"""
    )
    d.reload()
    d.pause()
    if len(d.snapshot()["game"]["scoops"][0]["items"]) < 4:
        d.key("speed1")
        d.wait("s.g.scoops[0].items.length===4")
        d.pause()
    assert d.snapshot()["game"]["scoops"][0]["items"][3]["item"] == 8
    d.p.wait_for_timeout(450)
    d.screen("scoop")
    d.key("build")
    d.key("filter-device")
    d.key("plan10")
    check_layout(d)
    d.p.wait_for_timeout(230)
    d.screen("scoop-plan")
    d.key("dismiss")
    d.close()
    d.p.wait_for_timeout(320)
    d.viewport_tap(*projected_cell(d, -0.5, 3.76))
    d.wait("s.panel==='station'")
    check_layout(d)
    d.p.wait_for_timeout(230)
    d.screen("scoop-panel")
    d.key("netItem18-0")
    d.wait("s.layers[0]?.source==='net'")
    check_layout(d)
    d.screen("scoop-item")
    d.key("dismiss")
    d.close()
    d.reload()
    d.pause()
    assert len(d.snapshot()["game"]["scoops"][0]["items"]) == 4
    if d.w == 1280:
        # Build a second net facing the forward end from the actual HUD.
        d.key("build")
        d.key("filter-device")
        d.key("plan10")
        d.key("place10")
        d.wait("s.placing===10")
        d.p.wait_for_timeout(220)
        d.viewport_tap(*projected_cell(d, -2, 0.5))
        d.wait("s.g.sites[0]?.kind===10 && s.g.sites[0].x===-2 && s.g.sites[0].turned")
        assert len(d.snapshot()["game"]["scoops"]) == 1
        d.key("speed3")
        d.wait("s.g.sites[0]?.work>=10", timeout=30000)
        d.pause()
        d.key("pause-work")
        d.wait("s.g.sites[0].worker===null")
        partial = d.snapshot()["game"]["sites"][0]
        assert 0 < sum(partial["spent"]) < sum(partial["cost"])
        d.screen("scoop-construction")
        d.reload()
        d.pause()
        assert d.snapshot()["game"]["sites"][0]["work"] == partial["work"]
        d.key("build")
        d.key("site" + str((partial["x"] + 5) * 11 + partial["z"] + 5))
        d.key("pause-work")
        d.key("speed3")
        d.wait("s.g.scoops.length===2", timeout=25000)
        d.pause()
        d.p.wait_for_timeout(360)
        d.screen("scoop-both")
        d.reload()
        d.pause()
        assert [-2, 0] in d.snapshot()["game"]["turned"]
        d.viewport_tap(*projected_cell(d, -3.76, 0.5))
        d.wait("s.panel==='station'")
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
                print("PASS scoop", w, h, flush=True)
            except BaseException:
                d.screen("scoop-failure")
                raise
        b.close()
