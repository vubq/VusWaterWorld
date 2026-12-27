//! No synthetic grants. Start from the server's default and issue only public player actions.
use super::{DAY, DAYS, GROUPS, MEAL, Plan, RULES, Report, WATER, schedule, step};
use serde_json::{Value, json};
use simulation::{Action, Game};

type Plot = (usize, i16, i16);
const BENCH: Plot = (5, 0, 1);
const STILL: Plot = (6, 0, -2);
const ROD: Plot = (7, 2, 0);
const STOVE: Plot = (8, 2, 1);
const SPLIT: Plot = (9, 0, 2);
const NETS: [Plot; 2] = [(10, -2, 2), (10, -2, -2)];
const FLOOR_LIMIT: usize = 12;

#[derive(Default, Debug, PartialEq)]
struct Opening {
    report: Report,
    first_meal: Option<u32>,
    first_water: Option<u32>,
    stations: Option<u32>,
    nets: Option<u32>,
    floors: usize,
    late: usize,
}
fn place(g: &mut Game, (kind, x, z): Plot) {
    g.apply(Action::Build { kind, x, z }, &RULES).unwrap();
}

fn order(g: &mut Game, (_, x, z): Plot, item: usize, quantity: u16) {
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
    .unwrap()
}

fn idle(g: &Game, plot: Plot) -> bool {
    g.buildings.contains(&plot) && !g.production.iter().any(|o| (o.x, o.z) == (plot.1, plot.2))
}

fn prepare_parts(g: &mut Game, report: &Report) {
    // Count finished components even after a builder has removed them from stock.
    if idle(g, BENCH) {
        if report.delivered[12] < 2 {
            order(g, BENCH, 12, 2 - report.delivered[12])
        } else if report.delivered[13] == 0 {
            order(g, BENCH, 13, 1)
        }
    }
    if g.sites
        .iter()
        .any(|s| s.kind == 10 && s.worker.is_none() && s.order.work == 0)
        && idle(g, SPLIT)
    {
        if (g.qty(18) < 3 || g.qty(8) < 2) && g.qty(19) > 0 {
            order(g, SPLIT, 18, 1)
        } else if (g.qty(6) < 2 || g.qty(1) < 2) && g.qty(20) > 0 {
            order(g, SPLIT, 6, 1)
        }
    }
}

fn run_opening(seed: u32, plan: Plan, nets: usize) -> (Opening, Game) {
    let mut g = Game::default();
    g.prepare(&RULES);
    g.seed_currents(|| seed.wrapping_mul(0x9e3779b9));
    let mut log = Opening::default();
    let chain = if matches!(plan, Plan::WaterFirst | Plan::WaterWithPlanks) {
        [BENCH, SPLIT, STILL, ROD, STOVE]
    } else {
        [ROD, STOVE, SPLIT, BENCH, STILL]
    };
    for _ in 0..DAYS * DAY {
        if g.ended() {
            break;
        }
        // Sequential station requests, then nets. A floor request is independent.
        if !g.sites.iter().any(|s| s.kind != 0)
            && let Some(&plot) = chain
                .iter()
                .chain(&NETS[..nets])
                .find(|p| !g.buildings.contains(p))
        {
            place(&mut g, plot);
        }
        if g.ticks >= DAY
            && log.floors < FLOOR_LIMIT
            && !g.sites.iter().any(|s| s.kind == 0)
            && g.ticks >= DAY + log.floors as u32 * (DAY / 3)
        {
            let x = 3 + (log.floors / 4) as i16;
            let z = [-2, -1, 1, 2][log.floors % 4];
            place(&mut g, (0, x, z));
        }
        prepare_parts(&mut g, &log.report);
        // Construction order already controls the start time of the two food chains.
        schedule(&mut g, plan, &log.report, 0);
        step(&mut g, &mut log.report);
        g.prepare(&RULES);
        log.floors = g.buildings.iter().filter(|b| b.0 == 0).count();
        // Count a slot as late once, at the deadline for the corresponding tile.
        if g.ticks > DAY
            && g.ticks.is_multiple_of(DAY / 3)
            && log.floors < ((g.ticks - DAY) / (DAY / 3)) as usize
        {
            log.late += 1;
        }
        if log.report.delivered[MEAL] > 0 {
            log.first_meal.get_or_insert(g.ticks);
        }
        if log.report.delivered[WATER] > 0 {
            log.first_water.get_or_insert(g.ticks);
        }
        if chain.iter().all(|p| g.buildings.contains(p)) {
            log.stations.get_or_insert(g.ticks);
        }
        if nets > 0 && g.scoops.len() == nets {
            log.nets.get_or_insert(g.ticks);
        }
    }
    assert!(log.report.delivered[12] <= 2 && log.report.delivered[13] <= 1);
    assert!(log.report.delivered[MEAL] <= log.report.delivered[super::FISH]);
    assert!(
        log.report.batches[MEAL] + log.report.batches[WATER] <= log.report.delivered[super::FUEL]
    );
    if g.buildings.contains(&STILL) {
        assert_eq!(&log.report.delivered[12..14], &[2, 1]);
        assert_eq!((g.qty(12), g.qty(13)), (0, 0));
    }
    log.report.lost = g.people.iter().any(|p| p.health == 0);
    (log, g)
}

// Include unfinished groups in the denominator. A missing milestone is
// right-censored at the horizon and cannot be counted as an early completion.
fn milestone(runs: &[Opening], metric: fn(&Opening) -> Option<u32>) -> Value {
    let mut values: Vec<_> = runs.iter().filter_map(metric).collect();
    values.sort_unstable();
    let rank = |percent: usize| {
        values
            .get((percent * runs.len()).div_ceil(100) - 1)
            .copied()
    };
    json!({"reached":values.len(),"median":rank(50),"p90":rank(90)})
}

#[test]
fn incomplete_groups_cannot_shorten_opening_times() {
    let runs: Vec<_> = [Some(80), None, Some(51), None]
        .into_iter()
        .map(|first_meal| Opening {
            first_meal,
            ..Default::default()
        })
        .collect();
    assert_eq!(
        milestone(&runs, |r| r.first_meal),
        json!({"reached":2,"median":80,"p90":null})
    );
}

#[test]
fn first_batches_follow_construction_and_deliveries() {
    let (r, g) = run_opening(7, Plan::FishWithPlanks, 1);
    assert!(r.first_meal.is_some() && r.first_water.is_some(), "{r:?}");
    assert!(g.buildings.contains(&STILL));
    assert!(r.first_water.unwrap() > r.stations.unwrap());
    assert!(r.floors <= FLOOR_LIMIT);
    assert_eq!(r.report.batches[MEAL] * 2, r.report.delivered[MEAL]);
    assert_eq!(r.report.batches[WATER] * 3, r.report.delivered[WATER]);
    assert_eq!((r, g), run_opening(7, Plan::FishWithPlanks, 1));
}

#[test]
#[ignore = "paired measurements from the initial stock, including construction"]
fn opening_sweep() {
    let mut rows = vec![];
    for (plain, backup) in [
        (Plan::FishFirst, Plan::FishWithPlanks),
        (Plan::WaterFirst, Plan::WaterWithPlanks),
    ] {
        for nets in 0..=2 {
            let mut baseline = vec![];
            for plan in [plain, backup] {
                let mut runs = vec![];
                let mut delayed = 0;
                for seed in 1..=GROUPS {
                    let (r, g) = run_opening(seed, plan, nets);
                    if plan == plain {
                        baseline.push((r.floors, g.voyage.clone()));
                    } else {
                        let (floors, path) = &baseline[(seed - 1) as usize];
                        assert_eq!(&g.voyage, path);
                        delayed += floors.saturating_sub(r.floors);
                    }
                    runs.push(r);
                }
                let sum = |metric: fn(&Opening) -> u32| runs.iter().map(metric).sum::<u32>();
                let row = json!({
                    "plan":format!("{plan:?}"),"nets":nets,
                    "meal":milestone(&runs,|r|r.first_meal),
                    "water":milestone(&runs,|r|r.first_water),
                    "both":milestone(&runs,|r|Some(r.first_meal?.max(r.first_water?))),
                    "late":sum(|r|r.late as u32),
                    "stations":milestone(&runs,|r|r.stations),
                    "netReady":milestone(&runs,|r|r.nets),
                    "meals":sum(|r|r.report.delivered[MEAL].into()),
                    "bottles":sum(|r|r.report.delivered[WATER].into()),
                    "planks":sum(|r|r.report.planks.into()),
                    "floors":sum(|r|r.floors as u32),
                    "behind":delayed,
                    "empty":sum(|r|u32::from(r.report.empty_ticks>0)),
                    "lost":sum(|r|u32::from(r.report.lost)),
                });
                println!("{row}");
                rows.push(row);
            }
        }
    }
    if let Some(path) = std::env::var_os("VWW_OPENING_REPORT") {
        let result = json!({"groups":GROUPS,"days":DAYS,"dayTicks":DAY,"floorLimit":FLOOR_LIMIT,"rows":rows});
        std::fs::write(path, serde_json::to_string_pretty(&result).unwrap() + "\n").unwrap();
    }
}
