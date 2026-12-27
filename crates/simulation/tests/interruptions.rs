//! Offline paired stress runs. Interventions change only this disposable fixture.
use simulation::{Action, Balance, Game};

const DAY: u32 = 480;
#[test]
#[ignore = "paired survival report"]
fn interruptions() {
    let rules = Balance::load("").unwrap();
    for scenario in [
        "normal",
        "one",
        "delay",
        "dry",
        "dry-delay",
        "full",
        "release",
        "dry-full",
        "dry-release",
        "dry-rack",
        "dry-reserve",
        "dry-focus",
    ] {
        let mut deaths = 0;
        let mut recovered = Vec::new();
        let mut empty = 0;
        let mut stranded = 0;
        for seed in 1u32..=32 {
            let mut g = Game::default();
            g.seed_currents(|| seed.wrapping_mul(0x9e3779b9));
            if scenario == "one" {
                for person in 1..3 {
                    g.apply(
                        Action::JobPriority {
                            person,
                            skill: 0,
                            level: 0,
                        },
                        &rules,
                    )
                    .unwrap();
                }
            }
            let delay = if scenario.ends_with("delay") {
                DAY * 2
            } else {
                0
            };
            if delay > 0 {
                g.drift.fill(delay);
            }
            if scenario.starts_with("dry") {
                g.stock[4] = 0;
                for p in &mut g.people {
                    p.bottles = 0;
                }
            }
            if matches!(scenario, "dry-rack" | "dry-reserve" | "dry-focus")
                || scenario.ends_with("full")
                || scenario.ends_with("release")
            {
                g.stock[0] = ((g.storage_slots() - g.used_slots() + 1) * 99) as u16;
                assert_eq!(g.storage_slots(), g.used_slots());
            }
            if matches!(scenario, "dry-rack" | "dry-reserve" | "dry-focus") {
                g.apply(
                    Action::Refit {
                        kind: 4,
                        x: -1,
                        z: -1,
                        mode: simulation::Alter::Upgrade,
                        to: None,
                        turned: false,
                    },
                    &rules,
                )
                .unwrap();
            }
            if scenario == "dry-reserve" {
                g.apply(
                    Action::Collection {
                        item: 4,
                        rule: simulation::Collection::Reserve(15),
                    },
                    &rules,
                )
                .unwrap();
            }
            if scenario == "dry-focus" {
                for item in 0..simulation::ITEMS {
                    if !matches!(item, 3 | 4)
                        && (0..simulation::ZONES).any(|z| rules.drift_items(z).contains(&item))
                    {
                        g.apply(
                            Action::Collection {
                                item,
                                rule: simulation::Collection::Stop,
                            },
                            &rules,
                        )
                        .unwrap();
                    }
                }
            }
            let start = if scenario == "dry-release" {
                DAY
            } else if scenario == "release" {
                DAY * 2
            } else {
                delay
            };
            let mut first = None;
            let mut ran_out = false;
            for t in 0..DAY * 10 {
                if scenario.ends_with("release") && t == start {
                    g.stock[0] -= 10 * 99;
                }
                let prev = g.stock[4];
                g.apply(Action::Tick { steps: 1 }, &rules).unwrap();
                if t < delay {
                    assert_eq!(g.collected, 0);
                }
                if g.stock[4] == 0 {
                    empty += 1;
                    ran_out = true;
                }
                if t >= start && g.stock[4] > prev {
                    first.get_or_insert(t + 1 - start);
                }
                if g.ended() {
                    break;
                }
            }
            if let Some(t) = first {
                recovered.push(t);
            }
            if ran_out && g.stock[4] == 0 {
                stranded += 1;
            }
            deaths += g.people.iter().filter(|p| p.health == 0).count();
        }
        recovered.sort();
        println!(
            "{scenario}: groups with water delivery {}, median ticks {:?}, empty ticks {empty}, dry at end {stranded}, deaths {deaths}",
            recovered.len(),
            recovered.get(recovered.len().saturating_sub(1) / 2)
        );
        if scenario == "normal" {
            assert_eq!(deaths, 0);
        }
    }
}
