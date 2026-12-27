"""Offline supply experiment. Input is metal-probe.rs CSV, never live player data."""

import csv
import sys
from collections import Counter, defaultdict
from math import ceil
from random import Random
from statistics import mean

# Leaf costs include station work, not travel, waiting or dismantling.
recipes = {
    "sheet": (6, {"can": 1}),
    "bench": (28, {"plank": 6, "cord": 2, "can": 1}),
    "dismantler": (28, {"plank": 4, "cord": 2, "sheet": 2}),
    "nails": (10, {"scrap": 2}),
    "stove": (24, {"plank": 2, "cord": 1, "can": 2, "sheet": 1}),
    "charcoal": (16, {"plank": 2}),
    "forge": (
        48,
        {"plank": 4, "cord": 2, "sheet": 2, "sail": 1, "liner": 4, "nails": 2},
    ),
    "billet": (18, {"scrap": 3, "charcoal": 1}),
    "hammer": (14, {"plank": 1, "cord": 1, "billet": 1}),
    "mill": (46, {"plank": 4, "cord": 1, "sheet": 2, "billet": 3, "nails": 2}),
    "plate": (22, {"billet": 2, "charcoal": 1}),
    "axle": (14, {"plank": 2, "cord": 1, "sheet": 1}),
    "winch": (36, {"plank": 4, "cord": 3, "axle": 1, "plate": 1}),
    "wreck": (24, {"pull": 1}),
    "steel": (20, {"wreck": 2}),
    "wire": (16, {"wreck": 1}),
    "electro": (42, {"plank": 4, "sheet": 2, "steel": 2, "wire": 2}),
    "motor": (32, {"steel": 1, "wire": 2, "axle": 1}),
    "coil": (10, {"sheet": 1}),
    "still": (34, {"plank": 3, "cord": 2, "can": 2, "sheet": 1, "coil": 1}),
}


def expand(item):
    if item not in recipes:
        return Counter({item: 1})
    work, bill = recipes[item]
    return sum(
        (expand(k) for k, n in bill.items() for _ in range(n)), Counter(work=work)
    )


start = expand("bench") + expand("dismantler")
forge = start + expand("stove") + expand("forge")
plate = forge + expand("hammer") + expand("mill") + expand("plate")
assert plate == Counter(plank=35, cord=9, can=10, scrap=26, sail=1, liner=4, work=512)
# The first plate is built into the winch. The first steel sheet is used in the workshop.
winch = plate - expand("plate") + expand("winch")
for name, bill in [
    ("winch", winch),
    ("steel", winch + expand("steel")),
    ("electro", winch + expand("electro")),
    ("motor", winch + expand("electro") + expand("motor")),
]:
    print(name, dict(bill))
assert winch + expand("electro") + expand("motor") == Counter(
    plank=47, cord=14, can=14, sail=1, liner=4, scrap=26, pull=10, work=1038
)
goals = {
    "nails": start + expand("nails"),
    "forge": forge,
    "plate": plate,
    "water_first": plate + expand("still"),
}
for name, bill in goals.items():
    print(name, dict(bill))

# No parallelism. Reserve plain stock even when the recovered base item is useful.
# Each entry is a cumulative bill plus additional, unattended waiting ticks.
stages = [
    (start, 0),
    (start + expand("stove"), 0),
    (forge, 0),
    (forge + expand("hammer"), 52),
    (forge + expand("hammer") + expand("mill"), 156),
    (plate, 160),
    (winch, 0),
]
assert sum(wait for _, wait in stages) == 7 * 40 + 6 * 12 + 16
series = defaultdict(list)
for row in csv.DictReader(sys.stdin):
    d = {k: int(v) for k, v in row.items()}
    key = d.pop("crew"), d.pop("seed")
    series[key]  # include even a crew lost before the first observation
    if d.pop("alive") == 3:
        d.pop("day")
        series[key].append(d)
assert len(series) == 384


# One mutually exclusive variant per item. Reuse the same draws across policies.
def trial(crew, seed, repeat, per_cent):
    rng = Random(100000 * crew + 100 * seed + repeat)
    prev = Counter()
    totals = Counter(plank=8, cord=3, can=1)
    result = {}
    attached = Counter()
    stage = 0
    finish = {60: 0.0, 120: 0.0, 240: 0.0}
    for day, row in enumerate(series[crew, seed], 1):
        totals.update(Counter(row) - prev)
        for k in ("plank", "cord", "foam"):
            for _ in range(row[k] - prev[k]):
                draw = rng.random() * 100
                if k == "plank" and draw >= 94:
                    totals["liner"] += 1
                    attached["plank"] += 1
                elif k == "foam" and draw >= 94:
                    totals["copper"] += 1
                elif draw < per_cent[k]:
                    totals["scrap"] += 1 if k == "plank" else 2
                    attached[k] += 1
        if crew == 2 and stage < len(stages):
            while stage < len(stages):
                bill, wait = stages[stage]
                if any(
                    totals[k] - attached[k] < qty
                    for k, qty in bill.items()
                    if k != "work"
                ):
                    break
                before = stages[stage - 1][0] if stage else Counter()
                due = bill - before
                labor = due["work"] + 6 * due["scrap"] + 10 * due["liner"]
                for budget, previous in finish.items():
                    finish[budget] = max(previous, day) + labor / budget + wait / 480
                    if bill == winch and budget == 120:
                        # A hypothetical one-day wait for a reachable wreck. Two successful pulls.
                        end = finish[budget] + 1 + expand("steel")["work"] / budget
                        if end <= 30:
                            result["steel120"] = ceil(end)
                    if bill == plate and finish[budget] <= 30:
                        result["finish" + str(budget)] = ceil(finish[budget])
                stage += 1
        prev = Counter(row)
        if day == 5:
            result.update(
                scrap5=totals["scrap"], liner5=totals["liner"], copper5=totals["copper"]
            )
        for name, cost in goals.items():
            if name not in result and all(
                totals[k] >= v for k, v in cost.items() if k != "work"
            ):
                result[name] = day
    return result


for name, rates in (("slow", (3, 2, 3)), ("base", (6, 4, 6)), ("fast", (9, 6, 9))):
    for crew in [3, 2, 1]:
        runs = [
            trial(crew, seed, r, dict(zip(("plank", "cord", "foam"), rates)))
            for seed in range(1, 129)
            for r in range(8)
        ]
        print(
            name,
            crew,
            "crew",
            "intact30",
            sum(len(series[crew, i]) == 30 for i in range(1, 129)),
        )
        print(
            "means at day 5:",
            *[
                round(mean(a[k] for a in runs if k in a), 2)
                for k in ("scrap5", "liner5", "copper5")
            ],
        )
        for key in list(goals) + (
            ["finish60", "finish120", "finish240", "steel120"] if crew == 2 else []
        ):
            vals = sorted(r.get(key, 31) for r in runs)
            print(
                key,
                "p10/50/90",
                *[vals[ceil(len(vals) * q) - 1] for q in (0.1, 0.5, 0.9)],
                "by day 5/10/20/30",
                *[
                    round(100 * sum(v <= d for v in vals) / len(vals), 1)
                    for d in [5, 10, 20, 30]
                ],
            )
