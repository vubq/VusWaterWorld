use crate::{
    Balance, Game,
    catalog::{STORAGE, key},
    crew::Cell,
};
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
    #[serde(default)]
    pub turned: bool,
    #[serde(default)]
    pub change: Option<crate::refit::Change>,
}
impl Site {
    pub(crate) fn release(&mut self) {
        if let Some(c) = &mut self.change {
            c.carrying = false;
        }
        self.worker = None;
        self.route.clear();
        self.arrival = 0;
    }
}
impl Game {
    pub(crate) fn floor(&self, x: i16, z: i16) -> bool {
        (x.abs() <= 2 && z.abs() <= 2) || self.buildings.contains(&(0, x, z))
    }
    pub(crate) fn occupied(&self, cell: Cell) -> bool {
        self.buildings
            .iter()
            .any(|&(k, a, b)| k != 0 && crate::refit::inside((a, b), self.area(k, (a, b)), cell))
            || self.sites.iter().any(|s| s.contains(cell))
    }
    fn has_inlet(&self, kind: usize, (x, z): Cell, turned: bool, added: Option<Cell>) -> bool {
        if kind == crate::catalog::SCOOP {
            let rim = if turned { x } else { z };
            return rim.abs() >= 2
                && (0..2).all(|along| {
                    (1..=2).all(|depth| {
                        let step = depth * rim.signum();
                        let cell = if turned {
                            (x + step, z + along)
                        } else {
                            (x + along, z + step)
                        };
                        added != Some(cell)
                            && !self.floor(cell.0, cell.1)
                            && !self.sites.iter().any(|s| s.kind == 0 && (s.x, s.z) == cell)
                    })
                });
        }
        // A well enclosed by new floors is not a usable fishing or water intake.
        let mut solid: std::collections::HashSet<_> = self
            .floor_cells()
            .chain(
                self.sites
                    .iter()
                    .filter(|s| s.kind == 0)
                    .map(|s| (s.x, s.z)),
            )
            .chain(added)
            .collect();
        let bound = solid
            .iter()
            .map(|(x, z)| x.abs().max(z.abs()))
            .max()
            .unwrap_or(2);
        let (w, d) = crate::refit::size(kind, turned);
        (z..z + d)
            .flat_map(|b| [(x - 1, b), (x + w, b)])
            .chain((x..x + w).flat_map(|a| [(a, z - 1), (a, z + d)]))
            .any(|start| {
                if !solid.insert(start) {
                    return false;
                }
                let mut queue = vec![start];
                while let Some((x, z)) = queue.pop() {
                    if x.abs().max(z.abs()) > bound {
                        return true;
                    }
                    for (dx, dz) in NEIGHBORS {
                        let next = (x + dx, z + dz);
                        if solid.insert(next) {
                            queue.push(next)
                        }
                    }
                }
                false
            })
    }
    pub(crate) fn build(
        &mut self,
        kind: usize,
        x: i16,
        z: i16,
        turned: bool,
        rules: &Balance,
    ) -> Result<(), &'static str> {
        self.check_space(kind, (x, z), turned, None)?;
        let planned = Site::new(
            kind,
            (x, z),
            turned,
            crate::WorkOrder::new(
                rules.build_ticks[kind],
                rules.build[kind],
                self.people.len(),
            ),
        );
        if kind != 0
            && let Some((k, (a, b))) = self.sites.iter().find_map(|s| {
                s.change
                    .filter(|c| c.mode == crate::Alter::Move)
                    .map(|c| (s.kind, c.from))
            })
            && !self.reachable_after(Some((k, a, b)), &planned)
        {
            return Err("Cần chừa lối đi sau khi dời trạm");
        }
        if kind != 0
            && (kind == crate::catalog::TENT || self.has_housing())
            && !self.reachable_after(None, &planned)
        {
            return Err("Cần chừa đường từ cửa lều tới kho");
        }
        self.sites.push(planned);
        Ok(())
    }
    pub(crate) fn check_space(
        &self,
        kind: usize,
        (x, z): Cell,
        turned: bool,
        skip: Option<(usize, i16, i16)>,
    ) -> Result<(), &'static str> {
        if turned && !crate::refit::rotatable(kind) {
            return Err("Không thể xoay công trình này");
        }
        if !crate::BUILDABLE.contains(&kind) {
            return Err("Chưa mở công trình này");
        }
        let (fw, fd) = crate::refit::size(kind, turned);
        if self.sites.iter().any(|s| s.kind == 0 && s.change.is_some()) {
            return Err("Chờ tháo sàn xong");
        }
        use crate::catalog::{MAX_TILES, in_bounds};
        if !in_bounds(x) || !in_bounds(z) || !in_bounds(x + fw - 1) || !in_bounds(z + fd - 1) {
            return Err("Đã đến giới hạn bè");
        }
        if kind == 0
            && 25
                + self.buildings.iter().filter(|b| b.0 == 0).count()
                + self.sites.iter().filter(|s| s.kind == 0).count()
                >= MAX_TILES
        {
            return Err("Đã đủ 1.681 ô sàn");
        }
        if kind == crate::catalog::SCOOP {
            let rim = if turned { x } else { z };
            let ahead = |a: i16, b: i16| (if turned { a } else { b }) * rim.signum() > rim.abs();
            if self
                .buildings
                .iter()
                .any(|&(k, a, b)| k == 0 && ahead(a, b))
                || self.sites.iter().any(|s| s.kind == 0 && ahead(s.x, s.z))
            {
                return Err("Hãy chọn cạnh ngoài cùng của bè");
            }
        }
        for dx in 0..fw {
            for dz in 0..fd {
                let cell = (x + dx, z + dz);
                if self.sites.iter().any(|s| s.contains(cell)) {
                    return Err("Ô này đã có công trường");
                }
            }
        }
        if kind == 0 {
            if self.floor(x, z) || !NEIGHBORS.iter().any(|(dx, dz)| self.floor(x + dx, z + dz)) {
                return Err("Hãy chọn ô nước kề sàn bè");
            }
        } else {
            for dx in 0..fw {
                for dz in 0..fd {
                    let cell = (x + dx, z + dz);
                    if !self.floor(cell.0, cell.1)
                        || self.buildings.iter().any(|&t @ (k, a, b)| {
                            k != 0
                                && Some(t) != skip
                                && crate::refit::inside((a, b), self.area(k, (a, b)), cell)
                        })
                    {
                        return Err("Chọn khu vực sàn bè còn trống");
                    }
                }
            }
        }
        if crate::catalog::waterfront(kind) && !self.has_inlet(kind, (x, z), turned, None) {
            return Err("Đặt trạm sát mạn bè");
        }
        if kind == 0
            && self
                .buildings
                .iter()
                .copied()
                .chain(self.sites.iter().map(|s| (s.kind, s.x, s.z)))
                .any(|(k, a, b)| {
                    crate::catalog::waterfront(k)
                        && !self.has_inlet(
                            k,
                            (a, b),
                            self.turned.contains(&(a, b))
                                || self.sites.iter().any(|s| s.turned && (s.x, s.z) == (a, b)),
                            Some((x, z)),
                        )
                })
        {
            return Err("Cần chừa mặt nước bên trạm");
        }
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
        if site.kind == crate::catalog::TENT
            && let Some(change) = site.change
        {
            self.wake_household(change.from);
        }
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
            let count = self.room_for(k).min(v);
            self.change(k, count as i16);
            if count < v {
                let mut overflow = [0; crate::ITEMS];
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
            let area = self.sites[index].area();
            let path = self
                .route_area(self.people[id].pos, (x, z), area)
                .ok_or("Không có lối đến")?;
            self.release(id);
            self.unpin_production(id);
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
    pub(crate) fn floor_cells(&self) -> impl Iterator<Item = Cell> + '_ {
        (-2..=2).flat_map(|x| (-2..=2).map(move |z| (x, z))).chain(
            self.buildings
                .iter()
                .filter(|b| b.0 == 0)
                .map(|&(_, x, z)| (x, z)),
        )
    }
    // Stand on an existing tile adjacent to any cell of the target footprint.
    pub(crate) fn route_area(
        &self,
        start: Cell,
        goal: Cell,
        area: (i16, i16),
    ) -> Option<Vec<Cell>> {
        let in_goal = |(cx, cz): Cell| {
            cx >= goal.0 && cx < goal.0 + area.0 && cz >= goal.1 && cz < goal.1 + area.1
        };
        self.route_to(start, |_, next| in_goal(next), false)
    }
    pub(crate) fn route_to(
        &self,
        start: Cell,
        arrived: impl Fn(Cell, Cell) -> bool,
        clear_only: bool,
    ) -> Option<Vec<Cell>> {
        // Only index built cells. One 16x16 block per occupied region, no
        // persisted cache to invalidate after refit, cancellation or reload.
        let mut deck = DeckIndex::default();
        for tile in self.floor_cells() {
            deck.mark(tile, 1);
        }
        for &(k, x, z) in &self.buildings {
            if k != 0 {
                deck.block((x, z), self.area(k, (x, z)));
            }
        }
        for s in &self.sites {
            deck.block((s.x, s.z), s.area());
        }
        let mut queue = BinaryHeap::from([Reverse((0u32, start))]);
        let mut dist = HashMap::from([(start, 0u32)]);
        let mut parent = HashMap::from([(start, start)]);
        let mut best: Option<(u32, Cell)> = None;
        while let Some(Reverse((cost, cell @ (x, z)))) = queue.pop() {
            if best.is_some_and(|(limit, _)| cost >= limit) {
                break;
            }
            if cost > dist[&cell] {
                continue;
            }
            for (dx, dz) in NEIGHBORS {
                let next = (x + dx, z + dz);
                if arrived(cell, next) {
                    let total = cost + 1;
                    if best.is_none_or(|(limit, _)| total < limit) {
                        best = Some((total, cell));
                    }
                    continue;
                }
                let step = deck.get(next);
                if step == 0 || clear_only && step != 1 {
                    continue;
                }
                let next_cost = cost + u32::from(step);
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
        if self.sites[n]
            .change
            .is_some_and(|c| c.mode != crate::Alter::Upgrade)
        {
            self.perform_refit(n, i);
            return;
        }
        let dest = key(x, z);
        let order = &self.sites[n].order;
        let need = order.remaining();
        let deliver = self.people[i].haul == Some(dest);
        if !deliver
            && need
                .iter()
                .enumerate()
                .any(|(k, &v)| v > 0 && self.qty(k) > 0)
            && (order.supplied.iter().all(|&v| v == 0)
                || order.missing(&[0; crate::ITEMS]).is_some())
        {
            let (store, area) = self.nearest_store(i);
            if !self.walk_area(i, store, area, "Đến kho lấy vật tư") {
                return;
            }
            for (k, &v) in need.iter().enumerate() {
                let free = self.qty(k);
                let p = &mut self.people[i];
                let unit_weight = crate::crew::unit_weight(k);
                let amount = v
                    .min(free)
                    .min(p.stack(k))
                    .min((p.capacity().saturating_sub(p.weight())) / unit_weight);
                if amount == 0 || p.load() >= p.slots() {
                    continue;
                }
                p.cargo[k] = amount;
                p.haul = Some(dest);
                self.change(k, -(amount as i16));
            }
            self.sites[n].arrival = self.ticks + 1;
            return;
        }
        let area = self.sites[n].area();
        if !self.walk_area(
            i,
            (x, z),
            area,
            if deliver {
                "Giao vật tư"
            } else {
                "Đến công trường"
            },
        ) {
            return;
        }
        // Leave room for anyone climbing the float at this edge. Keep supplied
        // cargo assigned so the job resumes without another stock withdrawal.
        if self.sites[n].kind == 0
            && self.people.iter().any(|p| {
                p.health > 0
                    && p.swimming
                    && (p.water.0 - x * 100).abs() < 96
                    && (p.water.1 - z * 100).abs() < 96
            })
        {
            self.people[i].reason = "Chờ người bơi qua".into();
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
        if site.order.missing(&[0; crate::ITEMS]).is_some() {
            site.release();
            p.reason = "Chờ vật tư".into();
            return;
        }
        p.reason = "Đang xây".into();
        p.working = true;
        site.order.advance(p.rate(crate::catalog::CONSTRUCTION), i);
        if site.order.complete() {
            let finished = self.sites.remove(n);
            if finished.change.is_some() {
                self.racks.push((x, z));
            } else {
                self.buildings.push((finished.kind, x, z));
                if finished.turned {
                    self.turned.push((x, z));
                }
            }
            if finished.kind == crate::catalog::SCOOP {
                self.scoops.push(crate::Scoop::new(x, z));
            }
            for (j, v) in finished.order.credit.iter().enumerate() {
                if *v > 0 {
                    self.credit(j, crate::catalog::CONSTRUCTION, u32::from(*v))
                }
            }
            self.record(if finished.change.is_some() {
                "Kho đã có thêm 25 ô."
            } else if finished.kind == 0 {
                "Đã ghép sàn bè."
            } else if finished.kind == crate::catalog::TENT {
                "Đã dựng lều đôi, thêm hai chỗ ở."
            } else if finished.kind == STORAGE {
                "Đã dựng thêm kho đồ."
            } else {
                "Đã hoàn thiện công trình."
            });
        }
    }
}

// Zero = water, one = deck, fifty = last-resort passage at the edge of a station.
#[derive(Default)]
struct DeckIndex(HashMap<Cell, Box<[u8; 256]>>);
impl DeckIndex {
    fn address((x, z): Cell) -> (Cell, usize) {
        (
            (x.div_euclid(16), z.div_euclid(16)),
            (x.rem_euclid(16) * 16 + z.rem_euclid(16)) as usize,
        )
    }
    fn get(&self, c: Cell) -> u8 {
        let (k, i) = Self::address(c);
        self.0.get(&k).map_or(0, |chunk| chunk[i])
    }
    fn mark(&mut self, c: Cell, v: u8) {
        let (k, i) = Self::address(c);
        self.0.entry(k).or_insert_with(|| Box::new([0; 256]))[i] = v;
    }
    fn block(&mut self, (x, z): Cell, (w, d): Cell) {
        for a in x..x + w {
            for b in z..z + d {
                if self.get((a, b)) != 0 {
                    self.mark((a, b), 50);
                }
            }
        }
    }
}
