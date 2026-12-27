use simulation::{Action::*, Balance, Collection, Game};
fn main() {
    let r = Balance::load("").unwrap();
    println!(
        "case,seed,day,alive,retrieved,slots,first_full,first_loss,bench,rain,dry,food,core,five,plank,cord,can,ration,canteen,recorder,bamboo,empty,foam,kelp,sailcloth,pumice"
    );
    for case in [
        "all",
        "two",
        "one",
        "none",
        "limit",
        "reserve",
        "one_limit",
        "one_reserve",
        "hai",
        "minh",
    ] {
        for i in 1u32..=64 {
            let mut g = Game::default();
            g.seed_currents(|| i.wrapping_mul(0x9e3779b9));
            let off = match case {
                "two" => vec![0],
                "one" | "one_limit" | "one_reserve" => vec![0, 2],
                "hai" => vec![0, 1],
                "minh" => vec![1, 2],
                "none" => vec![0, 1, 2],
                _ => vec![],
            };
            for person in off {
                g.apply(
                    JobPriority {
                        person,
                        skill: 0,
                        level: 0,
                    },
                    &r,
                )
                .unwrap();
            }
            if case.ends_with("limit") || case.ends_with("reserve") {
                for (item, &cap) in [64, 32, 12, 18, 24, 6, 8, 0, 4, 8, 12, 4]
                    .iter()
                    .enumerate()
                {
                    if item == 7 {
                        continue;
                    }
                    g.apply(
                        simulation::Action::Collection {
                            item,
                            rule: if case.ends_with("reserve") && [3, 4].contains(&item) {
                                Collection::Reserve(cap)
                            } else {
                                Collection::Limit(cap)
                            },
                        },
                        &r,
                    )
                    .unwrap();
                }
            }
            let (mut full, mut loss, mut bench, mut rain) = (0, 0, 0, 0);
            let mut thresholds = [0u32; 4];
            for d in 1..=60 {
                for _ in 0..40 {
                    if g.ended() {
                        break;
                    }
                    g.apply(Tick { steps: 12 }, &r).unwrap();
                    for (i, (wood, rope, can, cloth)) in
                        [(9, 4, 5, 0), (10, 4, 5, 0), (13, 6, 9, 0), (15, 8, 10, 2)]
                            .into_iter()
                            .enumerate()
                    {
                        if thresholds[i] == 0
                            && g.qty(0) >= wood
                            && g.qty(1) >= rope
                            && g.qty(2) >= can
                            && g.qty(10) >= cloth
                        {
                            thresholds[i] = g.ticks;
                        }
                    }
                    if g.used_slots() >= g.storage_slots() && full == 0 {
                        full = g.ticks;
                    }
                    if g.people.iter().any(|p| p.health == 0) && loss == 0 {
                        loss = g.ticks;
                    }
                    if g.qty(0) >= 8
                        && g.qty(1) >= 4
                        && g.qty(2) >= 2
                        && g.qty(10) >= 2
                        && bench == 0
                    {
                        bench = g.ticks;
                    }
                    if g.qty(0) >= 2
                        && g.qty(1) >= 2
                        && g.qty(2) >= 1
                        && g.qty(10) >= 2
                        && rain == 0
                    {
                        rain = g.ticks;
                    }
                }
                if [1, 2, 3, 5, 10, 20, 30, 45, 60].contains(&d) {
                    print!(
                        "{case},{i},{d},{},{},{},{full},{loss},{bench},{rain}",
                        g.people.iter().filter(|p| p.health > 0).count(),
                        g.collected,
                        g.used_slots()
                    );
                    for t in thresholds {
                        print!(",{t}");
                    }
                    for k in 0..12 {
                        print!(",{}", g.qty(k));
                    }
                    println!();
                }
            }
        }
    }
}
