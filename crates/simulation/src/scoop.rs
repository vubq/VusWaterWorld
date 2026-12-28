//! A passive rail net owns its catch until a collector physically takes it.
//! Each catch keeps its labour so a full stack cannot block another material.
use crate::{
    Float, Game, Goods,
    catalog::{SALVAGE, SCOOP},
};
use crate::{
    crew::Cell,
    current::{Face, Hull, velocity},
};
use serde::{Deserialize, Serialize};

// Centimetres in deck space, measured after the building and debris scales.
// The two-cell rail is centred 50 cm downstream of its first tile. Its
// outer floats span ±92 cm along the flow and reach 200 cm from the tile.
const HALF_SPAN: i32 = 92;
const OUTER: i32 = 200;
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
impl Float {
    pub(crate) fn hull_radius(&self) -> i16 {
        let r = if self.parcel != 0 {
            45
        } else {
            self.goods
                .iter()
                .position(|&n| n > 0)
                .map_or(42, |i| RADIUS[i])
        };
        (74 + r as i16).max(96)
    }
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
    // Sweep against the rounded rectangle in the net's own axes. Order by
    // first time of contact even for a reverse or diagonal crossing.
    fn touches(&self, f: &Float, next: Cell, item: usize, turned: bool) -> Option<f32> {
        if self.items.len() >= CAPACITY {
            return None;
        }
        let face = Face {
            end: turned,
            sign: if turned { self.x } else { self.z }.signum(),
        };
        let (a, b) = face.axes((self.x, self.z));
        let local = |p: Cell| {
            let (u, v) = face.axes(p);
            (
                f32::from(u) - f32::from(a) * 100. - 50.,
                f32::from(face.sign) * (f32::from(v) - f32::from(b) * 100.),
            )
        };
        let (x, z) = local((f.x, f.z));
        let (ex, ez) = local(next);
        let (dx, dz) = (ex - x, ez - z);
        let r = RADIUS[item] as f32;
        let (half, far) = (HALF_SPAN as f32, OUTER as f32);
        if x.min(ex) > half + r
            || x.max(ex) < -half - r
            || z.min(ez) > far + r
            || z.max(ez) < 50. - r
        {
            return None;
        }
        let inside = |a: f32, b: f32| {
            (a - a.clamp(-half, half)).powi(2) + (b - b.clamp(50., far)).powi(2) <= r * r
        };
        if inside(x, z) {
            return Some(0.);
        }
        let len = dx * dx + dz * dz;
        if len == 0. {
            return None;
        }
        let mut first = 2_f32;
        for side in [-1., 1.] {
            if dx != 0. {
                let t = (side * (half + r) - x) / dx;
                if (0.0..=1.0).contains(&t) && (50.0..=far).contains(&(z + t * dz)) {
                    first = first.min(t)
                }
            }
            for (depth, edge) in [(50., 50. - r), (far, far + r)] {
                if dz != 0. {
                    let t = (edge - z) / dz;
                    if (0.0..=1.0).contains(&t) && (x + t * dx).abs() <= half {
                        first = first.min(t)
                    }
                }
                let (u, v) = (side * half - x, depth - z);
                let dot = u * dx + v * dz;
                let discriminant = r * r * len - (u * dz - v * dx).powi(2);
                if discriminant >= 0. {
                    let t = (dot - discriminant.sqrt()) / len;
                    if (0.0..=1.0).contains(&t) {
                        first = first.min(t)
                    }
                }
            }
        }
        (first <= 1.).then_some(first)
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
            let (along, normal) = if self.turned.contains(&(s.x, s.z)) {
                (s.z, s.x)
            } else {
                (s.x, s.z)
            };
            if !crate::catalog::in_bounds(along)
                || along == crate::catalog::REACH
                || !crate::catalog::in_bounds(normal)
                || normal.abs() < 2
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
    fn contact(&self, f: &Float, next: Cell, item: usize) -> Option<usize> {
        self.scoops
            .iter()
            .enumerate()
            .filter_map(|(i, s)| {
                let at = s.touches(f, next, item, self.turned.contains(&(s.x, s.z)))?;
                (!self.locked((s.x, s.z))).then_some((i, at))
            })
            .min_by(|a, b| {
                // If both overlap at t=0 prefer the upstream mouth, independent
                // of the order in which the player placed the nets.
                let projection = |i: usize| {
                    let s = &self.scoops[i];
                    let turned = self.turned.contains(&(s.x, s.z));
                    let x = 100 * s.x + if turned { 125 * s.x.signum() } else { 50 };
                    let z = 100 * s.z + if turned { 50 } else { 125 * s.z.signum() };
                    i32::from(x) * i32::from(next.0 - f.x) + i32::from(z) * i32::from(next.1 - f.z)
                };
                a.1.total_cmp(&b.1)
                    .then_with(|| projection(a.0).cmp(&projection(b.0)))
            })
            .map(|(i, _)| i)
    }
    pub(crate) fn due_at_net(&self, f: &Float, hull: &Hull) -> bool {
        let Some(item) = Scoop::loose(f) else {
            return false;
        };
        if !self.net_allowed(item, None) {
            return false;
        }
        let mut probe = f.clone();
        for dt in 1..=14 {
            let pos = (probe.x, probe.z);
            let v = velocity(f, self.drift_seed, self.ticks + dt, pos);
            let next = hull.advance(pos, v, f);
            if self.contact(&probe, next, item).is_some() {
                return true;
            }
            if hull.passed(next) {
                break;
            }
            (probe.x, probe.z) = next;
        }
        false
    }
    pub(crate) fn intercept(&mut self, slot: usize, next: Cell, delay: u32) -> bool {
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
        (f.x, f.z) = next;
        f.speed = 0;
        f.priority = 0;
        self.drift[slot] = self.next_arrival(slot, delay);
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
        if !self.walk_area(i, pos, self.area(SCOOP, pos), "Ra dỡ lưới") {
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
    #[test]
    fn a_stern_corner_can_catch_passing_debris_but_the_centre_is_sheltered() {
        let r = Balance::load("").unwrap();
        let catches = |z| {
            let mut g = Game::default();
            g.seed_currents(|| 90263);
            g.buildings.push((SCOOP, 2, z));
            g.turned.push((2, z));
            g.scoops.push(Scoop::new(2, z));
            g.prepare(&r);
            let mut hits = 0;
            for tick in 1..=4800 {
                g.ticks = tick;
                g.tide(&r);
                hits += g.scoops[0].items.len();
                g.scoops[0].items.clear()
            }
            hits
        };
        assert!(catches(1) > catches(-1));
    }

    #[test]
    fn upstream_nets_screen_the_stern_without_pinning_ignored_cargo() {
        let r = Balance::load("").unwrap();
        for nets in [true, false] {
            let mut g = Game::default();
            g.seed_currents(|| 90263);
            let mut hits = [0; 4];
            if nets {
                for (x, z) in [(-1, 2), (-1, -2), (2, 1), (-2, -1)] {
                    g.buildings.push((SCOOP, x, z));
                    if x != -1 {
                        g.turned.push((x, z));
                    }
                    g.scoops.push(Scoop::new(x, z));
                }
            }
            g.prepare(&r);
            let mut ages = [0; 12];
            let mut restored: Game =
                serde_json::from_slice(&serde_json::to_vec(&g).unwrap()).unwrap();
            let hull = Hull::new(&g);
            for tick in 1..=4800 {
                if tick % 127 == 0 {
                    restored = serde_json::from_slice(&serde_json::to_vec(&g).unwrap()).unwrap();
                    restored.prepare(&r);
                }
                let before = g.objects.clone();
                for game in [&mut g, &mut restored] {
                    game.ticks = tick;
                    game.tide(&r);
                }
                assert_eq!(g, restored);
                for (i, f) in g.objects.iter().enumerate() {
                    if g.drift[i] > tick || f.id != before[i].id {
                        ages[i] = 0;
                        continue;
                    }
                    ages[i] += 1;
                    assert!(ages[i] < 480, "stuck at {tick}: {f:?}");
                    assert!(hull.gap((f.x, f.z)) >= 96);
                    assert!(
                        f32::from(f.x - before[i].x).hypot(f32::from(f.z - before[i].z)) <= 55.,
                        "jump at {tick}: {:?} -> {f:?}",
                        before[i]
                    );
                }
                for (i, s) in g.scoops.iter_mut().enumerate() {
                    hits[i] += s.items.len();
                    s.items.clear();
                    restored.scoops[i].items.clear();
                }
            }
            if nets {
                // Upstream nets can screen the stern completely.
                assert!([0, 1, 3].iter().all(|&i| hits[i] > 10), "{hits:?}");
                assert!(hits[2] < hits[3]);
            }
        }
    }
    #[test]
    fn reverse_crossing_meets_the_downstream_net_first() {
        let (mut g, _) = fixture();
        incoming(&mut g, 0);
        g.objects[0].x = 250;
        assert!(g.intercept(0, (-250, 296), 12));
        assert_eq!(g.scoops[1].items.len(), 1);
        assert_eq!(g.netted(0), 1);
    }
    #[test]
    fn front_and_rear_nets_accept_vertical_anchors_and_keep_water_clear() {
        for x in [-2, 2] {
            let mut g = Game::default();
            assert!(g.check_space(SCOOP, (x, -1), true, None).is_ok());
            g.buildings.push((SCOOP, x, -1));
            g.turned.push((x, -1));
            g.scoops.push(Scoop::new(x, -1));
            assert!(g.validate_scoops().is_ok());
            assert!(g.check_space(0, (x + x.signum(), 0), false, None).is_err());
            incoming(&mut g, 0);
            g.objects[0].x = x.signum() * 440;
            g.objects[0].z = -40;
            assert!(g.intercept(0, (x.signum() * 425, -25), 12));
            assert_eq!(g.netted(0), 1);
        }
    }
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
        f.id = 13;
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
                1 => g.objects[0].z = 452,
                2 => g.objects[0].x = -330,
                3 => g.objects[0].priority = -1,
                4 => g.objects[0].z = 442,
                5 => g.collection[0] = Collection::Stop,
                _ => g.collection[0] = Collection::Limit(g.stock[0]),
            }
            g.tide(&r);
            assert!(
                g.scoops[0].items.is_empty(),
                "case {case} {:?}",
                g.objects[0]
            );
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
        assert!(g.target(0, 13, 1).is_err());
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
            g.objects[0].z = sign * 441;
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
        for (item, z) in [(0, 442), (4, 428)] {
            let (mut g, r) = fixture();
            incoming(&mut g, item);
            g.objects[0].z = z;
            assert!(!g.due_at_net(&g.objects[0], &Hull::new(&g)));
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
        assert!(g.scoops[0].items.is_empty(), "{:?}", g.objects[0]);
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
            assert!(g.due_at_net(&g.objects[0], &Hull::new(&g)));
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
