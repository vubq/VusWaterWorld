use simulation::{Action::*, Balance, Collection as Rule, Game};
use std::sync::LazyLock;

static RULES: LazyLock<Balance> = LazyLock::new(|| Balance::load("").unwrap());

fn sea() -> Game {
    let mut game = Game::default();
    game.prepare(&RULES);
    game.drift.fill(10_000);
    game
}
fn float(g: &mut Game, slot: usize, item: usize, x: i16) {
    g.drift[slot] = 0;
    let f = &mut g.objects[slot];
    f.speed = 0;
    f.x = x;
    f.z = if slot.is_multiple_of(2) { 296 } else { -296 };
    f.goods.fill(0);
    f.goods[item] = 1;
}
fn advance(g: &mut Game, ticks: u32) {
    for _ in 0..ticks {
        g.apply(Tick { steps: 1 }, &RULES).unwrap();
    }
}
fn priority(g: &mut Game, person: usize, skill: usize, level: u8) {
    g.apply(
        JobPriority {
            person,
            skill,
            level,
        },
        &RULES,
    )
    .unwrap();
}

#[test]
fn cap_is_shared_by_claims_cargo_and_depot_and_reopens_after_spending() {
    let mut g = sea();
    for i in 0..3 {
        float(&mut g, i, 0, 100 * i as i16);
    }
    g.apply(
        Collection {
            item: 0,
            rule: Rule::Limit(9),
        },
        &RULES,
    )
    .unwrap();
    advance(&mut g, 1);
    assert_eq!(g.people.iter().filter(|p| p.target.is_some()).count(), 1);
    for _ in 0..20 {
        let cargo: u16 = g.people.iter().map(|p| p.cargo[0]).sum();
        let claimed = g.people.iter().filter(|p| p.target.is_some()).count() as u16;
        assert!(g.stock[0] + cargo + claimed <= 9);
        advance(&mut g, 1);
    }
    assert_eq!(g.stock[0], 9);
    g.stock[0] -= 1;
    advance(&mut g, 15);
    assert_eq!(g.stock[0], 9);
    assert_eq!(g.collected, 2);
}

#[test]
fn stop_releases_swimmer_without_deleting_a_previous_scoop() {
    let mut g = sea();
    float(&mut g, 0, 8, 0);
    g.objects[0].priority = 1;
    let p = &mut g.people[0];
    p.swimming = true;
    p.water = (0, 360);
    p.packages = 1;
    p.cargo[8] = 1;
    p.target = Some(0);
    g.apply(
        Collection {
            item: 8,
            rule: Rule::Stop,
        },
        &RULES,
    )
    .unwrap();
    assert!(g.people[0].returning && g.people[0].target.is_none());
    advance(&mut g, 12);
    assert_eq!(g.extra[2], 1);
    assert_eq!(g.objects[0].goods[8], 1);
}

#[test]
fn automatic_building_can_be_disabled_but_named_orders_still_work() {
    let mut g = sea();
    for i in 0..3 {
        priority(&mut g, i, 4, 0);
    }
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    let stock = g.stock;
    advance(&mut g, 12);
    assert!(g.sites[0].worker.is_none());
    assert_eq!(g.stock, stock);
    g.apply(
        Staff {
            x: 3,
            z: 0,
            person: Some(2),
        },
        &RULES,
    )
    .unwrap();
    advance(&mut g, 45);
    assert!(g.sites.is_empty());
    assert_eq!(g.stock[0], stock[0] - 4);
}

#[test]
fn change_in_shift_finishes_a_return_and_releases_active_claims() {
    let mut g = sea();
    float(&mut g, 0, 1, 0);
    let p = &mut g.people[0];
    p.swimming = true;
    p.water = (0, 375);
    p.target = Some(0);
    p.cargo[2] = 1;
    p.packages = 1;
    g.apply(
        Shift {
            person: 0,
            shift: 2,
        },
        &RULES,
    )
    .unwrap();
    advance(&mut g, 20);
    assert!(g.people[0].resting && !g.people[0].swimming);
    assert_eq!(g.stock[2], 2);
    assert_eq!(g.people[0].target, None);
    advance(&mut g, 140);
    assert!(!g.people[0].resting);
}

#[test]
fn short_break_is_not_sleep_and_sleep_survives_reload() {
    let mut g = sea();
    g.people[0].stamina = 20;
    g.people[1].fatigue = 91;
    advance(&mut g, 5);
    assert!(g.people[0].recovering && !g.people[0].resting);
    assert!(g.people[1].resting);
    let mut restored: Game = serde_json::from_str(&serde_json::to_string(&g).unwrap()).unwrap();
    restored.upgrade(7).unwrap();
    advance(&mut g, 12);
    restored.apply(Tick { steps: 12 }, &RULES).unwrap();
    assert_eq!(g, restored);
    assert!(!g.people[0].recovering && g.people[1].resting);
    advance(&mut g, 90);
    assert!(!g.people[1].resting);
}

#[test]
fn temperature_tracks_the_weather_and_injuries_reduce_speed_until_recovery() {
    let mut clear = sea();
    let mut rain = sea();
    rain.ticks = 105;
    for g in [&mut clear, &mut rain] {
        g.people[0].swimming = true;
        g.people[0].returning = true;
        g.people[0].water = (0, 405);
        g.people[0].stamina = 4;
        advance(g, 1);
    }
    assert!(rain.people[0].cold > clear.people[0].cold);
    assert!(rain.people[0].injury > 0);
    rain.people[0].injury = 60;
    let hurt = rain.people[0].rate(4);
    advance(&mut rain, 95);
    assert!(rain.people[0].rate(4) > hurt);
}

#[test]
fn invalid_settings_are_atomic() {
    let mut g = sea();
    let previous = serde_json::to_string(&g).unwrap();
    for action in [
        JobPriority {
            person: 99,
            skill: 4,
            level: 1,
        },
        JobPriority {
            person: 0,
            skill: 1,
            level: 1,
        },
        JobPriority {
            person: 1,
            skill: 4,
            level: 4,
        },
        Collection {
            item: 7,
            rule: Rule::Stop,
        },
        Collection {
            item: 12,
            rule: Rule::Auto,
        },
        Collection {
            item: 0,
            rule: Rule::Reserve(0),
        },
        Collection {
            item: 1,
            rule: Rule::Limit(1000),
        },
    ] {
        assert!(g.apply(action, &RULES).is_err());
    }
    assert_eq!(serde_json::to_string(&g).unwrap(), previous);
}

#[test]
fn reserves_outweigh_a_short_walk_until_the_threshold_is_met() {
    for (stock, expected) in [(14, 1), (15, 0)] {
        let mut g = sea();
        g.stock[1] = stock;
        float(&mut g, 0, 0, 100);
        float(&mut g, 1, 1, 0);
        priority(&mut g, 0, 0, 0);
        priority(&mut g, 2, 0, 0);
        g.apply(
            Collection {
                item: 1,
                rule: Rule::Reserve(15),
            },
            &RULES,
        )
        .unwrap();
        advance(&mut g, 1);
        assert_eq!(g.people[1].target, Some(expected));
    }
}

#[test]
fn a_mark_cannot_force_an_unreachable_intercept() {
    let mut g = sea();
    float(&mut g, 0, 0, 330);
    g.objects[0].speed = 34;
    g.objects[0].priority = 1;
    advance(&mut g, 1);
    assert!(g.people.iter().all(|p| p.target.is_none()));
}

#[test]
fn return_scoop_stays_in_reach_and_never_overrides_a_recall() {
    for recall in [true, false] {
        let mut g = sea();
        float(&mut g, 0, 8, 0);
        let p = &mut g.people[0];
        p.water = (0, 325);
        p.swimming = true;
        p.packages = 1;
        p.cargo[8] = 1;
        p.returning = true;
        if recall {
            g.apply(Recall { person: 0 }, &RULES).unwrap();
        }
        priority(&mut g, 1, 0, 0);
        priority(&mut g, 2, 0, 0);
        advance(&mut g, 1);
        let p = &g.people[0];
        assert_eq!(p.packages, if recall { 1 } else { 2 });
        assert!(p.returning && p.target.is_none());
    }
}

#[test]
fn stopping_an_automatic_builder_returns_the_load_without_double_payment() {
    let mut g = sea();
    for i in [1, 2] {
        priority(&mut g, i, 4, 0);
    }
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    let stock = g.stock;
    advance(&mut g, 1);
    assert!(g.people[0].haul.is_some());
    priority(&mut g, 0, 4, 0);
    advance(&mut g, 4);
    // Returning to the store also refills the worker's personal rations.
    let mut available = g.stock;
    available[3] += g.people[0].meals;
    available[4] += g.people[0].bottles;
    assert_eq!(available, stock);
    assert!(!g.people[0].has_cargo());
    assert!(g.sites[0].worker.is_none());
    assert_eq!(g.sites[0].order.work, 0);
}

#[test]
fn old_world_inherits_specialty_and_new_orders_survive_round_trip() {
    let mut g = sea();
    g.people[1].job = 4;
    let mut old = serde_json::to_value(&g).unwrap();
    old.as_object_mut().unwrap().remove("collection");
    for p in old["people"].as_array_mut().unwrap() {
        for key in ["priorities", "cold", "injury", "recovering"] {
            p.as_object_mut().unwrap().remove(key);
        }
    }
    let mut migrated: Game = serde_json::from_value(old).unwrap();
    migrated.upgrade(6).unwrap();
    assert_eq!(migrated.people[1].priorities[4], 3);
    assert_eq!(migrated.people[1].priorities[0], 2);
    assert_eq!(migrated.stock, g.stock);
    priority(&mut migrated, 1, 4, 0);
    migrated
        .apply(
            Collection {
                item: 10,
                rule: Rule::Always,
            },
            &RULES,
        )
        .unwrap();
    let mut restored: Game =
        serde_json::from_str(&serde_json::to_string(&migrated).unwrap()).unwrap();
    restored.upgrade(7).unwrap();
    assert_eq!(restored, migrated);
}
