"""Place a tent and inspect sleeping residents. Only for the isolated local DB."""
import json
from os import environ
from playwright.sync_api import sync_playwright
from smoke import Driver, safe_target, sql, projected_cell, check_layout


def seed(d, g):
    assert safe_target()
    sql(f"""UPDATE saves SET data=$game${json.dumps(g)}$game$
            WHERE account_id=(SELECT MAX(id) FROM accounts)""")
    d.reload()
    d.pause()


def exercise(d):
    d.pause()
    if not d.snapshot()["revision"]:
        assert d.p.request.post(
            d.endpoint, headers=d.headers,
            data=dict(revision=0, action=dict(type="tick", steps=1)),
        ).ok
    g = d.snapshot()["game"]
    g["drift"] = [9999] * 12
    for p in g["people"]:
        p.update(target=None, swimming=False, returning=False)
        p["priorities"][0] = 0
    g["extra"][4] = 4
    seed(d, g)
    assert "3/0" in d.hit("population")[0]["label"]
    assert "3/0" in d.hit("team")[0]["label"]
    d.key("build")
    d.key("filter-structure")
    d.key("plan11")
    check_layout(d)
    d.p.wait_for_timeout(250)
    d.screen("tent-plan")
    d.key("place11")
    d.wait("s.placing===11")
    d.p.wait_for_timeout(220)
    d.viewport_tap(*projected_cell(d, 1.5, -1.5))
    d.wait("s.g.sites[0]?.kind===11 && s.g.sites[0].x===1 && s.g.sites[0].z===-2")
    game = d.snapshot()["game"]
    assert all(not p.get("sleeping_in") for p in game["people"])
    assert game["stock"][:2] == g["stock"][:2] and game["extra"][4] == 4
    if not d.t:
        d.key("speed3")
        d.wait("s.g.sites[0]?.work>=10", timeout=30000)
        d.pause()
        d.key("pause-work")
        d.wait("s.g.sites[0].worker===null")
        partial = d.snapshot()["game"]["sites"][0]
        assert 0 < sum(partial["spent"]) < 8
        d.screen("tent-work")
        d.reload()
        d.pause()
        assert d.snapshot()["game"]["sites"][0]["work"] == partial["work"]
        d.key("build")
        d.key("filter-structure")
        d.key("site69")
        d.key("pause-work")
        d.key("speed3")
        d.wait("s.g.buildings.some(b=>b[0]===11)",timeout=35000)
        d.pause()
        game = d.snapshot()["game"]
        assert all(not p.get("sleeping_in") for p in game["people"])
    else:
        game["sites"] = []
        game["buildings"].append([11,1,-2])
    seed(d,game)
    assert "3/2" in d.hit("population")[0]["label"]
    assert "3/2" in d.hit("team")[0]["label"]
    d.viewport_tap(*projected_cell(d,1.5,-1.5))
    d.wait("s.panel==='station' && s.page.title==='Lều đôi'")
    d.p.wait_for_timeout(300)
    assert not any(h["key"].startswith("person") for h in d.hud()["hits"])
    d.screen("tent-empty")
    d.close()
    for p in game["people"]:
        p.update(shift=2, fatigue=70)
    seed(d,game)
    d.key("speed3")
    d.wait("s.g.people.every(p=>p.resting)",timeout=16000)
    d.p.wait_for_timeout(800)
    d.pause()
    d.reload()
    d.pause()
    d.p.wait_for_timeout(330)
    d.screen("sleep")
    d.viewport_tap(*projected_cell(d,1.5,-1.5))
    d.wait("s.panel==='station' && s.page.title==='Lều đôi'")
    check_layout(d)
    d.p.wait_for_timeout(300)
    d.screen("tent")
    assert len([h for h in d.hud()["hits"] if "Đang ngủ" in h.get("label","")])==2
    sleeping = [p["id"] for p in d.snapshot()["game"]["people"] if p.get("sleeping_in")]
    assert len(sleeping)==2
    d.key("person"+str(sleeping[0]))
    d.wait("s.panel==='character'")
    d.key("back")
    d.wait("s.panel==='station'")
    d.close()
    game = d.snapshot()["game"]
    game["buildings"].append([11,-2,-2])
    for p in game["people"]:
        p.update(shift=0,fatigue=16)
    seed(d,game)
    d.viewport_tap(*projected_cell(d,1.5,-1.5))
    d.wait("s.panel==='station'")
    d.key("person"+str(sleeping[0]))
    d.wait("s.panel==='character'")
    d.key("speed3")
    d.wait("s.g.people.every(p=>!p.resting && !p.sleeping_in)",timeout=16000)
    d.pause()
    d.key("back")
    d.wait("s.panel==='station'")
    assert not any(h["key"].startswith("person") for h in d.hud()["hits"])
    d.close()
    assert "3/4" in d.hit("population")[0]["label"]
    assert "3/4" in d.hit("team")[0]["label"]
    d.screen("population")
    d.key("population")
    d.wait("s.panel==='team'")
    d.p.wait_for_timeout(300)
    d.screen("team-population")
    d.close()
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
                print("PASS housing", w, h, flush=True)
            except BaseException:
                d.screen("housing-failure")
                raise
        b.close()
