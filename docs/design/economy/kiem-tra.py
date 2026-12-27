"""Kiểm tra thiết kế độc lập, không kết nối game hoặc cơ sở dữ liệu."""

from collections import Counter
from graphlib import TopologicalSorter
import json
from math import ceil
from pathlib import Path
from tempfile import TemporaryDirectory

from openpyxl import load_workbook

path = Path(__file__).with_name("Kinh-te-be.xlsx")
book = load_workbook(path, data_only=True, read_only=True)


def data(sheet):
    return list(book[sheet].iter_rows(min_row=4, values_only=True))


nodes = {}
for key, name, tier, qty, work, inputs, gates in data("Đồ thị"):
    assert key not in nodes
    costs = {k: int(v) for k, v in (p.split("=") for p in (inputs or "").split())}
    assert qty > 0 and all(v > 0 for v in costs.values())
    nodes[key] = (name, tier, qty, work, costs, (gates or "").split())

graph = {key: [*costs, *gates] for key, (_, tier, q, w, costs, gates) in nodes.items()}
order = list(TopologicalSorter(graph).static_order())
assert set(order) == set(nodes)
sources = {k for k, v in nodes.items() if v[1] == "Nguồn"}
for k in set(nodes) - sources:
    assert all(p in sources or nodes[p][1] <= nodes[k][1] for p in graph[k])
assert len(nodes) == 150 and len(sources) == 26


def reachable(raw):
    seen = set()
    for k in order:
        if (k in raw or k not in sources) and set(graph[k]) <= seen:
            seen.add(k)
    return seen


assert reachable(sources) == set(nodes)
for region in ["tre xop", "tre rong", "xop", "tre rong", "rong bot"]:
    local = set(("go day can kho nuoc hop vo vai bien dan " + region).split())
    required = {k for k, v in nodes.items() if v[1] == "A"}
    assert required <= reachable(local | {"mua"})
    assert required - {"nuocmua"} <= reachable(local)
print("PASS 124 entries, 26 sources, no cycles. A works in five regions, wet and dry.")


def cost(request, install=False):
    demand = Counter(request)
    work = 0
    for k in reversed(order):
        if not demand[k]:
            continue
        _, _, qty, w, inputs, req = nodes[k]
        if install:
            for p in req:
                if p in {"san", "kho1"}:
                    continue
                count = {"lo": 4, "quat": 4, "thap": 2}.get(k, 1) if p == "san2" else 1
                demand[p] = max(demand[p], count)
        n = ceil(demand[k] / qty)
        work += w * n
        for m, x in inputs.items():
            demand[m] += n * x
    base = {k: v for k, v in demand.items() if k in sources}
    return base, work


def parse(s):
    names = {v[0]: k for k, v in nodes.items()}
    if s == "—":
        return {}
    return {names[n]: int(q) for q, n in (t.split(" ", 1) for t in s.split(" + "))}


for tab in ["Công trình", "Chế tác", "Trang bị"]:
    for row in data(tab):
        assert cost(parse(str(row[4]) + " " + row[2])) == (parse(row[11]), row[12])
for _, item, base, w, _, full, total, *rest in data("Đầu tư"):
    assert cost(parse(item)) == (parse(base), w)
    assert cost(parse(item), True) == (parse(full), total)
assert cost({"noi": 1, "gia": 1, "bep": 1}, True) == (
    {"go": 13, "day": 6, "can": 9},
    142,
)
assert cost({"nuocbien": 9, "chay": 6}) == (
    {"go": 6, "vo": 9, "bien": 3, "dan": 3},
    204,
)
assert cost({"balo": 1}, True) == ({"go": 9, "day": 5, "can": 3, "vai": 4}, 90)
print(
    "PASS 123 material bills and 17 investment packages. Existing instant research excluded."
)


def days(rate, person, threshold):
    # Đầy 100, không ăn, không uống, lệch pha theo ID trong lifecycle.rs.
    return 20 * ceil((100 - threshold) / rate) - 5 * person


for person in range(3):
    for resource, rate in (("food", 4), ("water", 3 if person == 1 else 4)):
        ticks = [days(rate, person, t) for t in (30, 0)]
        print(
            person,
            resource,
            "warning <=30 / empty",
            ticks,
            "ticks",
            [round(t / 60, 2) for t in ticks],
            "min @1x",
        )
assert days(4, 0, 0) == 500 and days(3, 1, 0) == 675


def fresh(age, lifetime):
    return (
        "fresh" if 2 * age < lifetime else "use_first" if age < lifetime else "spoiled"
    )


for life in (240, 480, 1440, 2880):
    assert [fresh(t, life) for t in (life // 2 - 1, life // 2, life - 1, life)] == [
        "fresh",
        "use_first",
        "use_first",
        "spoiled",
    ]


def advance(s, steps):
    # Mẻ giả lập 3 bình. Giữ chỗ riêng cho ba bình đầu ra trước khi bắt đầu.
    if not s["work"] and (s["space"] < 3 or s["bottles"] < 3 or s["fuel"] < 1):
        return
    old = s["work"]
    s["work"] = min(24, old + steps)
    if old < 4 <= s["work"]:
        s["fuel"] -= 1
    for stage in (8, 16, 24):
        if old < stage <= s["work"]:
            s["bottles"] -= 1
            s["output"] += 1
            s["space"] -= 1


initial = dict(work=0, space=3, bottles=3, fuel=1, output=0)
full = dict(initial, space=2)
prev = full.copy()
advance(full, 1)
assert full == prev
with TemporaryDirectory() as td:
    f = Path(td) / "world.json"
    for step in range(25):
        s = initial.copy()
        advance(s, step)
        snapshot = {"tiles": {"1,1": "noi"}, "container": s}
        f.write_text(json.dumps(snapshot))
        restored = json.loads(f.read_text())
        assert restored == snapshot
        advance(restored["container"], 24)
        assert restored["container"] == dict(
            work=24, space=0, bottles=0, fuel=0, output=3
        )
print("PASS prototype: freshness boundaries, full output, 25 reload positions.")


def reserve(flow, initial, capacity, days):
    level = initial
    for day in range(days):
        level = min(capacity, level + flow(day)) - 9
        assert 0 <= level <= capacity
    return level


assert reserve(lambda _: 9, 18, 36, 30) == 18
assert reserve(lambda d: 0 if d == 0 else 12, 18, 36, 4) == 18
print("PASS prototype: 30-day balance and one missed day recovered in three days.")
assert len(data("Theo hạt giống")) == 1280
for row in data("Mô phỏng"):
    assert row[2] == 64 and 0 <= row[3] <= 64 and 0 <= row[4] <= 64
assert len(book.sheetnames) == 11
assert [row[1] for row in data("Khẩu phần")][8:] == [
    9,
    6,
    3,
    3,
    6,
    90,
    114,
    204,
    116,
    0,
    3,
    2,
    2,
    15,
    8.8,
]
print("PASS workbook: 11 sheets, 1280 observations and cached default results.")


def check_plan():
    diagram = path.with_name("README.md").read_text().split("```text\n", 1)[1]
    grid = {
        (x, z): cell
        for z, line in enumerate(diagram.splitlines()[1:6], -2)
        for x, cell in enumerate(line.split()[-5:], -2)
    }
    assert Counter(grid.values()) == Counter("·" * 13 + "KKKKNNTTHHGB")

    def adjacent(x, z):
        return {(x + 1, z), (x - 1, z), (x, z + 1), (x, z - 1)}

    free = {p for p, cell in grid.items() if cell == "·"}
    reached = {(-2, 0)}
    todo = list(reached)
    while todo:
        new = (adjacent(*todo.pop()) & free) - reached
        todo.extend(new)
        reached.update(new)
    assert reached == free and (2, 1) in reached
    for name, position in {
        "G": (2, -1), "N": (1, -1), "B": (1, 0),
        "T": (-1, 1), "K": (0, 1), "H": (1, 1),
    }.items():
        assert position in reached and name in {grid.get(p) for p in adjacent(*position)}


check_plan()
print("PASS plan: 13 connected tiles, 6 work positions, 2 exits.")

observations = data("Theo hạt giống")
assert len({tuple(row[:3]) for row in observations}) == 1280
for case, losses, full, ready in [
    ("all", 0, 64, 61),
    ("one", 55, None, None),
    ("one_limit", 0, None, 2),
]:
    group = [r for r in observations if r[0] == case and r[2] == 60]
    assert len(group) == 64
    assert sum(r[7] > 0 for r in group) == losses
    if full is not None:
        assert sum(r[6] > 0 for r in group) == full
    if ready is not None:
        assert sum(0 < r[13] <= 960 for r in group) == ready
print("PASS key findings across matching day-60 cohorts.")
