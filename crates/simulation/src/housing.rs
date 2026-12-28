//! Population capacity is independent of which beds are in use.
use crate::{Game, catalog::TENT, crew::Cell};
use std::collections::HashMap;

const BEDS: usize = 2;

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
    pub(crate) fn wake_sleepers(&mut self, home: Cell) {
        for p in &mut self.people {
            if p.sleeping_in == Some(home) {
                p.sleeping_in = None;
                p.resting = false;
                p.reason = "Đổi chỗ nghỉ".into();
            }
        }
    }
    pub(crate) fn has_housing(&self) -> bool {
        self.buildings.iter().any(|b| b.0 == TENT) || self.sites.iter().any(|s| s.kind == TENT)
    }

    fn open_tents(&self) -> impl Iterator<Item = Cell> + '_ {
        self.buildings
            .iter()
            .filter_map(|&(k, x, z)| (k == TENT && !self.locked((x, z))).then_some((x, z)))
    }

    pub fn housing_capacity(&self) -> usize {
        self.open_tents().count() * BEDS
    }

    /// Admission limit for future arrivals and births, independent of sleep shifts.
    pub fn can_add_residents(&self, count: usize) -> bool {
        let alive = self.people.iter().filter(|p| p.health > 0).count();
        count > 0 && count <= self.housing_capacity().saturating_sub(alive)
    }

    // Old saves also contain a home for workers away on shift. Only sleepers
    // already at a usable entrance can carry occupancy across a reload.
    pub(crate) fn clear_invalid_sleepers(&mut self) {
        for i in 0..self.people.len() {
            let p = &self.people[i];
            let Some(tent) = p.sleeping_in else { continue };
            if !p.resting
                || p.health == 0
                || p.swimming
                || p.returning
                || !self.open_tents().any(|c| c == tent)
                || !doors(tent, self.turned.contains(&tent)).contains(&p.pos)
                || !self.floor(p.pos.0, p.pos.1)
                || self.occupied(p.pos)
                || self.people[..i]
                    .iter()
                    .filter(|q| q.sleeping_in == Some(tent))
                    .count()
                    >= BEDS
            {
                self.people[i].sleeping_in = None;
            }
        }
    }

    pub(crate) fn go_to_bed(&mut self, i: usize) -> RestPlace {
        let p = &self.people[i];
        if p.resting {
            return if p.sleeping_in.is_some() {
                RestPlace::Tent
            } else {
                RestPlace::Deck
            };
        }
        let start = p.pos;
        let mut entries = HashMap::new();
        for tent in self.open_tents() {
            let occupied = self
                .people
                .iter()
                .filter(|q| q.resting && q.health > 0 && q.sleeping_in == Some(tent))
                .count();
            if occupied < BEDS {
                for c in doors(tent, self.turned.contains(&tent)) {
                    entries.entry(c).or_insert(tent);
                }
            }
        }
        // Recheck the remaining beds on arrival. Walking never reserves a place.
        if let Some(&tent) = entries.get(&start)
            && self.floor(start.0, start.1)
            && !self.occupied(start)
        {
            self.people[i].sleeping_in = Some(tent);
            return RestPlace::Tent;
        }
        if !entries.is_empty()
            && let Some(route) =
                self.route_to(start, |c, _| entries.contains_key(&c) && c != start, true)
            && let Some(&next) = route.get(1)
        {
            let p = &mut self.people[i];
            p.pos = next;
            p.reason = "Tới lều".into();
            return RestPlace::OnWay;
        }
        // Full tents or inaccessible entrances leave the deck as a fallback.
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
            assert!(g.people.iter().all(|p| p.sleeping_in.is_none()));
            step(&mut g);
            let Some(site) = g.sites.first() else { break };
            partial |= (1..8).contains(&site.order.spent.iter().sum::<u16>());
        }
        assert!(partial && g.sites.is_empty());
        assert_eq!(g.housing_capacity(), 2);
        assert!(g.people.iter().all(|p| p.sleeping_in.is_none()));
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
        for _ in 0..8 {
            step(&mut g)
        }
        assert_eq!(
            g.people.iter().filter(|p| p.sleeping_in.is_some()).count(),
            2
        );
        for p in g.people.iter().filter(|p| p.sleeping_in.is_some()) {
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
        for (p, delta) in g.people.iter().zip(deltas) {
            assert!(p.resting);
            assert_eq!(delta, if p.sleeping_in.is_some() { 11 } else { 10 });
        }
    }
    #[test]
    fn last_bed_can_change_hands_without_reservations() {
        let mut g = fixture();
        assert_eq!(g.housing_capacity(), 0);
        assert!(!g.can_add_residents(1));
        g.buildings.push((TENT, 1, -2));
        g.people[0].pos = (-1, 1);
        g.people[0].fatigue = 98;
        step(&mut g);
        assert_eq!(g.people[0].reason, "Tới lều");
        assert!(g.people.iter().all(|p| p.sleeping_in.is_none()));
        for p in &mut g.people[1..] {
            p.pos = (1, 0);
            p.fatigue = 98;
        }
        step(&mut g);
        assert!(g.people[1..].iter().all(|p| p.sleeping_in == Some((1, -2))));
        assert!(g.people[0].sleeping_in.is_none());
        g.people[1].fatigue = 0;
        g.people[0].fatigue = 0;
        step(&mut g);
        assert!(g.people[1].sleeping_in.is_none());
        g.people[0].fatigue = 98;
        for _ in 0..6 {
            step(&mut g);
        }
        assert_eq!(g.people[0].sleeping_in, Some((1, -2)));
        assert!(!g.can_add_residents(1));
    }

    #[test]
    fn first_available_entrance_wins_and_a_full_tent_is_bypassed() {
        let mut g = fixture();
        g.buildings.extend([(TENT, -2, -2), (TENT, 1, -2)]);
        g.people[0].pos = (1, 0);
        g.people[0].fatigue = 98;
        step(&mut g);
        assert_eq!(g.people[0].sleeping_in, Some((1, -2)));
        g.people[1].pos = (1, 0);
        g.people[1].fatigue = 98;
        step(&mut g);
        g.people[2].pos = (1, 0);
        g.people[2].fatigue = 98;
        for _ in 0..12 {
            step(&mut g);
        }
        assert_eq!(g.people[2].sleeping_in, Some((-2, -2)));
        assert!(g.can_add_residents(1));
        assert!(!g.can_add_residents(2));
    }

    #[test]
    fn legacy_assignments_are_discarded_unless_asleep_inside() {
        let mut g = fixture();
        g.buildings.push((TENT, 1, -2));
        let mut data = serde_json::to_value(&g).unwrap();
        for (i, p) in data["people"]
            .as_array_mut()
            .unwrap()
            .iter_mut()
            .enumerate()
        {
            p["home"] = serde_json::json!([1, -2]);
            p["resting"] = serde_json::json!(i != 1);
            p["pos"] = if i == 2 {
                serde_json::json!([-1, 1])
            } else {
                serde_json::json!([1, 0])
            };
        }
        let mut restored: Game = serde_json::from_value(data).unwrap();
        restored.upgrade(11).unwrap();
        assert_eq!(restored.people[0].sleeping_in, Some((1, -2)));
        assert!(restored.people[1..].iter().all(|p| p.sleeping_in.is_none()));
        assert!(
            !serde_json::to_string(&restored)
                .unwrap()
                .contains(r#""home""#)
        );
    }
    #[test]
    fn moving_and_dismantling_release_sleepers_and_change_capacity() {
        let mut g = fixture();
        g.buildings.push((TENT, 1, -2));
        g.people[0].pos = (1, 0);
        g.people[0].sleeping_in = Some((1, -2));
        g.people[0].resting = true;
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
        assert_eq!(g.housing_capacity(), 0);
        assert!(!g.people[0].resting);
        assert!(g.people[0].sleeping_in.is_none());
        for _ in 0..100 {
            step(&mut g);
            if g.sites.is_empty() {
                break;
            }
        }
        assert!(g.buildings.contains(&(TENT, -2, 1)));
        assert_eq!(g.housing_capacity(), 2);
        g.buildings.push((TENT, 1, -2));
        assert_eq!(g.housing_capacity(), 4);
        assert!(g.can_add_residents(1));
        assert!(!g.can_add_residents(2));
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
        assert!(!g.can_add_residents(1));
        assert_eq!(g.housing_capacity(), 2);
        assert!(g.people.iter().all(|p| p.sleeping_in.is_none()));
        assert!(g.people.iter().all(|p| p.health > 0));
    }
    #[test]
    fn blocked_legacy_layout_allows_deck_sleep_without_bonus() {
        let mut g = fixture();
        g.buildings.extend([(TENT, 1, -2), (5, 1, 0)]);
        g.people[0].pos = (-1, 1);
        g.people[0].shift = 2;
        g.people[0].fatigue = 80;
        for _ in 0..10 {
            step(&mut g);
        }
        assert!(g.people[0].resting);
        assert_eq!(g.people[0].fatigue, 70);
        assert!(g.people[0].sleeping_in.is_none());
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
