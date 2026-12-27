use simulation::{
    Action::{self, *},
    Balance, Game,
};
use std::sync::LazyLock;
static RULES: LazyLock<Balance> = LazyLock::new(|| Balance::load("").unwrap());
fn act(g: &mut Game, a: Action) {
    g.apply(a, &RULES).unwrap()
}
fn base() -> Game {
    let mut g = Game {
        stock: [40, 30, 20, 15, 20, 0],
        ..Game::default()
    };
    g.extra[1] = 12;
    for p in &mut g.people {
        p.priorities[0] = 0;
        p.bottles = 1;
        p.meals = 1;
    }
    g
}
fn ready() -> Game {
    let mut g = base();
    g.buildings.extend([(5, -2, 2), (6, 0, -2)]);
    g.extra[8] = 4;
    g
}
fn until(g: &mut Game, done: impl Fn(&Game) -> bool) {
    for _ in 0..160 {
        if done(g) {
            return;
        }
        act(g, Tick { steps: 1 });
        let saved = serde_json::to_string(g).unwrap();
        let mut loaded: Game = serde_json::from_str(&saved).unwrap();
        loaded.upgrade(9).unwrap();
        assert_eq!(loaded, *g);
        *g = loaded;
    }
    panic!("timeout {:?} {:?}", g.production, g.sites)
}
fn make(item: usize, quantity: u16) -> Action {
    let (x, z) = if item == 4 { (0, -2) } else { (-2, 2) };
    Produce {
        x,
        z,
        item,
        quantity,
        person: Some(0),
    }
}

#[test]
fn build_craft_deliver_and_reload_from_basic_materials() {
    let mut g = base();
    for (kind, x, z) in [(5, -2, 2), (6, 0, -2)] {
        let old = (g.stock, g.extra);
        act(&mut g, Build { kind, x, z });
        assert_eq!((g.stock, g.extra), old);
        act(
            &mut g,
            Staff {
                x,
                z,
                person: Some(1),
            },
        );
        until(&mut g, |g| g.sites.is_empty());
        if kind == 5 {
            for (item, n) in [(12, 2), (13, 1), (14, 2)] {
                act(&mut g, make(item, n));
                until(&mut g, |g| g.production.is_empty());
            }
            assert_eq!(&g.extra[6..9], &[1, 1, 2]);
        }
    }
    assert_eq!(&g.stock[..3], &[29, 26, 15]);
    assert_eq!(&g.extra[6..9], &[0, 0, 2]);
    act(&mut g, make(4, 5));
    until(&mut g, |g| g.production.is_empty());
    assert_eq!(g.extra[8], 0);
    assert!(g.people[0].xp[5] > 0 && g.people[0].xp[6] > 0);
}
#[test]
fn split_last_batch_and_deliver_exact_count() {
    for amount in [1, 3, 5] {
        let mut g = ready();
        act(&mut g, make(4, amount));
        assert_eq!((g.extra[1], g.extra[8]), (12, 4));
        until(&mut g, |g| g.production.is_empty());
        assert_eq!(
            (g.stock[4], g.extra[1], g.extra[8]),
            (20 + amount, 12 - amount, 4 - amount.div_ceil(3))
        );
        assert_eq!(g.people[0].xp[6], 8 * u32::from(amount));
    }
}
#[test]
fn pause_reassign_and_cancel_preserve_partial_bottles() {
    for at in 0..=24 {
        let mut g = ready();
        act(&mut g, make(4, 3));
        until(&mut g, |g| g.production[0].work >= at);
        let o = &g.production[0];
        if at > 0 && at < 24 {
            assert_eq!(o.tray, at / 8);
            assert_eq!(o.supplied[7], 3 - at / 8);
            assert_eq!(o.supplied[14], u16::from(at < 4));
        }
        act(
            &mut g,
            PauseProduction {
                x: 0,
                z: -2,
                paused: true,
            },
        );
        act(&mut g, Tick { steps: 3 });
        if at == 24 {
            until(&mut g, |g| g.production.is_empty());
            assert_eq!(g.stock[4], 23);
            continue;
        }
        assert_eq!(g.production[0].work, at);
        act(&mut g, CancelProduction { x: 0, z: -2 });
        assert_eq!(
            (g.stock[4], g.extra[1], g.extra[8]),
            (20 + at / 8, 12 - at / 8, 4 - u16::from(at >= 4))
        );
    }
    let mut g = ready();
    act(&mut g, make(4, 3));
    until(&mut g, |g| g.production[0].work == 13);
    act(
        &mut g,
        AssignProduction {
            x: 0,
            z: -2,
            person: Some(1),
        },
    );
    until(&mut g, |g| g.production.is_empty());
    assert_eq!((g.people[0].xp[6], g.people[1].xp[6]), (13, 11));
    assert_eq!((g.stock[4], g.extra[1], g.extra[8]), (23, 9, 3));
}
#[test]
fn input_in_transit_is_returned_once() {
    let mut g = ready();
    act(&mut g, make(4, 3));
    until(&mut g, |g| g.people[0].haul.is_some());
    act(&mut g, CancelProduction { x: 0, z: -2 });
    act(&mut g, Tick { steps: 5 });
    assert_eq!((g.extra[1], g.extra[8]), (12, 4));
    assert!(!g.people[0].has_cargo());
}
#[test]
fn full_depot_may_reuse_the_slot_freed_by_the_input() {
    let mut g = ready();
    g.stock[0] = 44 * 99;
    assert_eq!(g.used_slots(), 50);
    act(&mut g, make(12, 1));
    let stock = g.stock;
    act(&mut g, Tick { steps: 12 });
    assert_eq!(stock, g.stock);
    assert_eq!(g.production[0].work, 0);
    g.stock[2] = 1;
    until(&mut g, |g| g.production.is_empty());
    assert_eq!(g.qty(12), 1);
    assert_eq!(g.used_slots(), 50);
}
#[test]
fn only_one_station_can_claim_the_last_fuel() {
    let mut g = ready();
    g.buildings.push((6, 0, 2));
    g.extra[8] = 1;
    for z in [-2, 2] {
        act(
            &mut g,
            Produce {
                x: 0,
                z,
                item: 4,
                quantity: 3,
                person: None,
            },
        );
    }
    until(&mut g, |g| g.production.len() == 1);
    act(&mut g, Tick { steps: 8 });
    assert_eq!((g.stock[4], g.extra[1], g.extra[8]), (23, 9, 0));
    assert_eq!(g.production[0].work, 0);
}
#[test]
fn cannot_forge_recipes_or_close_the_last_inlet() {
    let mut g = ready();
    for a in [
        make(11, 1),
        make(4, 0),
        make(4, 100),
        Produce {
            x: -2,
            z: 2,
            item: 4,
            quantity: 1,
            person: None,
        },
        Produce {
            x: 0,
            z: -2,
            item: 4,
            quantity: 1,
            person: Some(15),
        },
    ] {
        assert!(g.apply(a, &RULES).is_err());
        assert_eq!(g, ready());
    }
    g.buildings.push((0, 0, -3));
    assert!(
        g.apply(
            Build {
                kind: 0,
                x: 1,
                z: -3
            },
            &RULES
        )
        .is_err()
    );
}

#[test]
fn idle_crew_returns_the_last_personal_flasks_for_a_requested_batch() {
    let mut g = ready();
    g.extra[1] = 0;
    g.stock[4] = 0;
    for p in &mut g.people {
        p.empty = 1;
        p.bottles = 0;
    }
    act(&mut g, make(4, 3));
    until(&mut g, |g| g.production.is_empty());
    assert_eq!(
        g.stock[4] + g.people.iter().map(|p| p.bottles).sum::<u16>(),
        3
    );
    assert_eq!(g.extra[1], 0);
    assert_eq!(g.extra[8], 3);
}

#[test]
fn invalid_saved_station_progress_and_workers_are_rejected() {
    let mut g = ready();
    act(&mut g, make(4, 3));
    g.production[0].worker = Some(8);
    assert!(g.upgrade(8).is_err());
    g.production[0].worker = None;
    g.production[0].loaded = true;
    assert!(g.upgrade(8).is_err());
}

#[test]
fn collection_limit_includes_water_currently_being_made() {
    let mut g = ready();
    act(&mut g, make(4, 3));
    until(&mut g, |g| g.production[0].loaded);
    g.objects[0].goods = [0; simulation::ITEMS];
    g.objects[0].goods[4] = 1;
    g.people[1].target = Some(0);
    act(
        &mut g,
        Collection {
            item: 4,
            rule: simulation::Collection::Limit(23),
        },
    );
    assert!(g.people[1].target.is_none());
    assert_eq!(g.stock[4], 20);
}

#[test]
fn crew_build_catch_cook_and_split_after_reload() {
    let mut g = base();
    for p in &mut g.people {
        p.hunger = 100;
        p.thirst = 100;
        p.meals = 3;
    }
    for (kind, x, z) in [(7, -2, 2), (8, 1, 1), (9, 0, -2)] {
        act(&mut g, Build { kind, x, z });
        until(&mut g, |g| g.sites.is_empty());
    }
    for (k, v) in [(16, 1), (17, 2), (10, 1)] {
        g.extra[k - 6] = v;
    }
    let before = g.stock;
    for (x, z, item, quantity) in [
        (0, -2, 0, 1),
        (0, -2, 14, 2),
        (0, -2, 1, 1),
        (-2, 2, 15, 3),
        (1, 1, 3, 3),
    ] {
        act(
            &mut g,
            Produce {
                x,
                z,
                item,
                quantity,
                person: Some(0),
            },
        );
        until(&mut g, |g| g.production.is_empty());
    }
    assert_eq!(g.qty(0), before[0] + 1);
    assert_eq!(g.qty(1), before[1] + 2);
    // Compare depot and carried meals together.
    assert_eq!(
        g.qty(3) + g.people.iter().map(|p| p.meals).sum::<u16>(),
        before[3] + 3 + 9
    );
    assert_eq!(g.qty(10), 0);
    assert_eq!(&g.extra[8..], &[0; simulation::ITEMS - 14]);
}
#[test]
fn kitchen_cancellation_keeps_done_food_and_uncooked_fish() {
    let mut g = ready();
    g.buildings.push((8, 1, 1));
    g.extra[9] = 2;
    act(
        &mut g,
        Produce {
            x: 1,
            z: 1,
            item: 3,
            quantity: 2,
            person: Some(1),
        },
    );
    until(&mut g, |g| g.production[0].tray == 1);
    act(&mut g, CancelProduction { x: 1, z: 1 });
    assert_eq!((g.qty(3), g.qty(14), g.qty(15)), (16, 3, 1));
}
#[test]
fn fishing_needs_open_water_and_tied_boards_need_two_output_slots() {
    let mut g = base();
    assert!(
        g.apply(
            Build {
                kind: 7,
                x: 1,
                z: 1
            },
            &RULES
        )
        .is_err()
    );
    act(
        &mut g,
        Build {
            kind: 7,
            x: 2,
            z: 1,
        },
    );
    assert!(
        g.apply(
            Build {
                kind: 0,
                x: 3,
                z: 1
            },
            &RULES
        )
        .is_err()
    );
    let mut g = base();
    g.buildings.push((9, 0, -2));
    g.stock = [0, 0, 47 * 99, 15, 20, 0];
    g.extra = [0; simulation::ITEMS - 6];
    g.extra[10] = 1;
    assert_eq!(g.used_slots(), 50);
    act(
        &mut g,
        Produce {
            x: 0,
            z: -2,
            item: 0,
            quantity: 1,
            person: Some(1),
        },
    );
    act(&mut g, Tick { steps: 12 });
    assert_eq!(g.qty(16), 1);
    g.stock[2] -= 99;
    until(&mut g, |g| g.production.is_empty());
    assert_eq!((g.qty(0), g.qty(1), g.qty(16)), (1, 1, 0));
}

#[test]
fn first_kitchen_fits_starter_stock_without_admin_grants() {
    let mut g = Game::default();
    g.prepare(&RULES);
    for p in &mut g.people {
        p.priorities[0] = 0;
    }
    for (kind, x, z) in [(7, -2, 0), (8, 1, 1), (9, 0, -2)] {
        act(&mut g, Build { kind, x, z });
    }
    until(&mut g, |g| g.sites.is_empty());
    assert_eq!(&g.stock[..3], &[0, 0, 0]);
    assert_eq!(g.qty(15), 0);
    act(
        &mut g,
        Produce {
            x: -2,
            z: 0,
            item: 15,
            quantity: 2,
            person: Some(0),
        },
    );
    until(&mut g, |g| g.production.is_empty());
    assert_eq!(g.qty(15), 2);
}

#[test]
fn linked_materials_build_a_passive_net_only_after_completion() {
    let mut g = base();
    g.drift.fill(9999);
    g.buildings.push((9, -2, 2));
    g.extra[13] = 3;
    g.extra[14] = 2;
    for (item, quantity) in [(18, 3), (6, 2)] {
        act(&mut g, make(item, quantity));
        until(&mut g, |g| g.production.is_empty());
    }
    assert_eq!((g.qty(18), g.qty(8), g.qty(6), g.qty(1)), (3, 3, 2, 32));
    assert!(
        g.apply(
            Build {
                kind: 10,
                x: 0,
                z: 1
            },
            &RULES
        )
        .is_err()
    );
    act(
        &mut g,
        Build {
            kind: 10,
            x: 0,
            z: -2,
        },
    );
    assert_eq!((g.qty(18), g.qty(8), g.qty(6), g.qty(1)), (3, 3, 2, 32));
    assert!(g.scoops.is_empty());
    assert!(
        g.apply(
            Build {
                kind: 0,
                x: 0,
                z: -3
            },
            &RULES
        )
        .is_err()
    );
    until(&mut g, |g| g.sites.is_empty());
    // The rim can grow around the net but not across its outer floats.
    g.buildings.extend([(0, -1, -3), (0, -1, -4)]);
    assert!(
        g.apply(
            Build {
                kind: 0,
                x: 0,
                z: -4
            },
            &RULES
        )
        .is_err()
    );
    assert_eq!(g.scoops.len(), 1);
    assert_eq!((g.qty(18), g.qty(8), g.qty(6), g.qty(1)), (0, 1, 0, 30));
    assert!(
        g.apply(
            Build {
                kind: 0,
                x: 1,
                z: -3
            },
            &RULES
        )
        .is_err()
    );
}
