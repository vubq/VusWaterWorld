//! A passive rail net owns its catch until a collector physically takes it.
//! Each catch keeps its labour so a full stack cannot block another material.
use crate::{
    Float, Game, Goods,
    catalog::{SALVAGE, SCOOP},
};
use serde::{Deserialize, Serialize};

// Centimetres in deck space, measured after the building and debris scales.
// The two-cell rail is centred 50 cm downstream of its first tile. Its
// outer floats span ±92 cm along the flow and reach 142 cm from the tile.
const HALF_SPAN: i32 = 92;
const OUTER: i32 = 142;
const RADIUS: [i32; crate::ITEMS] = [
    41, 34, 31, 32, 27, 25, 39, 27, 32, 42, 35, 33, 27, 22, 32, 33, 41, 41, 38, 38, 41,
];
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
    // Sweep the item's horizontal bounding circle along its actual motion.
    // Rounded corners avoid catching a near miss outside the end float.
    fn touches(&self, f: &Float, next: i16, item: usize) -> bool {
        if self.items.len() >= CAPACITY || self.z.signum() != f.z.signum() {
            return false;
        }
        let center = i32::from(self.x) * 100 + 50;
        let depth = i32::from(f.z).abs() - i32::from(self.z).abs() * 100;
        let dz = depth - depth.clamp(50, OUTER);
        let dx = (center - HALF_SPAN - i32::from(next.max(f.x)))
            .max(i32::from(next.min(f.x)) - center - HALF_SPAN)
            .max(0);
        let radius = RADIUS[item];
        dx <= radius && dz.abs() <= radius && dx * dx + dz * dz <= radius * radius
    }
    fn loose(f: &Float) -> Option<usize> {
        if f.parcel != 0 || f.priority < 0 || f.equipment.is_some() {
            return None;
        }
        f.goods.iter().position(|&n| n == 1)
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
                    .any(|c| c.item >= crate::ITEMS || c.work >= EFFORT)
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
    fn net_allowed(&self, k: usize, takeover: Option<usize>) -> bool {
        match self.collection[k] {
            crate::Collection::Stop => false,
            crate::Collection::Limit(limit) => {
                self.qty(k)
                    .saturating_add(self.incoming_except(true, takeover)[k])
                    .saturating_add(self.reserved_outputs()[k])
                    .saturating_add(self.netted(k))
                    < limit
            }
            _ => true,
        }
    }
    fn contact(&self, f: &Float, next: i16, item: usize) -> Option<usize> {
        self.scoops
            .iter()
            .enumerate()
            .filter(|(_, s)| s.touches(f, next, item) && !self.locked((s.x, s.z)))
            .min_by_key(|(_, s)| s.x)
            .map(|(n, _)| n)
    }
    pub(crate) fn due_at_net(&self, f: &Float) -> bool {
        Scoop::loose(f)
            .is_some_and(|k| self.contact(f, i16::MAX, k).is_some() && self.net_allowed(k, None))
    }
    pub(crate) fn intercept(&mut self, slot: usize, next: i16, delay: u32) -> bool {
        let f = &self.objects[slot];
        let Some(k) = Scoop::loose(f) else {
            return false;
        };
        let Some(n) = self.contact(f, next, k) else {
            return false;
        };
        if !self.net_allowed(k, Some(slot)) {
            return false;
        }
        self.scoops[n].items.push(Catch { item: k, work: 0 });
        for p in &mut self.people {
            if p.target == Some(slot) {
                p.target = None;
                p.returning = p.swimming || p.has_cargo();
            }
        }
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
    fn crossing_only_once_respects_parcels_filters_and_full_nets() {
        let (mut g, r) = fixture();
        for case in 0..6 {
            incoming(&mut g, 0);
            match case {
                0 => g.objects[0].parcel = 1,
                1 => g.objects[0].z = 400,
                2 => g.objects[0].x = -330,
                3 => g.objects[0].priority = -1,
                4 => g.objects[0].z = 385,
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
    fn first_contact_includes_end_of_plank_and_outer_edge_on_both_banks() {
        for sign in [1, -1] {
            let (mut g, r) = fixture();
            let slot = usize::from(sign < 0);
            if sign < 0 {
                g.buildings.push((SCOOP, -2, -2));
                g.scoops.push(Scoop::new(-2, -2));
            }
            incoming(&mut g, 0);
            g.objects[0].x = -254;
            g.objects[0].z = sign * 383;
            g.objects.swap(0, slot);
            g.drift.swap(0, slot);
            g.prepare(&r);
            assert_eq!(g.netted(0), 0);
            g.tide(&r);
            assert_eq!(g.netted(0), 1);
            assert_eq!(g.objects[slot].goods[0], 0);
            assert_eq!(g.objects[slot].speed, 0);
            assert!(g.drift[slot] > g.ticks);
            assert_eq!(g.qty(0), 8);
        }
    }

    #[test]
    fn no_catch_past_tip_or_when_only_a_smaller_object_is_nearby() {
        for (item, z) in [(0, 384), (4, 375)] {
            let (mut g, r) = fixture();
            incoming(&mut g, item);
            g.objects[0].z = z;
            assert!(!g.due_at_net(&g.objects[0]));
            g.tide(&r);
            assert_eq!(g.netted(item), 0);
            assert_eq!(g.objects[0].goods[item], 1);
        }
    }

    #[test]
    fn net_takes_over_final_quota_from_swimmer_without_taking_previous_cargo() {
        let (mut g, r) = fixture();
        incoming(&mut g, 18);
        g.objects[0].z = 367;
        g.people[0].target = Some(0);
        g.people[0].swimming = true;
        g.people[0].cargo[1] = 1;
        g.people[0].packages = 1;
        g.collection[18] = Collection::Limit(1);
        g.tide(&r);
        assert_eq!(g.people[0].target, None);
        assert!(g.people[0].returning);
        assert_eq!(g.people[0].cargo[1], 1);
        assert_eq!(g.netted(18), 1);
        incoming(&mut g, 18);
        g.tide(&r);
        assert_eq!(g.netted(18), 1);
        assert_eq!(g.objects[0].goods[18], 1);
    }

    #[test]
    fn a_full_net_keeps_the_claim_until_space_opens_during_contact() {
        let (mut g, r) = fixture();
        g.scoops[0]
            .items
            .extend((0..4).map(|_| Catch { item: 0, work: 0 }));
        incoming(&mut g, 4);
        g.people[0].target = Some(0);
        g.tide(&r);
        assert_eq!(g.people[0].target, Some(0));
        assert_eq!(g.netted(4), 0);
        g.scoops[0].items.pop();
        g.tide(&r);
        assert_eq!(g.people[0].target, None);
        assert!(!g.people[0].returning);
        assert_eq!(g.netted(4), 1);
    }

    #[test]
    fn only_the_first_net_in_the_flow_can_take_an_overlapping_item() {
        let (mut g, r) = fixture();
        g.scoops.reverse();
        incoming(&mut g, 0);
        g.objects[0].x = -50;
        g.tide(&r);
        assert!(g.scoops[0].items.is_empty());
        assert_eq!(g.scoops[1].items.len(), 1);
        assert_eq!(g.netted(0), 1);
    }
    #[test]
    fn another_claim_still_owns_its_share_of_the_quota() {
        let (mut g, r) = fixture();
        incoming(&mut g, 18);
        g.objects[1].goods.fill(0);
        g.objects[1].goods[18] = 1;
        g.objects[1].parcel = 0;
        g.objects[1].priority = 0;
        g.drift[1] = 0;
        g.people[0].target = Some(1);
        g.collection[18] = Collection::Limit(1);
        g.tide(&r);
        assert_eq!(g.netted(18), 0);
        assert_eq!(g.people[0].target, Some(1));
        assert_eq!(g.objects[0].goods[18], 1);
    }
    #[test]
    fn bundles_and_cans_survive_reload_and_are_unloaded_by_weight() {
        let (mut g, r) = fixture();
        for item in [2, 16, 19, 20] {
            incoming(&mut g, item);
            assert!(g.due_at_net(&g.objects[0]));
            g.tide(&r);
            assert_eq!(g.netted(item), 1);
        }
        let mut g: Game = serde_json::from_str(&serde_json::to_string(&g).unwrap()).unwrap();
        g.upgrade(11).unwrap();
        g.drift.fill(10000);
        let cans = g.qty(2);
        g.people[0].priorities[0] = 3;
        for _ in 0..90 {
            g.tick(&r);
            assert!(g.people[0].weight() <= g.people[0].capacity());
        }
        assert!(g.scoops[0].items.is_empty());
        assert_eq!(g.qty(2), cans + 1);
        for item in [16, 19, 20] {
            assert_eq!(g.qty(item), 1);
        }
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
