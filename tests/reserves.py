"""Read-only reserve icons and full depot warnings on disposable PostgreSQL."""
import json
from os import environ

from playwright.sync_api import sync_playwright
from smoke import Driver, safe_target, sql, check_layout


def exercise(d):
    d.pause()
    if not d.snapshot()["revision"]:
        assert d.p.request.post(
            d.endpoint,
            headers=d.headers,
            data=dict(revision=0, action=dict(type="tick", steps=1)),
        ).ok
    g = d.snapshot()["game"]
    g["drift"] = [9999] * 12
    for person in g["people"]:
        person.update(target=None, swimming=False, returning=False)
    g["stock"][3:5] = [0, 0]

    def check_sheet():
        # Opening a phone sheet translates the footer until the last frame.
        d.p.wait_for_timeout(350)
        check_layout(d)

    def load():
        assert safe_target()
        sql(
            f"""UPDATE saves SET data=$game${json.dumps(g)}$game$
            WHERE account_id=(SELECT MAX(id) FROM accounts)"""
        )
        d.reload()
        d.pause()

    load()
    original = d.snapshot()
    d.key("bag")
    d.wait("s.page?.rows.filter(r=>r.reserved).length===2")
    check_sheet()
    rows = d.hud()["page"]["rows"]
    assert len(rows) == 50
    assert all(r.get("value") is None for r in rows if r.get("reserved"))
    d.screen("reserve-bag")
    d.key("inspect4")
    d.wait("s.layers[0]?.item===4")
    check_sheet()
    d.screen("reserve-item")
    d.key("edit-rule")
    d.wait("s.layers[1]?.kind==='rule'")
    d.key("dismiss")
    d.key("dismiss")
    d.wait("s.panel==='bag' && !s.layers.length")
    assert original == d.snapshot()
    d.close()
    g["stock"] = [47 * 99, 1, 1, 0, 0, 0]
    load()
    d.key("bag")
    d.wait("s.page?.rows.filter(r=>r.reserved).length===1")
    check_sheet()
    page = d.hud()["page"]
    assert page["headerChip"]["danger"]
    assert [r["key"] for r in page["rows"] if r.get("reserved")] == ["inspect4"]
    d.close()
    g["stock"] = [48 * 99, 1, 1, 0, 0, 0]
    load()
    d.key("item4")
    d.wait("s.layers[0]?.item===4")
    check_sheet()
    d.screen("reserve-full")
    d.key("dismiss")
    assert d.hud()["page"]["headerChip"]["danger"]
    assert not any(r.get("reserved") for r in d.hud()["page"]["rows"])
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
                print("PASS reserves", w, h, flush=True)
            except BaseException:
                d.screen("reserves-failure")
                raise
        b.close()
