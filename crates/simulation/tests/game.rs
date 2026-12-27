use simulation::{Action::*, Balance, Game};
static RULES: std::sync::LazyLock<Balance> =
    std::sync::LazyLock::new(|| Balance::load("").unwrap());

fn advance(game: &mut Game, ticks: u32) {
    for _ in 0..ticks {
        game.apply(Tick { steps: 1 }, &RULES).unwrap()
    }
}

#[test]
fn invalid_builds_do_not_charge_or_change_the_map() {
    let mut g = Game::default();
    for (kind, x, z) in [
        (1, 3, 0),
        (0, 3, 3),
        (0, 2, 2),
        (0, i16::MIN, 0),
        (3, 0, 0),
        (99, 0, 0),
    ] {
        assert!(g.apply(Build { kind, x, z }, &RULES).is_err());
        assert_eq!(g, Game::default());
    }
}

fn start(g: &mut Game, x: i16, z: i16, person: usize) -> u32 {
    g.apply(
        Staff {
            x,
            z,
            person: Some(person),
        },
        &RULES,
    )
    .unwrap();
    let site = g.sites.iter().find(|s| (s.x, s.z) == (x, z)).unwrap();
    site.arrival.saturating_sub(g.ticks)
}

fn asleep_sea() -> Game {
    Game {
        drift: [100000; 12],
        stock: [18, 8, 5, 24, 30, 0],
        ..Game::default()
    }
}
fn copy(g: &Game) -> Game {
    serde_json::from_str(&serde_json::to_string(g).unwrap()).unwrap()
}
#[test]
fn delivery_restarts_and_claims() {
    let mut g = Game::default();
    let initial = g.stock;
    assert!(serde_json::from_str::<simulation::Action>(r#"{"type":"collect","slot":0}"#).is_err());
    let mut wet = false;
    for _ in 0..200 {
        advance(&mut g, 1);
        let mut claims = std::collections::HashSet::new();
        for p in &g.people {
            if let Some(t) = p.target {
                assert!(claims.insert(t))
            }
            assert!(p.load() <= p.slots())
        }
        if g.people.iter().any(|p| p.swimming) && !wet {
            wet = true;
            g = copy(&g)
        }
    }
    assert!(wet && g.collected > 0 && g.stock[0] > initial[0], "{g:?}");
}
#[test]
fn builder_controls_progress_and_pays_once_across_reloads() {
    let mut g = asleep_sea();
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    start(&mut g, 3, 0, 0);
    assert_eq!(g.stock[0], 18);
    for _ in 0..40 {
        advance(&mut g, 1);
        if g.sites[0].order.work > 4 {
            break;
        }
    }
    let work = g.sites[0].order.work;
    assert!(work > 0);
    g.apply(
        Staff {
            x: 3,
            z: 0,
            person: None,
        },
        &RULES,
    )
    .unwrap();
    advance(&mut g, 5);
    assert_eq!(g.sites[0].order.work, work);
    let mut g = copy(&g);
    start(&mut g, 3, 0, 1);
    advance(&mut g, 60);
    assert_eq!(g.buildings, [(4, -1, -1), (0, 3, 0)]);
    assert_eq!(&g.stock[..2], &[14, 7]);
}
#[test]
fn scarcity_waits_and_returns_material() {
    let mut g = asleep_sea();
    g.stock[0] = 1;
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    advance(&mut g, 40);
    assert_eq!(g.sites[0].order.spent[0], 1);
    let old = g.sites[0].order.work;
    advance(&mut g, 10);
    assert_eq!(g.sites[0].order.work, old);
    g.apply(CancelBuild { x: 3, z: 0 }, &RULES).unwrap();
    advance(&mut g, 10);
    assert_eq!(g.stock[0], 0);
    assert_eq!(g.stock[1], 8)
}
#[test]
fn no_production_causes_loss_then_restart() {
    let mut g = asleep_sea();
    for _ in 0..3000 {
        if g.ended() {
            break;
        }
        advance(&mut g, 1)
    }
    assert!(g.ended());
    g.apply(Restart, &RULES).unwrap();
    assert_eq!(g, Game::default());
}
#[test]
fn restored_game_progresses_identically_at_all_speeds() {
    let mut g = Game::default();
    advance(&mut g, 111);
    let mut other: Game = serde_json::from_str(&serde_json::to_string(&g).unwrap()).unwrap();
    advance(&mut g, 240);
    for _ in 0..20 {
        other.apply(Tick { steps: 12 }, &RULES).unwrap()
    }
    assert_eq!(g, other);
}
#[test]
fn currents_cross_without_orders_or_research() {
    let mut g = Game::default();
    advance(&mut g, 1);
    let next = g.voyage.next;
    let remaining = g.voyage.duration - 1;
    advance(&mut g, remaining);
    assert_eq!(g.zone, next);
    assert_eq!(g.voyage.previous, 0);
    assert_eq!(g.voyage.elapsed, 0);
    assert!(!g.tech[2]);
    assert!(g.objects.iter().all(|f| f.goods.iter().sum::<u16>() <= 1));
    let voyage = g.voyage.clone();
    g.stock[5] = 8;
    g.stock[2] = 4;
    g.apply(Research { tech: 2 }, &RULES).unwrap();
    assert_eq!(g.voyage, voyage);
    assert!(g.apply(Research { tech: 2 }, &RULES).is_err());
    assert!(serde_json::from_str::<simulation::Action>(r#"{"type":"travel","zone":1}"#).is_err());
}

#[test]
fn crossing_keeps_an_active_swim_and_cargo_intact() {
    let mut g = Game::default();
    for _ in 0..40 {
        advance(&mut g, 1);
        if g.people.iter().any(|p| p.swimming && p.target.is_some()) {
            break;
        }
    }
    assert!(g.people.iter().any(|p| p.swimming && p.target.is_some()));
    let mut same_sea: Game = serde_json::from_str(&serde_json::to_string(&g).unwrap()).unwrap();
    g.voyage.elapsed = g.voyage.duration - 1;
    advance(&mut g, 1);
    advance(&mut same_sea, 1);
    assert_ne!(g.zone, same_sea.zone);
    assert_eq!(g.people, same_sea.people);
    assert_eq!(g.objects, same_sea.objects);
    assert_eq!(g.stock, same_sea.stock);
}

#[test]
fn short_v4_drift_is_extended_once_without_moving_the_raft() {
    let mut g = Game::default();
    advance(&mut g, 12);
    let mut json = serde_json::to_value(&g).unwrap();
    json["voyage"]["leg"] = 5.into();
    json["voyage"]["duration"] = 190.into();
    json["voyage"]["previous"] = 2.into();
    let mut restored: Game = serde_json::from_value(json).unwrap();
    restored.upgrade(4).unwrap();
    assert_eq!(restored.zone, g.zone);
    assert_eq!(restored.voyage.next, g.voyage.next);
    assert_eq!(restored.voyage.previous, 2);
    assert_eq!(restored.voyage.elapsed, 12);
    assert!((960..=2400).contains(&restored.voyage.duration));
    let after = serde_json::to_value(&restored).unwrap();
    assert!(after["voyage"].get("leg").is_none());
    restored.upgrade(5).unwrap();
    assert_eq!(serde_json::to_value(&restored).unwrap(), after);
}

#[test]
fn regional_guide_only_lists_spawnable_item_ids() {
    let starter = RULES.drift_items(0);
    assert_eq!(starter, [0, 1, 2, 3, 4, 5, 6, 8, 10, 16, 17, 18, 19, 20]);
    for zone in 0..simulation::ZONES {
        let items = RULES.drift_items(zone);
        assert!(!items.contains(&7));
        assert!((0..6).all(|id| items.contains(&id)));
    }
    assert!(RULES.drift_items(4).contains(&11));
    assert!(!RULES.drift_items(2).contains(&6));
}

#[test]
fn existing_saves_start_in_their_own_zone() {
    let mut g = Game {
        zone: 2,
        ticks: 917,
        ..Default::default()
    };
    g.prepare(&RULES);
    let mut json = serde_json::to_value(&g).unwrap();
    json.as_object_mut().unwrap().remove("voyage");
    let mut old: Game = serde_json::from_value(json).unwrap();
    old.upgrade(3).unwrap();
    assert_eq!(g, old);
    advance(&mut old, 1);
    assert_eq!(old.zone, 2);
    assert_ne!(old.voyage.next, 2);
}

#[test]
fn loose_legacy_bottles_leave_the_sea_without_losing_a_claim() {
    let mut g = Game::default();
    g.prepare(&RULES);
    g.extra[1] = 9;
    g.people[0].empty = 1;
    g.people[0].target = Some(0);
    let id = g.objects[0].id;
    g.objects[0].goods = [0; simulation::ITEMS];
    g.objects[0].goods[7] = 1;
    g.objects[0].priority = 1;
    let mut json = serde_json::to_value(&g).unwrap();
    json.as_object_mut().unwrap().remove("drift_seed");
    let mut old: Game = serde_json::from_value(json).unwrap();
    old.upgrade(5).unwrap();
    old.prepare(&RULES);
    assert_eq!(old.extra, g.extra);
    assert_eq!(old.people, g.people);
    assert_eq!((old.objects[0].id, old.objects[0].priority), (id, 1));
    assert_eq!(old.objects[0].goods[7], 0);
    assert_eq!(old.objects[0].goods[2], 1);
    old.seed_currents(|| 123);
    let mut saved: Game = serde_json::from_value(serde_json::to_value(&old).unwrap()).unwrap();
    saved.upgrade(6).unwrap();
    saved.seed_currents(|| 987);
    assert_eq!(saved, old);
    advance(&mut old, 120);
    advance(&mut saved, 120);
    assert_eq!(saved, old);
}

#[test]
fn overrides_are_local_and_validated() {
    for row in [
        [31, 15, 7, 8, 10, 3, 8, 0, 7, 0, 10, 0], // incomplete shuffle
        [31, 15, 7, 8, 10, 3, 8, 1, 7, 0, 10, 0], // empty bottle
        [35, 15, 7, 8, 10, 0, 8, 0, 7, 0, 10, 0], // missing recorder
    ] {
        let tables = [row; simulation::ZONES];
        assert!(Balance::load(&format!("drift_tables={tables:?}")).is_err());
    }
    let _fast = Balance::load(include_str!("../../../config/examples/dev-overrides.toml")).unwrap();
    for text in [
        "work_speed = [1,2,3,0]",
        "needs_interval=0",
        "bad_key=1",
        "respawn_ticks=0",
    ] {
        assert!(Balance::load(text).is_err());
    }
}

#[test]
fn routes_avoid_facilities_sites_and_props() {
    let mut g = Game::default();
    for (x, z) in [(3, 0), (3, -1), (4, -1), (4, 0)] {
        g.buildings.push((0, x, z));
    }
    // Place a facility at (3, 0) and another legacy facility at (3, -1).
    // Building at (5, 0) should detour cleanly via open deck rather than cutting through obstacles.
    g.buildings.push((1, 3, 0));
    g.buildings.push((0, 3, 1));
    g.buildings.push((0, 4, 1));
    // Persisted facilities still occupy a physical tile when their profession is dormant.
    g.buildings.push((2, 3, -1));
    g.apply(
        Build {
            kind: 0,
            x: 5,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    start(&mut g, 5, 0, 2);
    let route = &g.sites.iter().find(|s| (s.x, s.z) == (5, 0)).unwrap().route;
    assert!(!route.contains(&(3, 0)), "crossed facility: {route:?}");
    assert!(!route.contains(&(3, -1)), "crossed other site: {route:?}");
    assert_eq!(route.last(), Some(&(4, 0)));

    // Route north to (0, -3) detours cleanly around the central 2x2 starter depot (-1..=0, -1..=0).
    let mut north = Game::default();
    north
        .apply(
            Build {
                kind: 0,
                x: 0,
                z: -3,
            },
            &RULES,
        )
        .unwrap();
    start(&mut north, 0, -3, 0);
    let nroute = &north.sites[0].route;
    assert_eq!(nroute.last(), Some(&(0, -2)));
    for cell in [(-1, -1), (0, -1), (-1, 0), (0, 0)] {
        assert!(
            !nroute.contains(&cell),
            "crossed starter depot {cell:?}: {nroute:?}"
        );
    }

    // Single-tile bottleneck with a facility remains serviceable without soft-lock.
    let mut bridge = Game::default();
    bridge.buildings.push((0, 3, 0));
    bridge.buildings.push((1, 3, 0));
    bridge
        .apply(
            Build {
                kind: 0,
                x: 4,
                z: 0,
            },
            &RULES,
        )
        .unwrap();
    start(&mut bridge, 4, 0, 2);
    assert_eq!(bridge.sites[0].route.last(), Some(&(3, 0)));
}
#[test]
fn survival_from_drift() {
    let mut g = Game::default();
    for day in 1..=30 {
        for _ in 0..40 {
            if g.ended() {
                break;
            }
            g.apply(Tick { steps: 12 }, &RULES).unwrap();
        }
        assert!(
            g.people.iter().all(|p| p.health > 0 && p.empty <= 1),
            "day {day}"
        );
        assert!(g.gear.is_empty());
        assert!(g.objects.iter().all(|f| f.equipment.is_none()));
        assert!(
            g.people
                .iter()
                .all(|p| p.load() <= 4 && p.weight() <= p.capacity())
        );
    }
}

#[test]
fn active_professions_and_no_legacy_output() {
    let mut g = asleep_sea();
    g.buildings
        .extend([(0, 3, 0), (1, 3, 0), (0, -3, 0), (2, -3, 0)]);
    assert_eq!(
        simulation::PROFESSIONS
            .iter()
            .map(|j| j.id)
            .collect::<Vec<_>>(),
        [0, 4, 5, 6]
    );
    for skill in [1, 2, 3, usize::MAX] {
        assert!(g.apply(Preference { person: 0, skill }, &RULES).is_err());
        assert!(
            g.apply(
                Learn {
                    person: 0,
                    skill,
                    branch: 1
                },
                &RULES
            )
            .is_err()
        );
    }
    for tech in 0..2 {
        assert!(g.apply(Research { tech }, &RULES).is_err());
    }
    let stock = g.stock;
    advance(&mut g, 80);
    assert_eq!(stock, g.stock);
}
#[test]
fn construction_recovers_shortages_using_drift() {
    let mut g = Game::default();
    g.stock[0] = 0;
    g.stock[1] = 0;
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    advance(&mut g, 480);
    assert_eq!(g.buildings, [(4, -1, -1), (0, 3, 0)]);
    assert!(g.collected > 0);
}
#[test]
fn recall_cancels_the_claim_without_credit_and_returns_to_shore() {
    let mut g = Game::default();
    for _ in 0..50 {
        advance(&mut g, 1);
        if let Some(person) = g
            .people
            .iter()
            .position(|p| p.swimming && p.target.is_some())
        {
            let xp = g.people[person].xp[0];
            g.apply(Recall { person }, &RULES).unwrap();
            assert!(g.people[person].target.is_none());
            advance(&mut g, 20);
            assert!(!g.people[person].swimming);
            assert_eq!(g.people[person].xp[0], xp);
            return;
        }
    }
    panic!("no swimming trip");
}
#[test]
fn legacy_pack_is_inert_and_overflow_is_delivered_intact() {
    let mut g = asleep_sea();
    g.gear.push(simulation::Gear {
        id: 77,
        kind: 4,
        owner: Some(1),
        durability: 80,
        pinned: true,
    });
    let p = &mut g.people[1];
    p.gear[4] = Some(4);
    p.cargo[0] = 9;
    p.meals = 1;
    p.bottles = 1;
    assert_eq!((p.load(), p.slots()), (5, 4));
    assert_eq!(
        g.apply(
            Equip {
                person: 1,
                gear: 77
            },
            &RULES
        )
        .unwrap_err(),
        "Trang bị đang khóa"
    );
    let mut g = copy(&g);
    g.upgrade(3).unwrap();
    let before = g.stock[0];
    advance(&mut g, 12);
    assert_eq!(g.stock[0], before + 9);
    assert_eq!(g.people[1].load(), 2);
    assert_eq!(g.gear[0].durability, 80);
    assert!(
        Game::default()
            .objects
            .iter()
            .all(|f| f.equipment.is_none())
    );
}
#[test]
fn specialization_and_tutoring_award_only_completed_work() {
    let mut g = asleep_sea();
    g.people[0].xp[4] = 2400;
    g.apply(
        Teach {
            person: 2,
            mentor: Some(0),
        },
        &RULES,
    )
    .unwrap();
    let rate = g.people[0].rate(4);
    for branch in [1, 2, 2] {
        g.apply(
            Learn {
                person: 0,
                skill: 4,
                branch,
            },
            &RULES,
        )
        .unwrap();
    }
    assert!(g.people[0].rate(4) > rate);
    assert!(
        g.apply(
            Learn {
                person: 0,
                skill: 4,
                branch: 3
            },
            &RULES
        )
        .is_err()
    );
    let start_xp = g.people[2].xp[4];
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    start(&mut g, 3, 0, 2);
    advance(&mut g, 9);
    assert_eq!(g.people[2].xp[4], start_xp);
    advance(&mut g, 50);
    assert!(g.people[2].xp[4] > start_xp + 20);
    assert_eq!(g.people[2].trust[0], 1);
}
#[test]
fn cancellation_midhaul_returns_each_unit_once() {
    let mut g = asleep_sea();
    let stock = g.stock;
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    start(&mut g, 3, 0, 0);
    advance(&mut g, 2);
    assert!(g.people[0].haul.is_some());
    g.apply(CancelBuild { x: 3, z: 0 }, &RULES).unwrap();
    advance(&mut g, 10);
    let mut recovered = g.stock;
    recovered[3] += g.people[0].meals;
    recovered[4] += g.people[0].bottles;
    assert_eq!(recovered, stock);
    assert!(!g.people[0].has_cargo());
    assert_eq!(g.people[0].load(), 2);
}

#[test]
fn legacy_station_refund_is_once_only_even_with_full_depot() {
    let mut g = Game {
        stock: [46 * 99 - 1, 8, 5, 24, 30, 0],
        ..Game::default()
    };
    // Starter depot has 50 slots (99/slot). Other 4 starter items occupy 4 slots,
    // so 46 * 99 - 1 = 4553 wood fills all 50 slots with exactly 1 wood of space left.
    g.buildings = vec![
        (0, 3, 0),
        (1, 3, 0),
        (0, 3, 1),
        (2, 3, 1),
        (0, 3, 2),
        (3, 3, 2),
    ];
    g.apply(
        Build {
            kind: 0,
            x: -3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    g.sites[0].kind = 1;
    g.sites[0].order.spent[0] = 2;
    g.upgrade(2).unwrap();
    assert_eq!(g.buildings, [(4, -1, -1), (0, 3, 0), (0, 3, 1), (0, 3, 2)]);
    assert!(g.sites.is_empty());
    assert_eq!(g.stock[..3], [46 * 99, 15, 13]);
    assert_eq!(g.used_slots(), 50);
    assert_eq!(g.drops[0].2[0], 20);
    let mut migrated = copy(&g);
    migrated.upgrade(3).unwrap();
    assert_eq!(g, migrated);
    migrated.stock[0] = 46 * 99 - 20;
    advance(&mut migrated, 1);
    assert_eq!(migrated.stock[0], 46 * 99);
    assert!(migrated.drops.is_empty());
}

#[test]
fn storage_depot_occupies_four_tiles_and_expands_capacity() {
    let mut g = asleep_sea();
    assert_eq!(g.buildings, [(4, -1, -1)]);
    assert_eq!(g.storage_slots(), 50);
    assert_eq!(g.used_slots(), 5);
    // Overflow past 99 in a single resource spills into slot 2 without losing items.
    g.stock[0] = 150;
    assert_eq!(g.used_slots(), 6);
    assert_eq!(g.room_for(0), 48 + 44 * 99);
    g.stock[0] = 18;
    // Reject any 2x2 placement overlapping the starter depot (-1..=0, -1..=0) or overhanging water.
    for (x, z) in [(-2, -2), (-1, -1), (0, 0), (2, 0), (0, 2), (3, 0)] {
        assert!(
            g.apply(Build { kind: 4, x, z }, &RULES).is_err(),
            "({x},{z})"
        );
    }
    // Valid 2x2 placement on open starter deck tiles (1..=2, 0..=1).
    g.apply(
        Build {
            kind: 4,
            x: 1,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    // Overlapping second site rejected.
    assert!(
        g.apply(
            Build {
                kind: 4,
                x: 1,
                z: 1
            },
            &RULES
        )
        .is_err()
    );
    start(&mut g, 1, 0, 0);
    advance(&mut g, 120);
    assert!(g.sites.is_empty());
    assert_eq!(g.buildings, [(4, -1, -1), (4, 1, 0)]);
    assert_eq!(g.storage_slots(), 100);
    assert_eq!(&g.stock[..2], &[8, 4]);
    // Overflowing drops waiting when 1st depot is full flow cleanly into new slots on 2nd depot.
    let mut full = asleep_sea();
    full.stock[0] = 46 * 99;
    assert_eq!(full.used_slots(), 50);
    assert_eq!(full.room_for(0), 0);
    full.drops.push((
        0,
        0,
        [
            50, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        ],
    ));
    full.buildings.push((4, 1, 0));
    assert_eq!(full.storage_slots(), 100);
    advance(&mut full, 1);
    assert_eq!(full.stock[0], 46 * 99 + 50);
    assert_eq!(full.used_slots(), 51);
    assert!(full.drops.is_empty());
}

#[test]
fn single_items_and_three_scoops_before_unloading() {
    let mut g = asleep_sea();
    for i in [0, 2, 4] {
        g.drift[i] = 0;
    }
    g.prepare(&RULES);
    for (i, f) in g.objects.iter_mut().step_by(2).take(3).enumerate() {
        f.goods = [0; simulation::ITEMS];
        f.goods[i] = 1;
        f.x = 100;
        f.z = 387 + 8 * i as i16;
        f.speed = 0;
    }
    g.people[0].recall_until = 100;
    g.people[2].recall_until = 100;
    let initial = g.stock;
    let mut caught = 0;
    let mut entered = false;
    let mut climbed = false;
    for _ in 0..30 {
        advance(&mut g, 1);
        let p = &g.people[1];
        if p.swimming {
            assert!(p.water.1 >= 300);
            entered = true;
        } else if entered {
            climbed = true;
        }
        if g.collected > 0 {
            break;
        }
        assert_eq!(g.stock, initial);
        assert!(p.packages >= caught && p.packages <= caught + 1);
        assert_eq!(p.packages, p.cargo.iter().sum::<u16>());
        caught = p.packages;
        g = copy(&g);
    }
    assert!(entered && climbed);
    assert_eq!((caught, g.collected), (3, 3));
    for (k, n) in initial.iter().enumerate().take(3) {
        assert_eq!(g.stock[k], n + 1)
    }
    assert_eq!(g.people[1].packages, 0);
    assert!(!g.people[1].has_cargo());
}

#[test]
fn raft_extensions_and_legacy_debris_keep_net_trips_valid() {
    let mut g = Game::default();
    g.objects[0].goods = [
        4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    ];
    g.people[0].cargo[0] = 2;
    g.people[0].returning = true;
    g.buildings
        .extend([(0, 0, 3), (0, 0, 4), (0, 1, 3), (0, -1, -3)]);
    g.prepare(&RULES);
    assert_eq!(g.people[0].cargo[0], 2);
    for _ in 0..960 {
        advance(&mut g, 1);
        for (i, f) in g.objects.iter().enumerate() {
            let n = f.goods.iter().sum::<u16>();
            assert_eq!(n > 0, g.drift[i] <= g.ticks);
            assert!(n <= 1 || f.parcel > 0 && n <= 7);
        }
        for p in &g.people {
            assert!(p.packages <= 3);
            if p.swimming {
                for &(_, x, z) in g.buildings.iter().filter(|&&(k, _, _)| k == 0) {
                    assert!((x * 100 - p.water.0).abs().max((z * 100 - p.water.1).abs()) >= 90);
                }
            }
        }
    }
    assert!(g.collected > 20);
}

#[test]
fn full_pocket_without_a_matching_stack_and_stale_claim() {
    let mut g = asleep_sea();
    g.drift[0] = 0;
    g.prepare(&RULES);
    let id = g.objects[0].id;
    g.objects[0].x = 100;
    g.objects[0].z = 300;
    g.objects[0].speed = 0;
    for i in [0, 2] {
        g.people[i].recall_until = 100;
    }
    let p = &mut g.people[1];
    p.meals = 1;
    p.bottles = 1;
    p.cargo[9] = 1;
    p.cargo[10] = 1;
    assert_eq!(p.load(), 4);
    advance(&mut g, 1);
    assert!(g.people[1].returning || !g.people[1].has_cargo());
    assert_eq!(g.objects[0].goods[0], 1);
    advance(&mut g, 6);
    assert!(g.drift[0] > g.ticks);
    assert!(
        g.apply(
            Target {
                slot: 0,
                id,
                mode: 1
            },
            &RULES
        )
        .is_err()
    );
}

#[test]
#[ignore = "multi-season balance sweep, run explicitly in release mode"]
fn salvage_balance_sweep() {
    let mut failed = 0;
    let mut low = [u16::MAX; 2];
    let mut total = [0u32; 3];
    let mut first = Vec::new();
    for i in 1u32..=64 {
        let mut g = Game::default();
        g.seed_currents(|| i.wrapping_mul(0x9e3779b9));
        let mut unlocked = false;
        for _ in 0..30 * 40 {
            if g.ended() {
                break;
            }
            g.apply(Tick { steps: 12 }, &RULES).unwrap();
            for (k, current) in low.iter_mut().enumerate() {
                *current = (*current).min(g.stock[k + 3]);
            }
            if !unlocked && g.stock[5] >= RULES.research[2][5] {
                first.push(g.ticks);
                unlocked = true;
            }
        }
        failed += usize::from(g.people.iter().any(|p| p.health == 0));
        total[0] += g.collected;
        total[1] += u32::from(g.stock[3]);
        total[2] += u32::from(g.stock[4]);
    }
    first.sort_unstable();
    println!(
        "64 x 30 days: failed={failed}, min food/water={low:?}, mean retrieved/food/water={:?}, recorder goal (ticks)={:?}",
        total.map(|n| n / 64),
        [first.first(), first.get(32), first.last()]
    );
    assert_eq!(first.len(), 64);
    assert_eq!(failed, 0);
}

#[test]
fn drift_spacing_survives_respawns_currents_and_reload() {
    let mut game = Game::default();
    game.seed_currents(|| 91);
    game.prepare(&RULES);
    let mut closest = i32::MAX;
    for tick in 0..4800 {
        if tick == 1000 {
            game.buildings.push((0, 0, 3));
        }
        if tick == 2000 {
            game.buildings.push((0, 0, -3));
        }
        if tick % 60 == 0 {
            let mut loaded = copy(&game);
            loaded.prepare(&RULES);
            assert_eq!(loaded, game);
        }
        for (i, a) in game.objects.iter().enumerate() {
            if game.drift[i] > game.ticks {
                continue;
            }
            for (j, b) in game.objects[..i].iter().enumerate() {
                if game.drift[j] <= game.ticks {
                    let dx = i32::from(a.x) - i32::from(b.x);
                    let dz = i32::from(a.z) - i32::from(b.z);
                    closest = closest.min(dx * dx + dz * dz);
                }
            }
        }
        advance(&mut game, 1);
    }
    assert!(
        closest >= 110 * 110,
        "closest centres: {} cm",
        (closest as f64).sqrt()
    );
}
#[test]
fn swimmers_clear_each_arm_of_an_asymmetric_raft() {
    let mut g = Game::default();
    g.seed_currents(|| 731);
    for i in 3..=5 {
        g.buildings
            .extend([(0, i, 0), (0, 1, -i), (0, -i, -2), (0, -2, i)]);
    }
    g.prepare(&RULES);
    for tick in 0..2400 {
        advance(&mut g, 1);
        for p in g.people.iter().filter(|p| p.swimming) {
            for &(_, x, z) in g.buildings.iter().filter(|&&(k, _, _)| k == 0) {
                assert!(
                    (x * 100 - p.water.0).abs().max((z * 100 - p.water.1).abs()) >= 90,
                    "{tick} {:?} {:?} {} at {x} {z}",
                    p.pos,
                    p.water,
                    p.reason
                );
            }
        }
    }
    assert!(g.collected > 100);
}
