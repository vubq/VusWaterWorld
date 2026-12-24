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
    g.stock[1] = 0;
    let before = g.stock;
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
    assert_eq!(g.stock, before);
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
    g.apply(
        Build {
            kind: 1,
            x: 3,
            z: 1,
        },
        &RULES,
    )
    .unwrap();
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
    advance(&mut g, 60);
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
