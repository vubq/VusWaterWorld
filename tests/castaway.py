"""Verify drifting castaway encounters, gacha recruitment, dismissal, and multi-resident HUD pagination."""
import json
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright
from smoke import Driver, safe_target, sql, check_layout, projected_cell

SHOTS = Path("/tmp/vus-castaway-shots")
SHOTS.mkdir(parents=True, exist_ok=True)


def seed(d, g):
    assert safe_target()
    sql(
        f"""UPDATE saves SET data=$game${json.dumps(g)}$game$
            WHERE account_id=(SELECT MAX(id) FROM accounts)"""
    )
    d.reload()
    d.pause()


def make_castaway(cid, kind, rank, name, x=-180, z=410, sex=1, trait_id=5):
    floor = rank + 3
    return {
        "id": cid,
        "kind": kind,
        "x": x,
        "z": z,
        "speed": 15,
        "dismissed": False,
        "name": name,
        "rank": rank,
        "job": 5 if rank >= 3 else 0,
        "secondary": 6,
        "xp": [0, 60, 120, 240, 420][rank],
        "secondary_xp": [0, 0, 40, 80, 140][rank],
        "trait_id": trait_id,
        "traits": [floor + 1, floor + 1, floor + 2, floor, floor, floor, floor, floor, floor],
        "look": {
            "sex": sex,
            "skin": cid % 8,
            "hair": (cid * 3) % 8,
            "style": cid % 6,
            "face": cid % 6,
            "beard": 0 if sex == 1 else (cid % 4),
            "build": cid % 4,
            "shirt": (cid * 2) % 8,
        },
        "health": 88,
        "hunger": 62,
        "thirst": 58,
        "fatigue": 22,
        "mood": 78,
    }


def exercise(d, capture=False):
    d.pause()
    if not d.snapshot()["revision"]:
        assert d.p.request.post(
            d.endpoint,
            headers=d.headers,
            data=dict(revision=0, action=dict(type="tick", steps=1)),
        ).ok

    g = d.snapshot()["game"]
    g["drift"] = [9999] * 12
    for p in g["people"]:
        p.update(target=None, swimming=False, returning=False)
        p["priorities"][0] = 0

    # 1) Preview all 3 drifting crafts (islet, makeshift raft, lifeboat) & test blocked recruitment (3/0).
    g["castaway"] = make_castaway(1, 1, 4, "Linh", x=-120, z=430, sex=1, trait_id=4)
    seed(d, g)
    d.wait("s.hits.some(h => h.key === 'castaway-open')")
    check_layout(d)
    d.p.wait_for_timeout(350)
    if capture:
        d.p.screenshot(path=str(SHOTS / "castaway-islet.png"))

    # Open castaway recruitment card -> must show disabled recruit button when housing is 3/0.
    d.key("castaway-open")
    d.wait("s.panel === 'castaway'")
    check_layout(d)
    d.p.wait_for_timeout(350)
    rec_btn = d.hit("recruit-castaway")[0]
    assert rec_btn["disabled"] is True
    if capture:
        d.p.screenshot(path=str(SHOTS / "castaway-card-locked.png"))
    d.key("spin")
    d.p.wait_for_timeout(200)
    d.close()

    if capture:
        # Capture makeshift raft & salvage lifeboat in 3D as well.
        g["castaway"] = make_castaway(2, 0, 3, "Leo", x=-120, z=430, sex=0, trait_id=9)
        seed(d, g)
        d.wait("s.hits.some(h => h.key === 'castaway-open')")
        d.p.wait_for_timeout(350)
        d.p.screenshot(path=str(SHOTS / "castaway-raft.png"))

        g["castaway"] = make_castaway(3, 2, 2, "Sora", x=-120, z=430, sex=0, trait_id=3)
        seed(d, g)
        d.wait("s.hits.some(h => h.key === 'castaway-open')")
        d.p.wait_for_timeout(350)
        d.p.screenshot(path=str(SHOTS / "castaway-boat.png"))

    # 2) Build 3 Double Tents (6 beds) + workbench + floor site so we can recruit up to 5 residents
    #    and test pagination across Roster, Mentors, Worksite, and Production!
    g["buildings"].extend(
        [
            [11, 1, -2],
            [11, -2, -2],
            [11, -2, 1],
            [5, 1, 1],
        ]
    )
    g["castaway"] = make_castaway(10, 1, 4, "Linh", x=-120, z=430, sex=1, trait_id=4)
    seed(d, g)
    assert "3/6" in d.hit("population")[0]["label"]
    d.key("castaway-open")
    d.wait("s.panel === 'castaway'")
    check_layout(d)
    d.p.wait_for_timeout(350)
    assert d.hit("recruit-castaway")[0]["disabled"] is False
    if capture:
        d.p.screenshot(path=str(SHOTS / "castaway-card-desktop.png"))
    elif d.w == 390:
        d.p.screenshot(path=str(SHOTS / "castaway-card-mobile.png"))

    # Recruit Linh (4th resident, Rank S) -> verifies live board + reload persistence!
    d.key("recruit-castaway")
    d.wait("s.g.people.length === 4 && !s.g.castaway && !s.panel")
    assert "4/6" in d.hit("population")[0]["label"]
    d.reload()
    d.pause()
    assert len(d.snapshot()["game"]["people"]) == 4
    assert d.snapshot()["game"]["people"][3]["name"] == "Linh"
    assert d.snapshot()["game"]["people"][3]["rank"] == 4

    # Recruit 5th resident (Leo, Rank A) to trigger roster, mentor, worksite & recipe pagination!
    g = d.snapshot()["game"]
    g["castaway"] = make_castaway(11, 0, 3, "Leo", x=-120, z=430, sex=0, trait_id=5)
    seed(d, g)
    d.key("castaway-open")
    d.wait("s.panel === 'castaway'")
    d.key("recruit-castaway")
    d.wait("s.g.people.length === 5 && !s.panel")
    assert "5/6" in d.hit("population")[0]["label"]

    # Check Roster in-place pagination & 3D Character Sheet of recruited resident #4 (Leo)
    d.key("population")
    d.wait("s.panel === 'team' && s.sheetCount >= 2")
    d.p.wait_for_timeout(250)
    check_layout(d)
    if capture:
        d.p.screenshot(path=str(SHOTS / "castaway-roster-p1.png"))
    d.key("next-page")
    d.wait("s.sheet === 1")
    d.p.wait_for_timeout(250)
    check_layout(d)
    if capture:
        d.p.screenshot(path=str(SHOTS / "castaway-roster-p2.png"))
    d.key("person4")
    d.wait("s.panel === 'character' && s.person === 4")
    d.p.wait_for_timeout(300)
    check_layout(d)
    if capture:
        d.p.screenshot(path=str(SHOTS / "castaway-character-sheet.png"))

    # Check Social tab Mentor pagination
    d.key("social")
    d.wait("s.characterTab === 'social'")
    check_layout(d)
    if any(h["key"] == "mentor-next" and not h["disabled"] for h in d.hud()["hits"]):
        d.key("mentor-next")
        check_layout(d)
    d.close()

    # Check Production Recipe Window operator pagination with 5 residents
    g = d.snapshot()["game"]
    g["stock"][2] = 6
    seed(d, g)
    # Open workbench at (1, 1) (2x1 occupying (1,1) and (2,1)) via 3D tap
    d.viewport_tap(*projected_cell(d, 1.5, 1.0))
    d.wait("s.panel === 'station'")
    d.key("recipe12")
    d.wait("s.layers.length === 1")
    check_layout(d)
    assert any(h["key"] == "op-next" for h in d.hud()["hits"])
    assert any(h["key"] == "operator-auto" for h in d.hud()["hits"])
    d.key("op-next")
    check_layout(d)
    d.key("dismiss")
    d.close()

    # Check Worksite worker strip pagination with 5 residents
    snap = d.snapshot()
    r = d.p.request.post(
        d.endpoint,
        headers=d.headers,
        data=dict(revision=snap["revision"], action=dict(type="build", kind=0, x=3, z=0)),
    )
    assert r.ok
    d.reload()
    d.pause()
    d.viewport_tap(*projected_cell(d, 3.0, 0.0))
    d.wait("s.site !== null")
    d.p.wait_for_timeout(250)
    check_layout(d)
    if any(h["key"] == "work-crew-next" for h in d.hud()["hits"]):
        d.key("work-crew-next")
        check_layout(d)
    d.key("hide-work")

    # 3) Test Dismiss ("Bỏ qua") flow -> pin disappears, castaway marked dismissed and drifts away.
    g = d.snapshot()["game"]
    g["castaway"] = make_castaway(12, 2, 1, "Hana", x=-120, z=430, sex=1, trait_id=6)
    seed(d, g)
    d.wait("s.hits.some(h => h.key === 'castaway-open')")
    d.key("castaway-open")
    d.wait("s.panel === 'castaway'")
    d.key("dismiss-castaway")
    d.wait("!s.panel && s.g.castaway?.dismissed === true")
    assert not any(h["key"] == "castaway-open" for h in d.hud()["hits"])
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
        for w, h in [(1280, 800), (390, 844), (320, 640), (844, 390)]:
            d = Driver(b, w, h, w != 1280)
            try:
                exercise(d, capture=(w == 1280))
                print("PASS castaway", w, h, flush=True)
            except BaseException:
                d.screen("castaway-failure")
                raise
        b.close()
