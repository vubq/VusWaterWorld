//! A passive rail net owns its catch until a collector physically takes it.
//! Each catch keeps its labour so a full stack cannot block another material.
use crate::{
    Float, Game, Goods,
    catalog::{SALVAGE, SCOOP},
    crew::unit_weight,
};
use serde::{Deserialize, Serialize};

const CAPACITY: usize = 4;
const EFFORT: u16 = 300;
#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Catch {
    pub item: usize,
    pub work: u16,
}
#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Scoop {
    pub x: i16,
    pub z: i16,
    pub items: Vec<Catch>,
    pub worker: Option<usize>,
}
impl Scoop {
    pub(crate) fn new(x: i16, z: i16) -> Self {
        Self {
            x,
            z,
            items: Vec::new(),
            worker: None,
        }
    }
    fn mouth(&self) -> i16 {
        self.x * 100
    }
    fn faces(&self, f: &Float) -> bool {
        self.items.len() < CAPACITY
            && self.z.signum() == f.z.signum()
            && (90..=138).contains(&(f.z.abs() - self.z.abs() * 100))
    }
    fn loose(f: &Float) -> Option<usize> {
        if f.parcel != 0 || f.priority < 0 || f.equipment.is_some() {
            return None;
        }
        f.goods
            .iter()
            .position(|&n| n == 1)
            .filter(|&k| unit_weight(k) <= 2)
    }
}
impl Game {
    pub(crate) fn validate_scoops(&self) -> Result<(), &'static str> {
        if self.buildings.iter().filter(|b| b.0 == SCOOP).count() != self.scoops.len() {
            return Err("Missing rail net");
        }
        for (i, s) in self.scoops.iter().enumerate() {
            if !(-5..=4).contains(&s.x)
                || !matches!(s.z,-5..=-2|2..=5)
                || !self.buildings.contains(&(SCOOP, s.x, s.z))
                || s.items.len() > CAPACITY
                || s.items
                    .iter()
                    .any(|c| c.item >= crate::ITEMS || c.work >= EFFORT || unit_weight(c.item) > 2)
                || s.worker
                    .is_some_and(|id| id >= self.people.len() || s.items.is_empty())
                || self.scoops[..i]
                    .iter()
                    .any(|t| (s.x, s.z) == (t.x, t.z) || s.worker.is_some() && s.worker == t.worker)
            {
                return Err("Invalid rail net");
            }
        }
        Ok(())
    }
    pub(crate) fn netted(&self, k: usize) -> u16 {
        self.scoops
            .iter()
            .flat_map(|s| &s.items)
            .filter(|c| c.item == k)
            .count() as u16
    }
    fn net_allowed(&self, k: usize) -> bool {
        match self.collection[k] {
            crate::Collection::Stop => false,
            crate::Collection::Limit(limit) => {
                self.qty(k)
                    .saturating_add(self.incoming(true)[k])
                    .saturating_add(self.reserved_outputs()[k])
                    .saturating_add(self.netted(k))
                    < limit
            }
            _ => true,
        }
    }
    pub(crate) fn due_at_net(&self, f: &Float) -> bool {
        self.scoops
            .iter()
            .any(|s| s.mouth() > f.x && s.faces(f) && !self.locked((s.x, s.z)))
            && Scoop::loose(f).is_some_and(|k| self.net_allowed(k))
    }
    pub(crate) fn intercept(&mut self, slot: usize, next: i16, delay: u32) -> bool {
        let f = &self.objects[slot];
        if self.people.iter().any(|p| p.target == Some(slot)) {
            return false;
        }
        let Some(k) = Scoop::loose(f) else {
            return false;
        };
        let Some(n) = self.scoops.iter().position(|s| {
            f.x < s.mouth() && s.mouth() <= next && s.faces(f) && !self.locked((s.x, s.z))
        }) else {
            return false;
        };
        if !self.net_allowed(k) {
            return false;
        }
        self.scoops[n].items.push(Catch { item: k, work: 0 });
        let f = &mut self.objects[slot];
        f.goods.fill(0);
        f.x = next;
        f.speed = 0;
        f.priority = 0;
        self.drift[slot] = self.ticks + delay;
        true
    }
    fn loadable(&self, n: usize, i: usize, pending: &Goods) -> Option<usize> {
        self.scoops[n].items.iter().position(|c| {
            self.people[i].can_add(c.item) && self.room_for_after(c.item, pending) > 0
        })
    }
    pub(crate) fn can_unload(&self, n: usize, i: usize, pending: &Goods) -> bool {
        self.loadable(n, i, pending).is_some()
    }
    pub(crate) fn unload(&mut self, n: usize, i: usize) {
        let pending = self.incoming(self.scoops[n].worker.is_none());
        let Some(index) = self.loadable(n, i, &pending) else {
            self.release(i);
            return;
        };
        let net = &mut self.scoops[n];
        net.worker = Some(i);
        net.items.swap(0, index);
        let pos = (net.x, net.z);
        if !self.walk_area(i, pos, (2, 1), "Ra dỡ lưới") {
            return;
        }
        let p = &mut self.people[i];
        let s = &mut self.scoops[n];
        p.working = true;
        p.reason = "Dỡ lưới mạn".into();
        let c = &mut s.items[0];
        c.work += p.rate(SALVAGE);
        if c.work >= EFFORT {
            let k = s.items.remove(0).item;
            p.cargo[k] += 1;
            p.packages += 1;
            p.net_haul = true;
            // Gather up to one pack from the same net.
            if p.packages < crate::salvage::NET_LIMIT
                && !s.items.is_empty()
                && self.can_unload(n, i, &self.incoming(true))
            {
                return;
            }
            self.scoops[n].worker = None;
            let p = &mut self.people[i];
            p.returning = true;
            p.working = false;
            p.reason = "Mang về kho".into();
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Action, Balance, Collection};
    fn fixture() -> (Game, Balance) {
        let mut g = Game::default();
        g.buildings.extend([(SCOOP, -2, 2), (SCOOP, 0, 2)]);
        g.scoops.extend([Scoop::new(-2, 2), Scoop::new(0, 2)]);
        g.drift.fill(10000);
        for p in &mut g.people {
            p.priorities[0] = 0
        }
        (g, Balance::load("").unwrap())
    }
    fn incoming(g: &mut Game, k: usize) {
        let f = &mut g.objects[0];
        f.goods.fill(0);
        f.goods[k] = 1;
        f.id = 88;
        f.x = -205;
        f.z = 296;
        f.speed = 33;
        f.parcel = 0;
        f.priority = 0;
        g.drift[0] = 0;
    }
    #[test]
    fn crossing_only_once_and_never_takes_parcels_heavy_or_claimed_goods() {
        let (mut g, r) = fixture();
        for case in 0..7 {
            incoming(&mut g, 0);
            match case {
                0 => g.objects[0].parcel = 1,
                1 => incoming(&mut g, 19),
                2 => g.people[0].target = Some(0),
                3 => g.objects[0].priority = -1,
                4 => g.objects[0].z = 380,
                5 => g.collection[0] = Collection::Stop,
                _ => g.collection[0] = Collection::Limit(g.stock[0]),
            }
            g.tide(&r);
            assert!(g.scoops[0].items.is_empty());
            assert_eq!(g.objects[0].goods.iter().sum::<u16>(), 1);
            g.people[0].target = None;
        }
        g.collection[0] = Collection::Auto;
        for _ in 0..5 {
            incoming(&mut g, 0);
            g.prepare(&r);
            assert_eq!(g.objects[0].goods[0], 1);
            for _ in 0..8 {
                g.tide(&r);
            }
        }
        assert_eq!(g.scoops[0].items.len(), 4);
        assert_eq!(g.scoops[1].items.len(), 1);
        assert_eq!(g.stock[0], 8);
        assert_eq!(g.objects[0].goods[0], 0);
        assert!(g.target(0, 88, 1).is_err());
    }

    #[test]
    fn transfer_survives_recall_reload_and_only_credits_after_delivery() {
        let (mut g, r) = fixture();
        incoming(&mut g, 18);
        g.tide(&r);
        g.drift.fill(10000);
        g.people[0].pos = (-2, 1);
        g.people[0].priorities[0] = 3;
        g.apply(Action::Tick { steps: 1 }, &r).unwrap();
        let work = g.scoops[0].items[0].work;
        assert!(work > 0);
        g.recall(0).unwrap();
        assert_eq!(g.scoops[0].worker, None);
        g.people[1].priorities[0] = 3;
        let mut g: Game = serde_json::from_str(&serde_json::to_string(&g).unwrap()).unwrap();
        g.upgrade(10).unwrap();
        assert_eq!(g.scoops[0].items[0].work, work);
        let mut carried = false;
        for _ in 0..25 {
            g.apply(Action::Tick { steps: 1 }, &r).unwrap();
            if g.people[1].cargo[18] == 1 {
                carried = true;
                assert_eq!(g.qty(18), 0);
                assert_eq!(g.collected, 0);
                assert!(g.scoops[0].items.is_empty());
            }
        }
        assert!(carried);
        assert_eq!((g.qty(18), g.collected), (1, 1));
    }
    #[test]
    fn a_collector_batches_three_from_the_same_net_then_returns() {
        let (mut g, r) = fixture();
        g.scoops[0]
            .items
            .extend((0..4).map(|_| Catch { item: 18, work: 0 }));
        g.people[0].pos = (-2, 1);
        g.people[0].priorities[0] = 3;
        for _ in 0..30 {
            g.apply(Action::Tick { steps: 1 }, &r).unwrap();
            if g.people[0].returning {
                break;
            }
        }
        assert_eq!(g.people[0].cargo[18], 3);
        assert!(g.people[0].net_haul);
        assert_eq!(g.scoops[0].items.len(), 1);
        assert_eq!(g.scoops[0].worker, None);
        assert_eq!(g.qty(18), 0);
        let mut g: Game = serde_json::from_str(&serde_json::to_string(&g).unwrap()).unwrap();
        g.upgrade(10).unwrap();
        for _ in 0..4 {
            g.apply(Action::Tick { steps: 12 }, &r).unwrap();
        }
        assert_eq!((g.qty(18), g.collected), (4, 4));
        assert!(!g.people[0].net_haul);
    }

    #[test]
    fn either_side_can_catch_but_the_quota_is_shared() {
        let (mut g, r) = fixture();
        g.buildings.push((SCOOP, 0, -2));
        g.scoops.push(Scoop::new(0, -2));
        g.collection[18] = Collection::Limit(1);
        incoming(&mut g, 18);
        g.objects[0].x = -5;
        g.objects[0].z = -296;
        g.objects.swap(0, 1);
        g.drift.swap(0, 1);
        g.tide(&r);
        assert_eq!(g.scoops[2].items.len(), 1);
        incoming(&mut g, 18);
        g.tide(&r);
        assert_eq!(g.netted(18), 1);
        assert_eq!(g.objects[0].goods[18], 1);
    }

    #[test]
    fn unloading_a_net_uses_the_last_water_slot_without_losing_the_blocked_catch() {
        let (mut g, r) = fixture();
        g.stock = [46 * 99, 1, 1, 18, 0, 0];
        for p in &mut g.people {
            p.bottles = 0;
        }
        let held = || Catch {
            item: 18,
            work: 120,
        };
        g.scoops[0]
            .items
            .extend([held(), Catch { item: 4, work: 0 }]);
        g.people[0].priorities[0] = 3;
        for _ in 0..3 {
            g.apply(Action::Tick { steps: 12 }, &r).unwrap();
        }
        assert_eq!(
            g.qty(4) + g.people.iter().map(|p| p.bottles).sum::<u16>(),
            1
        );
        assert_eq!(g.scoops[0].items, [held()]);
        assert_eq!(g.scoops[0].worker, None);
    }

    #[test]
    fn storage_can_block_one_stack_without_stranding_another() {
        let (mut g, r) = fixture();
        g.stock = [46 * 99, 1, 1, 18, 25, 0];
        g.drift.fill(10000);
        g.scoops[0].items.extend([
            Catch {
                item: 18,
                work: 120,
            },
            Catch { item: 1, work: 0 },
        ]);
        g.people[0].priorities[0] = 3;
        for _ in 0..3 {
            g.apply(Action::Tick { steps: 12 }, &r).unwrap();
        }
        assert_eq!(g.stock[1], 2);
        assert_eq!(
            g.scoops[0].items,
            [Catch {
                item: 18,
                work: 120
            }]
        );
        assert_eq!(g.scoops[0].worker, None);
    }
}

#[test]
#[ignore = "paired economic measurement across currents"]
fn paired_scoop_sweep() {
    let r = crate::Balance::load("").unwrap();
    for nets in 0..=2 {
        let (mut trips, mut wet, mut net_work, mut delivered, mut lost) =
            (0u64, 0u64, 0u64, 0u64, 0u64);
        for seed in 1u32..=32 {
            let mut g = Game::default();
            g.seed_currents(|| seed.wrapping_mul(0x9e3779b9));
            for side in [2, -2].into_iter().take(nets) {
                g.buildings.push((SCOOP, -2, side));
                g.scoops.push(Scoop::new(-2, side));
            }
            for _ in 0..5 * 480 {
                let before: Vec<_> = g.people.iter().map(|p| p.swimming).collect();
                g.tick(&r);
                let after = g.people.iter().filter(|p| p.swimming).count();
                trips += g
                    .people
                    .iter()
                    .zip(before)
                    .filter(|(p, was)| p.swimming && !was)
                    .count() as u64;
                wet += after as u64;
                net_work += g
                    .people
                    .iter()
                    .filter(|p| p.reason == "Dỡ lưới mạn")
                    .count() as u64;
            }
            delivered += u64::from(g.collected);
            lost += u64::from(g.people.iter().any(|p| p.health == 0));
        }
        println!(
            "nets={nets} groups=32 days=5 swim={wet} launches={trips} unload={net_work} delivered={delivered} losses={lost}"
        );
    }
}
