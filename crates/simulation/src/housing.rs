//! A bed belongs to a resident across shifts. Only finished homes grant beds.
use crate::{Game, catalog::TENT, crew::Cell};

pub(crate) fn doors((x, z): Cell, turned: bool) -> [Cell; 4] {
    if turned {
        [(x - 1, z), (x - 1, z + 1), (x + 2, z), (x + 2, z + 1)]
    } else {
        [(x, z - 1), (x + 1, z - 1), (x, z + 2), (x + 1, z + 2)]
    }
}

pub(crate) enum RestPlace {
    OnWay,
    Tent,
    Deck,
}

impl Game {
    pub(crate) fn wake_household(&mut self, home: Cell) {
        for p in &mut self.people {
            if p.home == Some(home) && p.resting {
                p.resting = false;
                p.reason = "Đổi chỗ nghỉ".into();
            }
        }
    }
    pub(crate) fn has_housing(&self) -> bool {
        self.buildings.iter().any(|b| b.0 == TENT) || self.sites.iter().any(|s| s.kind == TENT)
    }

    pub(crate) fn assign_homes(&mut self) {
        if !self.has_housing() && self.people.iter().all(|p| p.home.is_none()) {
            return;
        }
        let mut homes: Vec<_> = self
            .buildings
            .iter()
            .filter(|b| b.0 == TENT)
            .map(|&(_, x, z)| ((x, z), 2, self.locked((x, z))))
            .collect();
        // Reserve existing places first. During refits keep the household together,
        // but sleep on deck until the house is handed back.
        for p in &mut self.people {
            let Some(home) = p.home else { continue };
            if let Some((_, free, _)) = homes
                .iter_mut()
                .find(|(pos, free, _)| *pos == home && *free > 0 && p.health > 0)
            {
                *free -= 1;
            } else {
                p.home = None;
                p.resting = false;
            }
        }
        for p in &mut self.people {
            if p.health > 0
                && p.home.is_none()
                && let Some((pos, free, _)) = homes
                    .iter_mut()
                    .find(|(_, free, locked)| *free > 0 && !*locked)
            {
                p.home = Some(*pos);
                p.resting = false;
                *free -= 1;
            }
        }
    }

    pub(crate) fn go_to_bed(&mut self, i: usize) -> RestPlace {
        if let Some(home) = self.people[i].home.filter(|&c| !self.locked(c)) {
            let start = self.people[i].pos;
            let entries = doors(home, self.turned.contains(&home));
            let clear = |c: Cell| self.floor(c.0, c.1) && !self.occupied(c);
            if entries.contains(&start) && clear(start) {
                return RestPlace::Tent;
            }
            if let Some(route) = self.route_to(start, |c, _| entries.contains(&c) && clear(c), true)
                && let Some(&next) = route.get(1)
            {
                let p = &mut self.people[i];
                p.resting = false;
                p.pos = next;
                p.reason = "Về lều".into();
                return RestPlace::OnWay;
            }
        }
        // Legacy layouts and active refits can leave a worker behind a station.
        // Keep the reservation but never give a bonus when sleeping on deck.
        let (store, area) = self.nearest_store(i);
        if self.walk_area(i, store, area, "Tìm chỗ nghỉ") {
            RestPlace::Deck
        } else {
            self.people[i].resting = false;
            RestPlace::OnWay
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Action, Alter, Balance};
    use std::sync::LazyLock;
    static RULES: LazyLock<Balance> = LazyLock::new(|| Balance::load("").unwrap());
    fn step(g: &mut Game) {
        g.apply(Action::Tick { steps: 1 }, &RULES).unwrap();
        let mut restored: Game = serde_json::from_str(&serde_json::to_string(g).unwrap()).unwrap();
        restored.upgrade(11).unwrap();
        assert_eq!(g, &restored);
        *g = restored;
    }
    fn fixture() -> Game {
        let mut g = Game::default();
        g.drift.fill(10000);
        g.extra[4] = 6;
        for p in &mut g.people {
            p.priorities[0] = 0;
        }
        g
    }
    #[test]
    fn construction_supplies_and_beds_survive_reload() {
        let mut g = fixture();
        let before = g.stock;
        g.apply(
            Action::Build {
                kind: TENT,
                x: 1,
                z: -2,
            },
            &RULES,
        )
        .unwrap();
        assert_eq!(g.stock, before);
        assert_eq!(g.sites[0].order.total, 24);
        let mut partial = false;
        for _ in 0..150 {
            assert!(g.people.iter().all(|p| p.home.is_none()));
            step(&mut g);
            let Some(site) = g.sites.first() else { break };
            partial |= (1..8).contains(&site.order.spent.iter().sum::<u16>());
        }
        assert!(partial && g.sites.is_empty());
        assert_eq!(
            g.people.iter().filter(|p| p.home == Some((1, -2))).count(),
            2
        );
        assert_eq!(
            (
                before[0] - g.stock[0],
                before[1] - g.stock[1],
                6 - g.extra[4]
            ),
            (4, 2, 2)
        );
    }

    #[test]
    fn sleeping_requires_arrival_and_credit_is_per_person() {
        let mut g = fixture();
        g.buildings.push((TENT, 1, -2));
        for p in &mut g.people {
            p.shift = 2;
            p.fatigue = 70;
        }
        g.assign_homes();
        for _ in 0..8 {
            step(&mut g)
        }
        for p in &g.people[..2] {
            assert!(p.resting && doors((1, -2), false).contains(&p.pos));
        }
        let before: Vec<_> = g.people.iter().map(|p| p.fatigue).collect();
        for _ in 0..10 {
            step(&mut g)
        }
        let deltas: Vec<_> = g
            .people
            .iter()
            .zip(before)
            .map(|(p, n)| n - p.fatigue)
            .collect();
        assert_eq!(deltas, [11, 11, 10]);
        assert!(g.people[2].home.is_none());
    }
    #[test]
    fn preserve_households_on_move_and_rehouse_on_loss() {
        let mut g = fixture();
        g.buildings.push((TENT, 1, -2));
        g.assign_homes();
        g.apply(
            Action::Refit {
                kind: TENT,
                x: 1,
                z: -2,
                mode: Alter::Move,
                to: Some((-2, 1)),
                turned: true,
            },
            &RULES,
        )
        .unwrap();
        for _ in 0..100 {
            step(&mut g);
            if g.sites.is_empty() {
                break;
            }
        }
        assert_eq!(g.people[0].home, Some((-2, 1)));
        g.buildings.push((TENT, 1, -2));
        g.assign_homes();
        assert_eq!(g.people[2].home, Some((1, -2)));
        g.apply(
            Action::Refit {
                kind: TENT,
                x: -2,
                z: 1,
                mode: Alter::Dismantle,
                to: None,
                turned: false,
            },
            &RULES,
        )
        .unwrap();
        for _ in 0..100 {
            step(&mut g);
            if g.sites.is_empty() {
                break;
            }
        }
        assert_eq!(g.people[2].home, Some((1, -2)));
        assert_eq!(
            g.people.iter().filter(|p| p.home == Some((1, -2))).count(),
            2
        );
        assert!(g.people.iter().all(|p| p.health > 0));
    }
    #[test]
    fn blocked_legacy_layout_allows_deck_sleep_without_bonus() {
        let mut g = fixture();
        g.buildings.extend([(TENT, 1, -2), (5, 1, 0)]);
        g.people[0].pos = (-1, 1);
        g.people[0].shift = 2;
        g.people[0].fatigue = 80;
        g.assign_homes();
        for _ in 0..10 {
            step(&mut g);
        }
        assert!(g.people[0].resting);
        assert_eq!(g.people[0].fatigue, 70);
        assert_eq!(g.people[0].home, Some((1, -2)));
    }

    #[test]
    fn keep_a_door_open_before_and_after_handover() {
        let mut g = fixture();
        g.buildings.push((8, 1, 0));
        g.buildings.push((8, 2, 0));
        assert!(
            g.apply(
                Action::Build {
                    kind: TENT,
                    x: 1,
                    z: -2
                },
                &RULES
            )
            .is_err()
        );
        g.buildings.pop();
        g.buildings.pop();
        g.apply(
            Action::Build {
                kind: TENT,
                x: 1,
                z: -2,
            },
            &RULES,
        )
        .unwrap();
        assert!(
            g.apply(
                Action::Build {
                    kind: 5,
                    x: 1,
                    z: 0
                },
                &RULES
            )
            .is_err()
        );
        g.sites.clear();
        g.buildings.push((TENT, 1, -2));
        assert!(
            g.apply(
                Action::Build {
                    kind: 5,
                    x: 1,
                    z: 0
                },
                &RULES
            )
            .is_err()
        );
    }
}
