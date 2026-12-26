use simulation::{Action::*, Balance, Game};
static RULES: std::sync::LazyLock<Balance> =
    std::sync::LazyLock::new(|| Balance::load("").unwrap());

fn advance(game: &mut Game, ticks: u32) {
    for _ in 0..ticks {
        game.apply(Tick { steps: 1 }, &RULES).unwrap()
    }
}

#[test]
fn drift_cannot_be_collected_twice_or_overflow() {
    let mut g = Game::default();
    g.stock[0] = 98;
    g.apply(Collect { slot: 0 }, &RULES).unwrap();
    assert_eq!(g.stock[0], 99);
    g.stock[0] = 0;
    assert!(g.apply(Collect { slot: 0 }, &RULES).is_err());
    advance(&mut g, 35);
    g.apply(Collect { slot: 0 }, &RULES).unwrap();
    assert_eq!(g.stock[0], 3);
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
    site.arrival - g.ticks
}

#[test]
fn builder_controls_progress_and_pays_once_across_reloads() {
    let mut g = Game::default();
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
    advance(&mut g, 5);
    assert_eq!(g.stock, stock);
    assert!(g.buildings.is_empty());
    assert_eq!(g.sites[0].work, 0);
    for (kind, x) in [(0, 3), (0, 4), (1, 3)] {
        assert!(g.apply(Build { kind, x, z: 0 }, &RULES).is_err());
    }
    let old_progress = g.people[0].progress;
    let walk = start(&mut g, 3, 0, 0);
    advance(&mut g, walk);
    assert_eq!(g.stock, stock);
    assert_eq!(g.sites[0].work, 0);
    advance(&mut g, 10);
    assert_eq!(g.people[0].progress, old_progress);
    assert_eq!(g.stock[0], stock[0] - 3);
    assert_eq!(g.stock[1], stock[1]);
    g.apply(
        Staff {
            x: 3,
            z: 0,
            person: None,
        },
        &RULES,
    )
    .unwrap();
    let mut restored: Game = serde_json::from_str(&serde_json::to_string(&g).unwrap()).unwrap();
    advance(&mut restored, 4);
    assert_eq!(restored.sites[0].work, 10);
    let walk = start(&mut restored, 3, 0, 1);
    advance(&mut restored, walk + 10);
    assert!(restored.sites.is_empty());
    assert_eq!(restored.buildings, vec![(0, 3, 0)]);
    assert_eq!(&restored.stock[..2], &[14, 7]);
}

#[test]
fn scarcity_reserves_only_cells_and_blocks_at_the_next_payment() {
    let mut g = Game::default();
    g.stock[0] = 1;
    for z in 0..=1 {
        g.apply(Build { kind: 0, x: 3, z }, &RULES).unwrap();
    }
    start(&mut g, 3, 0, 0);
    assert!(
        g.apply(
            Staff {
                x: 3,
                z: 1,
                person: Some(0)
            },
            &RULES
        )
        .is_err()
    );
    start(&mut g, 3, 1, 1);
    advance(&mut g, 12);
    assert_eq!(g.stock[0], 0);
    assert_eq!(g.sites.iter().map(|s| s.spent[0]).sum::<u16>(), 1);
    assert_eq!(g.sites.iter().map(|s| s.work).sum::<u16>(), 6);
    g.stock[0] = 7;
    advance(&mut g, 21);
    assert_eq!(g.buildings.len(), 2);
    assert_eq!(g.stock[0], 0);
    assert_eq!(g.stock[1], 6);
}

#[test]
fn reassignment_death_and_cancellation_release_workers() {
    let mut g = Game::default();
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    assert!(
        g.apply(
            Staff {
                x: 3,
                z: 0,
                person: Some(3)
            },
            &RULES
        )
        .is_err()
    );
    start(&mut g, 3, 0, 0);
    advance(&mut g, 8);
    g.apply(Assign { person: 0, job: 2 }, &RULES).unwrap();
    assert_eq!(g.sites[0].worker, None);
    start(&mut g, 3, 0, 1);
    g.people[1].health = 0;
    advance(&mut g, 1);
    assert_eq!(g.sites[0].worker, None);
    assert!(
        g.apply(
            Staff {
                x: 3,
                z: 0,
                person: Some(1)
            },
            &RULES
        )
        .is_err()
    );
    let remaining = g.stock;
    g.apply(CancelBuild { x: 3, z: 0 }, &RULES).unwrap();
    assert_eq!(g.stock, remaining);
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    assert_eq!(g.sites[0].work, 0);
}

#[test]
fn all_facilities_charge_exact_cost_and_complete_on_the_last_tick() {
    for kind in 1..=3 {
        let mut g = Game::default();
        g.buildings.push((0, 3, 0));
        let stock = g.stock;
        g.apply(Build { kind, x: 3, z: 0 }, &RULES).unwrap();
        let walk = start(&mut g, 3, 0, 0);
        let total = u32::from(g.sites[0].total);
        advance(&mut g, walk + total - 1);
        assert_eq!(g.buildings.len(), 1);
        advance(&mut g, 1);
        assert_eq!(g.buildings[1], (kind, 3, 0));
        for (i, &n) in stock[..3].iter().enumerate() {
            assert_eq!(g.stock[i], n - RULES.build[kind][i]);
        }
    }
}

#[test]
fn one_facility_per_tile_and_passive_water_production() {
    let mut g = Game::default();
    g.apply(
        Build {
            kind: 0,
            x: 3,
            z: 1,
        },
        &RULES,
    )
    .unwrap();
    let walk = start(&mut g, 3, 1, 0);
    advance(&mut g, walk + 20);
    g.apply(
        Build {
            kind: 1,
            x: 3,
            z: 1,
        },
        &RULES,
    )
    .unwrap();
    start(&mut g, 3, 1, 0);
    assert!(
        g.apply(
            Build {
                kind: 2,
                x: 3,
                z: 1
            },
            &RULES
        )
        .is_err()
    );
    let remaining = 60 - g.ticks;
    advance(&mut g, remaining);
    assert_eq!(g.stock[4], 32);
}
#[test]
fn stable_crew_can_survive_a_month() {
    let mut g = Game::default();
    g.apply(Assign { person: 0, job: 2 }, &RULES).unwrap();
    for _ in 0..30 {
        advance(&mut g, 480);
        assert!(g.people.iter().all(|p| p.health == 100));
        assert!(g.stock.iter().all(|&s| s <= 99));
    }
}
#[test]
fn no_production_causes_loss_then_restart() {
    let mut g = Game::default();
    for person in 0..3 {
        g.apply(Assign { person, job: 4 }, &RULES).unwrap()
    }
    for _ in 0..200 {
        if g.ended() {
            break;
        }
        g.apply(Tick { steps: 12 }, &RULES).unwrap()
    }
    assert!(g.ended());
    assert!(g.apply(Collect { slot: 0 }, &RULES).is_err());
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
fn research_opens_travel_and_zone_bonus() {
    let mut g = Game::default();
    assert!(g.apply(Travel { zone: 1 }, &RULES).is_err());
    advance(&mut g, 202);
    g.apply(Research { tech: 2 }, &RULES).unwrap();
    assert!(g.apply(Research { tech: 2 }, &RULES).is_err());
    let previous = g.stock;
    g.apply(Travel { zone: 1 }, &RULES).unwrap();
    assert_eq!(g.stock[3], previous[3] - 2);
    assert_eq!(g.stock[4], previous[4] - 2);
    g.apply(Collect { slot: 0 }, &RULES).unwrap();
    assert_eq!(g.stock[0], previous[0] + 5);
}

#[test]
fn overrides_are_local_and_validated() {
    let fast = Balance::load(include_str!("../../../config/examples/dev-overrides.toml")).unwrap();
    for text in [
        "work_speed = [1,2,3,0]",
        "needs_interval=0",
        "bad_key=1",
        "respawn_ticks=0",
        "travel=[123,0,0,0,0,0]",
    ] {
        assert!(Balance::load(text).is_err());
    }
    for (rules, cooldown, research) in [(&fast, 5, 1), (&*RULES, 35, 0)] {
        let mut game = Game::default();
        game.apply(Collect { slot: 0 }, rules).unwrap();
        game.apply(Tick { steps: 3 }, rules).unwrap();
        assert_eq!((game.drift[0], game.stock[5]), (cooldown, research));
    }
}

#[test]
fn routes_avoid_facilities_sites_and_props() {
    let mut g = Game::default();
    for (x, z) in [(3, 0), (3, -1), (4, -1), (4, 0)] {
        g.buildings.push((0, x, z));
    }
    // Place a facility at (3, 0) and another active site at (3, -1).
    // Building at (5, 0) should detour cleanly via open deck rather than cutting through obstacles.
    g.buildings.push((1, 3, 0));
    g.buildings.push((0, 3, 1));
    g.buildings.push((0, 4, 1));
    g.apply(Build { kind: 2, x: 3, z: -1 }, &RULES).unwrap();
    g.apply(Build { kind: 0, x: 5, z: 0 }, &RULES).unwrap();
    start(&mut g, 5, 0, 2);
    let route = &g.sites.iter().find(|s| (s.x, s.z) == (5, 0)).unwrap().route;
    assert!(!route.contains(&(3, 0)), "crossed facility: {route:?}");
    assert!(!route.contains(&(3, -1)), "crossed other site: {route:?}");
    assert_eq!(route.last(), Some(&(4, 0)));

    // Central north corridor (0, -1) -> (0, -2) is clear to reach (0, -3).
    let mut north = Game::default();
    north.apply(Build { kind: 0, x: 0, z: -3 }, &RULES).unwrap();
    start(&mut north, 0, -3, 0);
    let nroute = &north.sites[0].route;
    assert!(nroute.contains(&(0, -1)) && nroute.contains(&(0, -2)));
    assert!(!nroute.contains(&(0, 0)), "crossed campfire: {nroute:?}");

    // Single-tile bottleneck with a facility remains serviceable without soft-lock.
    let mut bridge = Game::default();
    bridge.buildings.push((0, 3, 0));
    bridge.buildings.push((1, 3, 0));
    bridge.apply(Build { kind: 0, x: 4, z: 0 }, &RULES).unwrap();
    start(&mut bridge, 4, 0, 2);
    assert_eq!(bridge.sites[0].route.last(), Some(&(3, 0)));
}
