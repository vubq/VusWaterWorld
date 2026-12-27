//! Offline paired replay. Empty pockets and excess planks belong to this fixture only.
use simulation::{Action, Alter, Balance, Game};

const DAY: u32 = 480;
const GROUPS: u32 = 32;
#[derive(Debug, Clone, Copy)]
enum Case {
    Water,
    Food,
    Both,
    LastSlot,
    Full,
    Rack,
    Floor,
    Control,
}

fn start(case: Case, seed: u32, rules: &Balance) -> Game {
    let mut g = Game::default();
    g.seed_currents(|| seed.wrapping_mul(0x9e3779b9));
    if matches!(case, Case::Control) {
        return g;
    }
    if !matches!(case, Case::Food) {
        g.stock[4] = 0;
        for p in &mut g.people {
            p.bottles = 0;
        }
    }
    if matches!(case, Case::Food | Case::Both | Case::LastSlot) {
        g.stock[3] = 0;
        for p in &mut g.people {
            p.meals = 0;
        }
    }
    let free = match case {
        Case::Full | Case::Rack => 0,
        Case::Both => 2,
        _ => 1,
    };
    g.stock[0] = ((g.storage_slots() - g.used_slots() + 1 - free) * 99) as u16;
    assert_eq!(g.used_slots() + free, g.storage_slots());
    if matches!(case, Case::Rack) {
        g.apply(
            Action::Refit {
                kind: 4,
                x: -1,
                z: -1,
                mode: Alter::Upgrade,
                to: None,
                turned: false,
            },
            rules,
        )
        .unwrap();
    }
    if matches!(case, Case::Floor) {
        g.apply(
            Action::Build {
                kind: 0,
                x: 3,
                z: 0,
            },
            rules,
        )
        .unwrap();
    }
    g
}

#[test]
#[ignore = "paired reserve stress report"]
fn reserve_sweep() {
    let rules = Balance::load("").unwrap();
    for case in [
        Case::Control,
        Case::Water,
        Case::Food,
        Case::Both,
        Case::LastSlot,
        Case::Full,
        Case::Rack,
        Case::Floor,
    ] {
        let mut alive = 0;
        let mut launches = 0;
        let mut goods = 0;
        let mut first = Vec::new();
        let mut built = Vec::new();
        for seed in 1..=GROUPS {
            let mut g = start(case, seed, &rules);
            let mut supplied = [g.qty(3) > 0, g.qty(4) > 0];
            let mut supplied_at = None;
            let mut built_at = None;
            for _ in 0..10 * DAY {
                let before = g
                    .people
                    .iter()
                    .filter(|p| p.swimming)
                    .fold(0usize, |mask, p| mask | (1 << p.id));
                g.apply(Action::Tick { steps: 1 }, &rules).unwrap();
                assert!(g.used_slots() <= g.storage_slots());
                launches += g
                    .people
                    .iter()
                    .filter(|p| p.swimming && before & (1 << p.id) == 0)
                    .count();
                for (i, ready) in supplied.iter_mut().enumerate() {
                    *ready |= g.qty(i + 3) > 0;
                }
                if supplied == [true, true] {
                    supplied_at.get_or_insert(g.ticks);
                }
                if g.sites.is_empty() && matches!(case, Case::Floor | Case::Rack) {
                    built_at.get_or_insert(g.ticks);
                }
                if g.ended() {
                    break;
                }
            }
            alive += g.people.iter().filter(|p| p.health > 0).count();
            goods += g.collected;
            first.extend(supplied_at);
            built.extend(built_at);
        }
        first.sort();
        built.sort();
        let rank = GROUPS as usize / 2 - 1;
        println!(
            "{case:?} alive={alive} trips={launches} goods={goods} supplied={} p50={:?} built={} build50={:?}",
            first.len(),
            first.get(rank),
            built.len(),
            built.get(rank)
        );
    }
}

fn near_full() -> Game {
    let mut g = Game::default();
    g.drift.fill(99999);
    g.stock = [45 * 99, 1, 1, 0, 0, 1];
    assert_eq!(g.used_slots(), 48);
    g
}
#[test]
fn protect_one_stack_of_each_without_creating_goods() {
    let mut g = near_full();
    assert_eq!(g.room_for(0), 0);
    assert_eq!(g.room_for(1), 98);
    assert_eq!(g.room_for(3), 99);
    assert_eq!(g.room_for(4), 99);
    let mut pending = [0; simulation::ITEMS];
    pending[4] = 1;
    assert_eq!(g.room_for_after(3, &pending), 99);
    assert_eq!(g.room_for_after(4, &pending), 98);
    assert_eq!(g.room_for_after(8, &pending), 0);
    g.stock[3] = 99;
    assert_eq!(g.room_for(3), 0);
    assert_eq!(g.room_for(4), 99);
    g.stock[4] = 1;
    assert_eq!(g.used_slots(), 50);
    assert_eq!(g.room_for(4), 98);
    g.stock[4] = 0;
    assert_eq!(g.room_for(6), 0);
}
#[test]
fn overflow_waits_without_blocking_water() {
    let mut g = near_full();
    let mut other = [0; simulation::ITEMS];
    other[6] = 3;
    other[8] = 4;
    let mut water = [0; simulation::ITEMS];
    water[4] = 2;
    g.drops = vec![(0, 0, other), (0, 0, water)];
    assert!(g.room_for_after(4, &other) > 0);
    g.apply(Action::Tick { steps: 1 }, &Balance::load("").unwrap())
        .unwrap();
    assert_eq!(g.qty(4), 2);
    assert_eq!(g.drops, vec![(0, 0, other)]);
    g.buildings.push((4, 1, 1));
    g.apply(Action::Tick { steps: 1 }, &Balance::load("").unwrap())
        .unwrap();
    assert_eq!((g.qty(6), g.qty(8)), (3, 4));
    assert!(g.drops.is_empty());
}
#[test]
fn no_phantom_stack_when_a_pending_item_has_no_slot() {
    let mut g = near_full();
    let mut pending = [0; simulation::ITEMS];
    pending[6] = 1;
    assert_eq!(g.room_for_after(6, &pending), 0);
    g.stock[0] += 99;
    assert_eq!(g.room_for(3), 0);
    assert_eq!(g.room_for(4), 99);
    g.stock[0] += 99;
    assert_eq!(g.room_for(4), 0);
    assert_eq!(g.room_for(3), 0);
    assert_eq!(g.used_slots(), g.storage_slots());
}

#[test]
fn batch_and_dismantle_must_leave_the_two_vacancies() {
    let mut g = near_full();
    let rules = Balance::load("").unwrap();
    g.buildings.extend([(5, 1, 2), (4, 1, -2)]);
    g.stock[2] = 2;
    g.stock[0] -= 5;
    g.stock[5] = 100;
    assert_eq!(g.used_slots(), 49);
    assert!(
        g.apply(
            Action::Refit {
                kind: 4,
                x: 1,
                z: -2,
                mode: Alter::Dismantle,
                to: None,
                turned: false
            },
            &rules
        )
        .is_err()
    );
    g.buildings.pop();
    g.stock[5] = 1;
    g.apply(
        Action::Produce {
            x: 1,
            z: 2,
            item: 12,
            quantity: 1,
            person: None,
        },
        &rules,
    )
    .unwrap();
    for _ in 0..3 {
        g.apply(Action::Tick { steps: 12 }, &rules).unwrap();
    }
    assert_eq!(g.qty(12), 0);
    assert_eq!(g.qty(2), 2);
    g.stock[2] = 1;
    for _ in 0..6 {
        g.apply(Action::Tick { steps: 12 }, &rules).unwrap();
    }
    assert_eq!(g.qty(12), 1);
    assert_eq!(g.used_slots(), 48);
}

#[test]
fn water_batch_can_claim_last_vacancy_after_reload() {
    let mut g = near_full();
    let rules = Balance::load("").unwrap();
    g.buildings.push((6, 0, -2));
    g.stock[5] = 0;
    g.extra[7 - 6] = 4;
    g.extra[14 - 6] = 2;
    assert_eq!(g.used_slots(), 49);
    g.apply(
        Action::Produce {
            x: 0,
            z: -2,
            item: 4,
            quantity: 3,
            person: None,
        },
        &rules,
    )
    .unwrap();
    for _ in 0..36 {
        g.apply(Action::Tick { steps: 1 }, &rules).unwrap();
        let mut copy: Game = serde_json::from_slice(&serde_json::to_vec(&g).unwrap()).unwrap();
        copy.upgrade(11).unwrap();
        assert_eq!(g, copy);
        g = copy;
        if g.production.is_empty() {
            break;
        }
    }
    assert!(g.production.is_empty());
    assert_eq!(
        g.qty(4) + g.people.iter().map(|p| p.bottles).sum::<u16>(),
        3
    );
    assert_eq!(g.qty(7), 1);
    assert_eq!(g.qty(14), 1);
}
