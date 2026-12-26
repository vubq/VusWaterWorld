use crate::{Balance, Game, catalog::key, crew::Cell};
use serde::{Deserialize, Serialize};
use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap};

const NEIGHBORS: [Cell; 4] = [(1, 0), (-1, 0), (0, 1), (0, -1)];
fn normal() -> u8 {
    1
}

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Site {
    pub kind: usize,
    pub x: i16,
    pub z: i16,
    pub worker: Option<usize>,
    #[serde(flatten)]
    pub order: crate::WorkOrder,
    pub route: Vec<Cell>,
    pub arrival: u32,
    #[serde(default)]
    pub assigned: Option<usize>,
    #[serde(default = "normal")]
    pub priority: u8,
}
impl Site {
    pub(crate) fn release(&mut self) {
        self.worker = None;
        self.route.clear();
        self.arrival = 0;
    }
}
impl Game {
    pub(crate) fn floor(&self, x: i16, z: i16) -> bool {
        (x.abs() <= 2 && z.abs() <= 2) || self.buildings.contains(&(0, x, z))
    }
    pub(crate) fn build(
        &mut self,
        kind: usize,
        x: i16,
        z: i16,
        rules: &Balance,
    ) -> Result<(), &'static str> {
        if !crate::BUILDABLE.contains(&kind) {
            return Err("Chưa mở công trình này");
        }
        let cost = rules.build.get(kind).ok_or("Công trình không hợp lệ")?;
        if !(-5..=5).contains(&x) || !(-5..=5).contains(&z) {
            return Err("Đã đến giới hạn bè");
        }
        if self.sites.iter().any(|s| (s.x, s.z) == (x, z)) {
            return Err("Ô này đã có công trường");
        }
        if kind == 0 {
            if self.floor(x, z) || !NEIGHBORS.iter().any(|(dx, dz)| self.floor(x + dx, z + dz)) {
                return Err("Hãy chọn ô nước kề sàn bè");
            }
        } else if !self.floor(x, z)
            || (x.abs() <= 2 && z.abs() <= 2)
            || self
                .buildings
                .iter()
                .any(|&(k, a, b)| k != 0 && a == x && b == z)
        {
            return Err("Chọn một ô sàn mở rộng còn trống");
        }
        self.sites.push(Site {
            kind,
            x,
            z,
            order: crate::WorkOrder::new(rules.build_ticks[kind], *cost),
            worker: None,
            route: vec![],
            arrival: 0,
            assigned: None,
            priority: 1,
        });
        Ok(())
    }

    pub(crate) fn site_index(&self, x: i16, z: i16) -> Result<usize, &'static str> {
        self.sites
            .iter()
            .position(|s| (s.x, s.z) == (x, z))
            .ok_or("Công trường không còn tồn tại")
    }

    pub(crate) fn cancel_build(&mut self, x: i16, z: i16) -> Result<(), &'static str> {
        let index = self.site_index(x, z)?;
        let site = self.sites.remove(index);
        if let Some(i) = site.worker {
            self.people[i].working = false;
        }
        for p in &mut self.people {
            if p.haul == Some(key(x, z)) {
                p.haul = None;
                p.returning = true;
            }
        }
        for (k, v) in site.order.supplied.into_iter().enumerate() {
            let count = self.capacity().saturating_sub(self.stock[k]).min(v);
            self.stock[k] += count;
            if count < v {
                let mut overflow = [0; 12];
                overflow[k] = v - count;
                self.drops.push((x, z, overflow));
            }
        }
        Ok(())
    }

    pub(crate) fn staff(
        &mut self,
        x: i16,
        z: i16,
        person: Option<usize>,
    ) -> Result<(), &'static str> {
        let index = self.site_index(x, z)?;
        if let Some(id) = person {
            if self.living(id)?.swimming {
                return Err("Chờ người bơi về bè");
            }
            let path = self
                .route(self.people[id].pos, (x, z))
                .ok_or("Không có lối đến")?;
            self.release(id);
            self.people[id].recall_until = 0;
            for site in &mut self.sites {
                if site.assigned == Some(id) {
                    site.assigned = None
                }
            }
            if let Some(old) = self.sites[index].worker {
                self.release(old)
            }
            self.sites[index].route = path;
            self.sites[index].worker = Some(id);
            self.sites[index].assigned = Some(id);
            self.sites[index].priority = 2;
        } else {
            if let Some(old) = self.sites[index].worker {
                self.release(old)
            }
            self.sites[index].assigned = None;
            self.sites[index].priority = 0;
        }
        Ok(())
    }
    // Prefer clear deck over edge cargo tiles, and never cross facilities,
    // other sites, or central starter props unless no open route exists.
    fn step_cost(&self, cell: Cell) -> u16 {
        if matches!(cell, (0, 0) | (-2..=-1, -2..=-1) | (1..=2, -2))
            || self
                .buildings
                .iter()
                .any(|&(k, a, b)| k != 0 && cell == (a, b))
            || self.sites.iter().any(|s| cell == (s.x, s.z))
        {
            return 50;
        }
        if matches!(cell, (-2, 1..=2) | (-1, 2) | (2, -1) | (2, 1..=2)) {
            return 8;
        }
        1
    }

    // Stand on an existing adjacent tile. Weighted search keeps routes around
    // buildings and starter props while keeping every connected tile reachable.
    pub(crate) fn route(&self, start: Cell, goal: Cell) -> Option<Vec<Cell>> {
        let mut queue = BinaryHeap::from([Reverse((0u16, start))]);
        let mut dist = HashMap::from([(start, 0u16)]);
        let mut parent = HashMap::from([(start, start)]);
        let mut best: Option<(u16, Cell)> = None;
        while let Some(Reverse((cost, cell @ (x, z)))) = queue.pop() {
            if best.is_some_and(|(limit, _)| cost >= limit) {
                break;
            }
            if cost > dist[&cell] {
                continue;
            }
            for (dx, dz) in NEIGHBORS {
                let next = (x + dx, z + dz);
                if next == goal {
                    let total = cost + 1;
                    if best.is_none_or(|(limit, _)| total < limit) {
                        best = Some((total, cell));
                    }
                    continue;
                }
                if !self.floor(next.0, next.1) {
                    continue;
                }
                let next_cost = cost.saturating_add(self.step_cost(next));
                if dist.get(&next).is_none_or(|&prev| next_cost < prev) {
                    dist.insert(next, next_cost);
                    parent.insert(next, cell);
                    queue.push(Reverse((next_cost, next)));
                }
            }
        }
        let (_, mut at) = best?;
        let mut path = vec![at];
        while at != start {
            at = parent[&at];
            path.push(at);
        }
        path.reverse();
        Some(path)
    }

    pub(crate) fn construct(&mut self, n: usize, i: usize) {
        let (x, z) = (self.sites[n].x, self.sites[n].z);
        let dest = key(x, z);
        let order = &self.sites[n].order;
        let need = order.remaining();
        let deliver = self.people[i].haul == Some(dest);
        if !deliver
            && need
                .iter()
                .enumerate()
                .any(|(k, &v)| v > 0 && self.stock[k] > 0)
            && (order.supplied.iter().all(|&v| v == 0) || order.missing(&[0; 6]).is_some())
        {
            let store = self.nearest_store(i);
            if !self.walk(i, store, "Đến kho lấy vật tư") {
                return;
            }
            for (k, &v) in need.iter().enumerate() {
                let p = &mut self.people[i];
                let unit_weight = crate::crew::unit_weight(k);
                let amount = v
                    .min(self.stock[k])
                    .min(p.stack(k))
                    .min((p.capacity().saturating_sub(p.weight())) / unit_weight);
                if amount == 0 || p.load() >= p.slots() {
                    continue;
                }
                p.cargo[k] = amount;
                self.stock[k] -= amount;
                p.haul = Some(dest);
            }
            self.sites[n].arrival = self.ticks + 1;
            return;
        }
        if !self.walk(
            i,
            (x, z),
            if deliver {
                "Giao vật tư"
            } else {
                "Đến công trường"
            },
        ) {
            return;
        }
        let p = &mut self.people[i];
        let site = &mut self.sites[n];
        site.arrival = self.ticks;
        if deliver {
            for (k, v) in site.order.supplied.iter_mut().enumerate() {
                let sent = need[k].min(p.cargo[k]);
                *v += sent;
                p.cargo[k] -= sent;
            }
            p.haul = None;
        }
        if site.order.missing(&[0; 6]).is_some() {
            site.release();
            p.reason = "Chờ vật tư".into();
            return;
        }
        p.reason = "Đang xây".into();
        p.working = true;
        site.order.advance(p.rate(crate::catalog::CONSTRUCTION), i);
        if site.order.complete() {
            let finished = self.sites.remove(n);
            self.buildings.push((finished.kind, x, z));
            for (j, v) in finished.order.credit.iter().enumerate() {
                if *v > 0 {
                    self.credit(j, crate::catalog::CONSTRUCTION, u32::from(*v))
                }
            }
            self.record(if finished.kind == 0 {
                "Đã ghép sàn bè."
            } else {
                "Đã hoàn thiện công trình."
            });
        }
    }
}
