//! Paired offline workloads with either existing stations or a fresh raft. Orders, inputs,
//! collection, rest and deliveries follow the same simulation as a live account.
#[path = "mixed_supply/opening.rs"]
mod opening;

use simulation::{Action, Balance, Game, Scoop};
use std::sync::LazyLock;

static RULES: LazyLock<Balance> = LazyLock::new(|| Balance::load("").unwrap());
const DAY: u32 = 480;
const DAYS: u32 = 5;
const GROUPS: u32 = 32;
const FUEL: usize = 14;
const FISH: usize = 15;
const MEAL: usize = 3;
const WATER: usize = 4;

#[derive(Clone, Copy, Debug, PartialEq)]
enum Plan {
    Gather,
    WaterFirst,
    FishFirst,
    Singles,
    WaterWithPlanks,
    FishWithPlanks,
}

#[derive(Debug, Default, PartialEq)]
struct Report {
    delivered: [u16; simulation::ITEMS],
    batches: [u16; simulation::ITEMS],
    wet: u32,
    fuel_wait: u32,
    bottle_wait: u32,
    fish_wait: u32,
    empty_ticks: u32,
    stock: [u16; 2],
    lost: bool,
    collected: u32,
    planks: u16,
    fuel_only: u32,
}
fn start(seed: u32, nets: usize) -> Game {
    let mut g = Game::default();
    g.seed_currents(|| seed.wrapping_mul(0x9e3779b9));
    // Clear both upstream rails, leave the starting warehouse and crew cells free.
    g.buildings
        .extend([(9, 0, 2), (6, 0, -2), (7, 2, 0), (8, 2, 1), (5, 0, 1)]);
    for z in [2, -2].into_iter().take(nets) {
        g.buildings.push((10, -2, z));
        g.scoops.push(Scoop {
            x: -2,
            z,
            items: vec![],
            worker: None,
        });
    }
    g
}

// Release the same daily targets, half a day apart. An unfinished order
// keeps its place. Never cancel work or inject missing fuel, bottles or fish.
fn schedule(g: &mut Game, plan: Plan, report: &Report, stagger: u32) {
    if plan == Plan::Gather {
        return;
    }
    let single = plan == Plan::Singles;
    let fish_first = matches!(plan, Plan::FishFirst | Plan::FishWithPlanks);
    let fallback = matches!(plan, Plan::WaterWithPlanks | Plan::FishWithPlanks);
    let water_delay = if fish_first { stagger } else { 0 };
    let fish_delay = stagger - water_delay;
    for (x, z, item, per_day, delay) in [
        (0, 2, FUEL, if single { 15 } else { 6 }, 0),
        (2, 0, FISH, 6, fish_delay),
        (2, 1, MEAL, 6, fish_delay),
        (0, -2, WATER, 9, water_delay),
    ] {
        if g.ticks < delay || g.production.iter().any(|o| o.recipe.item == item) {
            continue;
        }
        let target = (((g.ticks - delay) / DAY + 1) as u16) * per_day;
        let remaining = target - report.delivered[item];
        if remaining == 0 {
            continue;
        }
        // Limit fuel to one active order so switching sources never cancels a job.
        // Reserve one floor's worth of planks in the fallback variants.
        let (x, z) = if item == FUEL && fallback && g.qty(17) == 0 {
            if g.qty(0) <= 4 {
                continue;
            }
            (0, 1)
        } else {
            (x, z)
        };
        if !g
            .buildings
            .iter()
            .any(|&(kind, a, b)| kind != 0 && (a, b) == (x, z))
            || g.production.iter().any(|o| (o.x, o.z) == (x, z))
        {
            continue;
        }
        let quantity = if item == FUEL || (single && matches!(item, MEAL | WATER)) {
            1
        } else {
            remaining.min(per_day)
        };
        g.apply(
            Action::Produce {
                x,
                z,
                item,
                quantity,
                person: None,
            },
            &RULES,
        )
        .unwrap();
    }
}

fn step(g: &mut Game, r: &mut Report) {
    // The last delivery removes an order immediately. Remember its size
    // before tick, then count only the change in completed units.
    let mut pending = [(0, 0); simulation::ITEMS];
    let mut from_plank = false;
    for o in &g.production {
        assert_eq!(pending[o.recipe.item], (0, 0));
        from_plank |= o.recipe.item == FUEL && o.recipe.input == Some(0);
        pending[o.recipe.item] = (o.completed, o.quantity);
        if o.worker.is_some() || o.loaded || o.delivery.is_some() {
            continue;
        }
        let size = o.recipe.batch.min(o.quantity - o.completed);
        if o.recipe.input == Some(FUEL) && g.qty(FUEL) == 0 {
            r.fuel_wait += 1;
            if o.recipe.unit.is_some_and(|k| g.qty(k) >= size) {
                r.fuel_only += 1;
            }
        }
        if o.recipe.item == WATER && g.qty(7) < size {
            r.bottle_wait += 1;
        }
        if o.recipe.item == MEAL && g.qty(FISH) < size {
            r.fish_wait += 1;
        }
    }
    g.apply(Action::Tick { steps: 1 }, &RULES).unwrap();
    for k in [FUEL, FISH, MEAL, WATER, 12, 13] {
        let (before, total) = pending[k];
        if total == 0 {
            continue;
        }
        let after = g
            .production
            .iter()
            .find(|o| o.recipe.item == k)
            .map_or(total, |o| o.completed);
        if after > before {
            r.delivered[k] += after - before;
            r.batches[k] += 1;
            if k == FUEL && from_plank {
                r.planks += after - before;
            }
        }
    }
    r.wet += g.people.iter().filter(|p| p.swimming).count() as u32;
    r.empty_ticks += u32::from(g.qty(MEAL) == 0 || g.qty(WATER) == 0);
}

fn run(seed: u32, plan: Plan, nets: usize, days: u32) -> (Report, Game) {
    let mut g = start(seed, nets);
    let mut r = Report::default();
    for _ in 0..days * DAY {
        if g.ended() {
            break;
        }
        schedule(&mut g, plan, &r, DAY / 2);
        step(&mut g, &mut r);
    }
    r.lost = g.people.iter().any(|p| p.health == 0);
    r.stock = [g.qty(MEAL), g.qty(WATER)];
    r.collected = g.collected;
    assert!(r.delivered[MEAL] <= r.delivered[FISH]);
    // Each delivered hot batch took one bundle. The only other bundles
    // outside the depot can be in the two active hot batches.
    let outstanding = r.delivered[FUEL] - r.batches[MEAL] - r.batches[WATER] - g.qty(FUEL);
    assert!(outstanding <= 2);
    assert!(r.planks <= r.delivered[FUEL]);
    assert!(r.delivered[MEAL] <= 6 * days as u16 && r.delivered[WATER] <= 9 * days as u16);
    (r, g)
}

#[test]
fn mixed_supply_replays_and_tracks_real_batches() {
    let (r, g) = run(7, Plan::WaterFirst, 2, 2);
    assert_eq!((r, g), run(7, Plan::WaterFirst, 2, 2));
    for (plan, meal_size, water_size) in [(Plan::WaterFirst, 2, 3), (Plan::Singles, 1, 1)] {
        let (r, _) = run(7, plan, 2, 2);
        assert!(r.delivered[MEAL] > 0 && r.delivered[WATER] > 0, "{r:?}");
        assert_eq!(r.delivered[MEAL], r.batches[MEAL] * meal_size);
        assert_eq!(r.delivered[WATER], r.batches[WATER] * water_size);
    }
}

#[test]
#[ignore = "paired logistics measurement across 576 groups"]
fn mixed_supply_sweep() {
    let mut rows = vec![];
    for plan in [
        Plan::Gather,
        Plan::WaterFirst,
        Plan::FishFirst,
        Plan::Singles,
        Plan::WaterWithPlanks,
        Plan::FishWithPlanks,
    ] {
        let mut baseline = Vec::new();
        for nets in 0..=2 {
            let mut runs = Vec::new();
            let mut wins = [0; 3];
            for seed in 1..=GROUPS {
                let (r, g) = run(seed, plan, nets, DAYS);
                let units = r.delivered[MEAL] + r.delivered[WATER];
                if nets == 0 {
                    baseline.push((units, g.voyage.clone()))
                }
                let (reference, path) = &baseline[(seed - 1) as usize];
                assert_eq!(&g.voyage, path);
                wins[match units.cmp(reference) {
                    std::cmp::Ordering::Less => 0,
                    std::cmp::Ordering::Equal => 1,
                    std::cmp::Ordering::Greater => 2,
                }] += 1;
                runs.push(r);
            }
            let sum = |metric: fn(&Report) -> u32| runs.iter().map(metric).sum::<u32>();
            let totals = serde_json::json!({
                "plan":format!("{plan:?}"), "nets":nets,
                "swim":sum(|r| r.wet), "haul":sum(|r|r.collected),
                "fish":sum(|r|r.delivered[FISH].into()),
                "meals":sum(|r|r.delivered[MEAL].into()),"water":sum(|r|r.delivered[WATER].into()),
                "kitchen":sum(|r|r.batches[MEAL].into()),"still":sum(|r|r.batches[WATER].into()),
                "stockMeals":sum(|r|r.stock[0].into()),"stockWater":sum(|r|r.stock[1].into()),
                "fuelWait":sum(|r|r.fuel_wait),"fuelOnly":sum(|r|r.fuel_only),
                "bottleWait":sum(|r|r.bottle_wait),"fishWait":sum(|r|r.fish_wait),
                "empty":sum(|r|u32::from(r.empty_ticks>0)), "losses":sum(|r|u32::from(r.lost)),
                "fuel":sum(|r|r.delivered[FUEL].into()),"planks":sum(|r|r.planks.into()),
                "paired":wins
            });
            println!("{totals}");
            rows.push(totals);
        }
    }
    // Normal test runs never write to the repository. Export only on request.
    if let Some(path) = std::env::var_os("VWW_MIXED_REPORT") {
        let report = serde_json::json!({"groups":GROUPS,"days":DAYS,"rows":rows});
        std::fs::write(path, serde_json::to_string_pretty(&report).unwrap() + "\n").unwrap();
    }
}
