use simulation::{Action, Alter, Balance, Game};
use std::sync::LazyLock;
static RULES: LazyLock<Balance> = LazyLock::new(|| Balance::load("").unwrap());
fn fixture() -> Game {
    let mut g = Game::default();
    g.drift.fill(10000);
    g
}
fn change(
    g: &mut Game,
    (kind, x, z): (usize, i16, i16),
    mode: Alter,
    to: Option<(i16, i16)>,
    turned: bool,
) -> Result<(), &'static str> {
    g.apply(
        Action::Refit {
            kind,
            x,
            z,
            mode,
            to,
            turned,
        },
        &RULES,
    )
}
fn step(g: &mut Game) {
    g.apply(Action::Tick { steps: 1 }, &RULES).unwrap();
    let mut copy: Game = serde_json::from_str(&serde_json::to_string(g).unwrap()).unwrap();
    copy.upgrade(11).unwrap();
    assert_eq!(*g, copy);
    *g = copy;
    assert!(g.ticks < 250, "{:?}", g.sites);
}
fn finish(g: &mut Game) {
    while !g.sites.is_empty() {
        step(g)
    }
}
fn remove(g: &mut Game, t: (usize, i16, i16)) -> Result<(), &'static str> {
    change(g, t, Alter::Dismantle, None, false)
}
#[test]
fn rack_carries_over_to_moved_warehouse() {
    let mut g = fixture();
    let base = (4, -1, -1);
    assert!(remove(&mut g, base).is_err());
    change(&mut g, base, Alter::Upgrade, None, false).unwrap();
    assert_eq!((g.qty(0), g.qty(1)), (8, 3));
    while !g.sites.is_empty() {
        assert_eq!(g.storage_slots(), 50);
        step(&mut g);
    }
    assert_eq!((g.qty(0), g.qty(1), g.storage_slots()), (2, 0, 75));
    assert!(change(&mut g, base, Alter::Upgrade, None, false).is_err());
    change(&mut g, base, Alter::Move, Some((1, 1)), false).unwrap();
    finish(&mut g);
    assert_eq!(g.racks, [(1, 1)]);
    assert_eq!(g.storage_slots(), 75);
    assert_eq!(g.buildings, [(4, 1, 1)]);
}
#[test]
fn handover_reloads_carriage_and_cancel_returns_only_the_original() {
    let mut g = fixture();
    let old = (5, -2, -2);
    g.buildings.push(old);
    change(&mut g, old, Alter::Move, Some((2, 0)), true).unwrap();
    assert!(
        g.apply(
            Action::Produce {
                x: -2,
                z: -2,
                item: 12,
                quantity: 1,
                person: None
            },
            &RULES
        )
        .is_err()
    );
    assert!(
        g.apply(
            Action::Build {
                kind: 8,
                x: 2,
                z: 1
            },
            &RULES
        )
        .is_err()
    );
    while !g.sites[0].change.unwrap().carrying {
        step(&mut g)
    }
    let worker = g.sites[0].worker.unwrap();
    g.apply(Action::Recall { person: worker }, &RULES).unwrap();
    assert!(!g.sites[0].change.unwrap().carrying);
    finish(&mut g);
    assert_eq!(g.turned, [(2, 0)]);
    assert!(!g.buildings.contains(&old));
    let moved = (5, 2, 0);
    remove(&mut g, moved).unwrap();
    while !g.sites[0].change.unwrap().carrying {
        step(&mut g)
    }
    assert_eq!(g.qty(0), 8);
    g.apply(Action::CancelBuild { x: 2, z: 0 }, &RULES).unwrap();
    assert_eq!(g.qty(0), 8);
    assert!(g.buildings.contains(&moved));
    remove(&mut g, moved).unwrap();
    finish(&mut g);
    assert_eq!((g.qty(0), g.qty(1), g.qty(2)), (11, 4, 1));
    assert!(g.turned.is_empty());
    assert!(remove(&mut g, moved).is_err());
}
#[test]
fn floor_bridge_and_full_warehouse_cannot_be_scrapped() {
    let mut g = fixture();
    g.buildings.extend([(0, 3, 0), (0, 4, 0), (4, 1, 1)]);
    assert!(remove(&mut g, (0, 3, 0)).is_err());
    remove(&mut g, (0, 4, 0)).unwrap();
    assert!(
        g.apply(
            Action::Build {
                kind: 0,
                x: 5,
                z: 0
            },
            &RULES
        )
        .is_err()
    );
    finish(&mut g);
    assert_eq!(g.qty(0), 10);
    g.stock[0] = 99 * 50;
    assert!(remove(&mut g, (4, 1, 1)).is_err());
    assert!(g.sites.is_empty());
    g.stock[0] = 10;
    remove(&mut g, (4, 1, 1)).unwrap();
    finish(&mut g);
    assert_eq!(g.storage_slots(), 50);
    assert_eq!(g.qty(0), 15);
}
#[test]
fn pivot_requires_open_deck_and_no_active_batch() {
    let mut g = fixture();
    let old = (5, 0, 1);
    g.buildings.push(old);
    assert!(change(&mut g, old, Alter::Move, Some((-1, -1)), true).is_err());
    g.buildings.push((8, 2, 1));
    assert!(change(&mut g, old, Alter::Move, Some((1, 1)), true).is_err());
    g.buildings.pop();
    change(&mut g, old, Alter::Move, Some((0, 1)), true).unwrap();
    finish(&mut g);
    assert_eq!(g.turned, [(0, 1)]);
    g.apply(
        Action::Produce {
            x: 0,
            z: 1,
            item: 12,
            quantity: 1,
            person: None,
        },
        &RULES,
    )
    .unwrap();
    assert!(remove(&mut g, old).is_err());
}

#[test]
fn sideways_still_keeps_its_inlet_and_net_moves_empty() {
    let mut g = fixture();
    assert!(
        g.apply(
            Action::BuildTurned {
                kind: 10,
                x: 1,
                z: 0
            },
            &RULES
        )
        .is_err()
    );
    g.apply(
        Action::BuildTurned {
            kind: 6,
            x: 2,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    assert!(
        g.apply(
            Action::Build {
                kind: 8,
                x: 2,
                z: 1
            },
            &RULES
        )
        .is_err()
    );
    g.apply(
        Action::Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    assert!(
        g.apply(
            Action::Build {
                kind: 0,
                x: 3,
                z: 1
            },
            &RULES
        )
        .is_err()
    );
    let mut g = fixture();
    g.buildings.push((10, -2, -2));
    g.scoops.push(simulation::Scoop {
        x: -2,
        z: -2,
        worker: None,
        items: vec![],
    });
    change(&mut g, (10, -2, -2), Alter::Move, Some((0, 2)), false).unwrap();
    finish(&mut g);
    assert_eq!(g.scoops.len(), 1);
    assert_eq!((g.scoops[0].x, g.scoops[0].z), (0, 2));
    change(&mut g, (10, 0, 2), Alter::Move, Some((2, -1)), true).unwrap();
    finish(&mut g);
    assert_eq!(g.turned, [(2, -1)]);
    assert_eq!((g.scoops[0].x, g.scoops[0].z), (2, -1));
}

#[test]
fn old_save_keeps_its_build_progress_with_default_direction() {
    let mut g = fixture();
    g.apply(
        Action::Build {
            kind: 5,
            x: 0,
            z: 1,
        },
        &RULES,
    )
    .unwrap();
    for _ in 0..10 {
        step(&mut g)
    }
    let mut old = serde_json::to_value(&g).unwrap();
    let map = old.as_object_mut().unwrap();
    map.remove("turned");
    map.remove("racks");
    let site = map.get_mut("sites").unwrap()[0].as_object_mut().unwrap();
    site.remove("turned");
    site.remove("change");
    let mut loaded: Game = serde_json::from_value(old).unwrap();
    loaded.upgrade(10).unwrap();
    assert_eq!(loaded, g);
    finish(&mut loaded);
    assert!(loaded.buildings.contains(&(5, 0, 1)));
}

#[test]
fn cross_old_edges_build_reload_and_protect_a_long_bridge() {
    for (dx, dz) in [(1, 0), (-1, 0), (0, 1), (0, -1)] {
        let mut g = fixture();
        for r in 3..17 {
            g.buildings.push((0, r * dx, r * dz));
        }
        let (x, z) = (17 * dx, 17 * dz);
        g.apply(Action::Build { kind: 0, x, z }, &RULES).unwrap();
        assert_eq!((g.qty(0), g.qty(1)), (8, 3));
        g.apply(
            Action::Staff {
                x,
                z,
                person: Some(1),
            },
            &RULES,
        )
        .unwrap();
        assert!(g.sites[0].route.len() >= 14);
        finish(&mut g);
        assert!(g.buildings.contains(&(0, x, z)));
        assert_eq!((g.qty(0), g.qty(1)), (4, 2));
        assert!(remove(&mut g, (0, 6 * dx, 6 * dz)).is_err());
    }
}

#[test]
fn floor_budget_includes_the_core_and_pending_tiles_but_not_equipment() {
    let mut g = fixture();
    for x in -20i16..=20 {
        for z in -20i16..=20 {
            if x.abs().max(z.abs()) > 2 && (x, z) != (20, 20) {
                g.buildings.push((0, x, z));
            }
        }
    }
    g.apply(
        Action::Build {
            kind: 0,
            x: 20,
            z: 20,
        },
        &RULES,
    )
    .unwrap();
    assert!(
        g.apply(
            Action::Build {
                kind: 0,
                x: -21,
                z: 0
            },
            &RULES
        )
        .is_err()
    );
    g.apply(
        Action::Build {
            kind: 4,
            x: -18,
            z: -14,
        },
        &RULES,
    )
    .unwrap();
    for x in [i16::MIN, -41, 41, i16::MAX] {
        assert!(g.apply(Action::Build { kind: 4, x, z: 0 }, &RULES).is_err());
    }
    g.upgrade(11).unwrap();
}

#[test]
fn a_long_channel_must_reach_open_sea() {
    let mut g = fixture();
    for x in 3..=10 {
        g.buildings.extend([(0, x, -1), (0, x, 1)]);
    }
    g.apply(
        Action::Build {
            kind: 7,
            x: 2,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    assert!(
        g.apply(
            Action::Build {
                kind: 0,
                x: 10,
                z: 0
            },
            &RULES
        )
        .is_err()
    );
    g.apply(Action::CancelBuild { x: 2, z: 0 }, &RULES).unwrap();
    g.apply(
        Action::Build {
            kind: 0,
            x: 10,
            z: 0,
        },
        &RULES,
    )
    .unwrap();
    assert!(
        g.apply(
            Action::Build {
                kind: 7,
                x: 2,
                z: 0
            },
            &RULES
        )
        .is_err()
    );
}
