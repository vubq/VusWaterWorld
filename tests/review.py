"""Exercise the actual settings entry on an isolated local account using the DEV capability."""

from os import environ
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect
from smoke import Driver, safe_target, check_layout, URL

ROOT = Path(__file__).resolve().parents[1] / "web/review/dist"


def review(route):
    path = urlsplit(route.request.url).path.removeprefix("/test/info/") or "index.html"
    f = (ROOT / path).resolve()
    assert f.is_relative_to(ROOT) and f.is_file()
    route.fulfill(path=f)


def capability(route):
    res = route.fetch()
    if route.request.method == "GET":
        data = res.json()
        assert not data["review"]
        route.fulfill(response=res, json={**data, "review": True})
    else:
        route.fulfill(response=res)


def exercise(d):
    d.pause()
    assert d.p.request.get(URL + "/test/info/").status == 404
    d.key("settings")
    assert not any(r.get("key") == "review" for r in d.hud()["page"]["rows"])
    d.p.route("**/api/world", capability)
    d.ctx.route("**/test/info/**", review)
    d.reload()
    d.pause()
    d.key("settings")
    d.p.wait_for_timeout(260)
    check_layout(d)
    d.screen("settings-review")
    with d.ctx.expect_page(timeout=7500) as event:
        d.key("review")
    p = event.value
    p.set_default_timeout(6000)
    p.wait_for_selector(".handbook")
    assert p.url == URL + "/test/info/"
    assert p.evaluate("window.opener===null")
    p.click('.chapters [href="#gameplay/vat-lieu"]')
    expect(p.locator(".liveGrid a")).to_have_count(21)
    p.click('.liveGrid a[href="#gameplay/vat-lieu/16"]')
    expect(p.locator(".liveSheet h3")).to_have_text("Ván chằng dây")
    p.locator('.liveSheet a[href="#gameplay/tram/9"]').first.click()
    expect(p.locator(".liveSheet h3")).to_have_text("Bàn tháo dỡ")
    expect(p.locator(".liveRecipe")).to_have_count(5)
    p.goto(URL + "/test/info/#phat-trien/ke-hoach/quy-mo")
    estimate = p.locator(".mixPlots")
    expect(estimate).to_contain_text("3 người · 6 chỗ ở · Còn 3 chỗ")
    p.select_option("#homePeople", index=5)
    expect(estimate).to_contain_text("12 khẩu phần và 18 bình nước")
    p.select_option("#homeC", index=0)
    expect(estimate).to_contain_text("2 người ngủ tạm")
    p.select_option("#homeB", index=3)
    expect(estimate).to_contain_text("22 ván · 11 dây · 7 vải · 2 tre · 136 công")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.click('.docPage a[href="#cong-trinh/dwelling"]')
    p.click('[data-level="3"]')
    p.select_option("#start", "0")
    expect(p.locator("#costs")).to_contain_text("112 công")
    p.click('#detail a[href="#phat-trien/ke-hoach/quy-mo"]')
    expect(p.locator(".homeMap")).to_have_count(1)
    p.click('.docPage a[href="#phat-trien/ke-hoach/mo-rong-be"]')
    expect(p.locator(".docHeading .docTag")).to_have_text("Chờ duyệt")
    expect(estimate).to_contain_text("441 ô sàn nổi · Thêm 416 ô")
    p.select_option("#deckFrom", "11")
    expect(estimate).to_contain_text("Thêm 320 ô")
    p.select_option("#deckSize", index=2)
    expect(p.locator("#deckFrom")).to_have_value("5")
    expect(estimate).to_contain_text("Trong giới hạn DEV")
    p.select_option("#deckSize", index=0)
    p.select_option("#deckLoft", index=2)
    expect(estimate).to_contain_text("37 ván · 15 dây · 2 tre · 2 vải · 190 công")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.click('.docPage a[href="#phat-trien/lo-trinh/be"]')
    p.click('.docPage a[href="#phat-trien/ke-hoach/mo-rong-be"]')
    expect(p.locator(".deckDiagram")).to_have_count(1)
    p.goto(URL + "/test/info/#phat-trien/ke-hoach/chat-lieu-be")
    shots = p.locator(".raftComparison img")
    expect(shots).to_have_count(2)
    assert shots.evaluate_all("""async images=>{
        await Promise.all(images.map(im=>im.decode()))
        return images[0].src!==images[1].src && images.every(im=>im.naturalWidth===1280 && im.naturalHeight===800)
    }""")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.goto(URL + "/test/info/#phat-trien/ke-hoach/dong-bo-do-hoa")
    audit_shots = p.locator(".raftComparison img")
    expect(audit_shots).to_have_count(4)
    assert audit_shots.evaluate_all("""async images=>{
        await Promise.all(images.map(im=>im.decode()))
        return new Set(images.map(im=>im.src)).size===4 && images.every(im=>im.naturalWidth===1280 && im.naturalHeight===800)
    }""")
    expect(p.locator(".docHeading .docTag")).to_have_text("Đã kiểm chứng")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.goto(URL + "/test/info/#gameplay/tram/10")
    expect(p.locator(".liveSheet h3")).to_have_text("Lưới đón vật trôi")
    expect(p.locator(".liveSheet")).to_contain_text("84 công")
    p.click('.liveSheet [href="#phat-trien/ke-hoach/bon-canh"]')
    expect(p.locator(".docPage")).to_contain_text("0,12 ô")
    expect(p.locator(".docPage")).to_contain_text("Cả bốn cạnh có hàng")
    expect(p.locator(".docPage")).to_contain_text("Đưa vật tư qua mép màn hình")
    expect(p.locator(".docPage")).to_contain_text("vận tốc tương đối")
    p.click('.docPage [href="#phat-trien/ke-hoach/theo-dong"]')
    expect(p.locator(".docPage")).to_contain_text("Đo từng khung hình")
    expect(p.locator(".docPage")).to_contain_text("16.151 món")
    expect(p.locator(".docPage")).to_contain_text("5,58 lần")
    expect(p.locator(".docPage")).to_contain_text("Cơ hội cuối ở đuôi")
    p.click('.docPage [href="#phat-trien/ke-hoach/bon-canh"]')
    p.click('.docPage [href="#gameplay/tram/10"]')
    p.click('.chapters [href="#gameplay/du-tru"]')
    p.locator(".forecast input").first.fill("12")
    expect(p.locator("#estimate b").first).to_have_text("72")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.click('.chapters [href="#gameplay/bien"]')
    expect(p.locator(".handbook h3").last).to_have_text("Hòm ngư cụ")
    p.click('a[href="#vat-tu"]')
    p.click('[data-filter="Kiện kín"]')
    assert p.locator("#tiles .tile").count() == 12
    p.click("#tiles [data-go=container]")
    p.click("#roll")
    assert 5 <= p.locator("#sample [data-go]").count() <= 8
    assert not p.locator("#sample [data-go=container]").count()
    p.click('a[href="#cong-trinh"]')
    # The building index remembers the page containing the housing proposal.
    p.click('[data-filter="Kết cấu"]')
    p.click("#tiles [data-go=floor]")
    p.click('[data-level="4"]')
    p.select_option("#start", "1")
    p.fill("#quantity", "25")
    assert (
        "×75"
        in p.locator("#costs .parts").first.locator("[data-go=steel]").inner_text()
    )
    p.click('a[href="#can-bang"]')
    assert "213" in p.locator("#projection").inner_text()
    p.fill("#lucky", "25")
    assert "150" in p.locator("#projection").inner_text()
    p.click('a[href="#vat-tu"]')
    p.fill("#find", "van go")
    p.click("#tiles [data-go=plank]")
    p.locator("#detail [data-go=nailed]").first.click()
    expect(p.locator("#detail h2")).to_have_text("Ván đóng đinh")
    p.goto(URL + "/test/info/#vat-tu/kien-kin")
    expect(p.locator("#tiles .tile")).to_have_count(12)
    p.click('a[href="#nong-nghiep"]')
    expect(p.locator("#tiles .tile")).to_have_count(15)
    p.click(".woodShortcut")
    p.fill("#trees", "10")
    expect(p.locator("#timberResults .figures b")).to_have_text(["40", "40", "40", "0"])
    p.select_option("#rainShare", "50")
    expect(p.locator("#timberResults .figures b")).to_have_text(
        ["40", "40", "20", "20"]
    )
    p.click('a[href="#nong-nghiep"]')
    p.click('[data-filter="Kiện kín"]')
    expect(p.locator("#tiles .tile")).to_have_count(6)
    p.click("#tiles [data-go=gardenbox]")
    p.click("#roll")
    assert 3 <= p.locator("#sample [data-go]").count() <= 4
    p.locator("#detail [data-go=soil]").last.click()
    expect(p.locator("#detail h2")).to_have_text("Đất trồng")
    p.locator("#detail [data-go=grove]").first.click()
    expect(p.locator("#costs [data-go=soil] b")).to_have_text("×4")
    p.click('[data-level="2"]')
    expect(p.locator("#costs [data-go=soil]")).to_have_count(0)
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.click('#tabs a[href="#phat-trien"]')
    p.click('[data-status="Một phần"]')
    expect(p.locator(".docRows a")).to_have_count(3)
    p.click('.docRows [href="#phat-trien/lo-trinh/luoi"]')
    expect(p.locator(".docPage h2")).to_have_text("Lưới mạn, tời và máy gom")
    p.click('.docPage [href="#phat-trien/ke-hoach/cua-luoi"]')
    expect(p.locator(".docPage")).to_contain_text("12.265")
    expect(p.locator(".docPage")).to_contain_text("Khoảng hở với bè")
    p.click('.docPage [href="#phat-trien/ke-hoach/hau-can"]')
    expect(p.locator(".docHeading .docTag")).to_have_text("Đã kiểm chứng")
    p.reload()
    expect(p.locator(".docPage h2")).to_have_text("Lưới mạn và hậu cần thu gom")
    p.click('.docPage [href="#phat-trien/ke-hoach/van-hanh"]')
    expect(p.locator(".mixPlot strong")).to_have_text(["29,5", "34,3", "36,5"])
    p.select_option("#mixPlan", "WaterWithPlanks")
    assert p.locator("#mixPlan").bounding_box()["width"] > 200
    expect(p.locator(".mixPlot strong").last).to_have_text("38,3")
    p.select_option("#mixMetric", "planks")
    expect(p.locator(".mixPlot strong").last).to_have_text("9")
    p.select_option("#mixPlan", "Gather")
    expect(p.locator(".mixPlot strong")).to_have_text(["0", "0", "0"])
    p.reload()
    expect(p.locator(".mixPlot")).to_have_count(3)
    p.click('.docPage [href="#phat-trien/ke-hoach/khoi-dau"]')
    both = p.locator('[data-measure="both"] strong')
    expect(both).to_have_text(["16g 42p", "15g 39p"])
    expect(p.locator('[data-measure="netReady"]')).to_have_count(0)
    p.select_option("#openingStart", "Fish")
    p.select_option("#openingNets", "2")
    expect(p.locator('[data-measure="netReady"]')).to_have_count(1)
    p.check('[name="openingRank"][value="p90"]')
    expect(both).to_have_text(["54g 30p", "25g 30p"])
    p.reload()
    expect(both).to_have_text(["16g 42p", "15g 39p"])
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if p.locator(".docReturn").is_visible():
        p.click(".docReturn")
    p.fill("#docSearch", "van chang day")
    p.click('.docRows a[href="#gameplay/vat-lieu/16"]')
    expect(p.locator(".liveSheet h3")).to_have_text("Ván chằng dây")
    p.go_back()
    expect(p.locator("#docSearch")).to_have_value("van chang day")
    p.fill("#docSearch", "van dong dinh")
    p.click('.docRows a[href="#vat-tu/nailed"]')
    expect(p.locator("#detail h2")).to_have_text("Ván đóng đinh")
    p.click('#tabs a[href="#phat-trien"]')
    p.click('.docTabs [href="#phat-trien/tai-lieu"]')
    p.fill("#docSearch", "assign_production")
    p.click('.docRows a[href="#phat-trien/tai-lieu/lenh"]')
    expect(p.locator(".docCommands h3")).to_have_count(22)
    p.click('.docTabs [href="#phat-trien/nhat-ky"]')
    p.click('.docRows [href="#phat-trien/nhat-ky/dev"]')
    expect(p.locator(".docLead")).to_contain_text("21 vật tư")
    p.evaluate("location.hash='phat-trien/ke-hoach/cai-tao'")
    expect(p.locator(".docLead")).to_contain_text("96 người")
    p.click('.docPage [href="#gameplay/tram/4"]')
    expect(p.locator(".liveSheet")).to_contain_text("Kệ kho · 36 công")
    expect(p.locator(".liveSheet")).to_contain_text("Ô dự trữ")
    p.click('.liveSheet [href="#phat-trien/ke-hoach/giu-cho"]')
    expect(p.locator(".docLead")).to_contain_text("96/96")
    expect(p.locator(".docPage")).to_contain_text("768 lượt")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.evaluate("location.hash='phat-trien/lo-trinh/kim-loai'")
    p.click('.docPage [href="#phat-trien/ke-hoach/sat"]')
    expect(p.locator(".docPage")).to_contain_text("90 công")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.close()
    d.finish()
    print("PASS review", d.w, d.h, flush=True)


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
            except BaseException:
                d.screen("review-failure")
                raise
        b.close()
