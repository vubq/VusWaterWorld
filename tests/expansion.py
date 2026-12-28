"""Check real placements beyond the old grid on a disposable PostgreSQL instance."""
import json
import math
from os import environ
from playwright.sync_api import sync_playwright
from smoke import Driver, safe_target, sql, check_layout


def seed(d, radius):
    d.pause()
    if not d.snapshot()["revision"]:
        assert d.p.request.post(d.endpoint, headers=d.headers,
            data=dict(revision=0, action=dict(type="tick", steps=1))).ok
    g = d.snapshot()["game"]
    g["buildings"] = [b for b in g["buildings"] if b[0]]
    g["sites"] = []
    g["buildings"].extend([0,x,z] for x in range(-radius, radius+1)
                          for z in range(-radius, radius+1) if max(abs(x),abs(z)) > 2)
    assert safe_target()
    sql(f"""UPDATE saves SET data=$game${json.dumps(g)}$game$
         WHERE account_id=(SELECT MAX(id) FROM accounts)""")
    d.reload()
    d.pause()
    assert len(d.snapshot()["game"]["buildings"]) == len(g["buildings"])


def exercise(d):
    seed(d,5)
    for k in ("build","plan0","place0"):
        d.key(k)
    d.wait("s.placing===0")
    d.p.wait_for_timeout(350)
    w,h=d.w,d.h
    scale=w/((math.hypot(5,5)+.76)*max(2.26,1.73*w/h))
    d.viewport_tap(w/2+scale*6*math.cos(.59),
        h/2+scale*(.635*16+6*math.sin(.59)*11.33)/math.hypot(16,11.33))
    d.wait("s.g.sites[0]?.x===6 && s.g.sites[0].z===0 && s.site!==null")
    d.screen("new-site")
    d.reload()
    d.pause()
    assert d.snapshot()["game"]["sites"][0]["x"] == 6
    for r in [10,20]:
        seed(d,r)
        d.key("speed1")
        d.p.wait_for_timeout(5100)
        print("deck",2*r+1,w,d.p.locator("canvas").get_attribute("data-stats"),flush=True)
        d.screen("full-"+str(r))
        d.pause()
        if d.t:
            c=d.ctx.new_cdp_session(d.p)
            for i in range(9):
                c.send("Input.dispatchTouchEvent",dict(type="touchMove" if i else "touchStart",
                    touchPoints=[dict(x=w*(.36+.02*i),y=h*.46,id=1),dict(x=w*(.58+.02*i),y=h*.51,id=2)]))
            c.send("Input.dispatchTouchEvent",dict(type="touchEnd",touchPoints=[]))
            c.detach()
        else:
            d.p.mouse.move(w*.45,h*.48)
            d.p.mouse.down(button="right")
            d.p.mouse.move(w*.85,h*.49,steps=10)
            d.p.mouse.up(button="right")
        d.p.wait_for_timeout(300)
        d.screen("pan-"+str(r))
        if not d.t and r == 20:
            d.p.mouse.wheel(0, 1900)
            d.p.wait_for_timeout(350)
            d.screen("overview")
        check_layout(d)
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
                print("PASS expansion", w, h, flush=True)
            except BaseException:
                d.screen("expansion-failure")
                raise
        b.close()
