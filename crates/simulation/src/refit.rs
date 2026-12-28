//! One layout edit at a time. Keep ownership at the source until the final
//! hand-off. A paused, cancelled or reloaded job cannot duplicate its payload.
use crate::{Balance, Game, Goods, ITEMS, Site, WorkOrder, catalog::*, crew::Cell};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;

#[derive(Serialize, Deserialize, Debug, PartialEq, Clone, Copy)]
#[serde(rename_all = "snake_case")]
pub enum Alter {
    Move,
    Dismantle,
    Upgrade,
}
#[derive(Serialize, Deserialize, Debug, PartialEq, Clone, Copy)]
pub struct Change {
    pub mode: Alter,
    pub from: Cell,
    pub carrying: bool,
    pub delivered: bool,
    pub refund: Goods,
}
pub fn rotatable(k: usize) -> bool {
    matches!(k, BENCH | STILL | SPLIT | SCOOP | TENT)
}
pub fn size(k: usize, turned: bool) -> Cell {
    let (w, d) = footprint(k);
    if turned { (d, w) } else { (w, d) }
}
pub fn inside((x, z): Cell, (w, d): Cell, (a, b): Cell) -> bool {
    (x..x + w).contains(&a) && (z..z + d).contains(&b)
}
fn neighbors((x, z): Cell) -> [Cell; 4] {
    [(x - 1, z), (x + 1, z), (x, z - 1), (x, z + 1)]
}
pub const fn rack_cost() -> Goods {
    let mut cost = [0; ITEMS];
    cost[0] = 6;
    cost[1] = 3;
    cost
}
impl Site {
    pub(crate) fn new(kind: usize, (x, z): Cell, turned: bool, order: WorkOrder) -> Self {
        Self {
            kind,
            x,
            z,
            turned,
            order,
            worker: None,
            assigned: None,
            priority: 1,
            route: vec![],
            arrival: 0,
            change: None,
        }
    }
    pub fn area(&self) -> Cell {
        size(self.kind, self.turned)
    }
    pub fn contains(&self, c: Cell) -> bool {
        inside((self.x, self.z), self.area(), c)
    }
}
impl Game {
    pub(crate) fn area(&self, k: usize, c: Cell) -> Cell {
        size(k, rotatable(k) && self.turned.contains(&c))
    }
    pub(crate) fn locked(&self, c: Cell) -> bool {
        self.sites
            .iter()
            .any(|s| s.change.is_some_and(|r| r.from == c))
    }
    pub(crate) fn validate_refits(&self) -> Result<(), &'static str> {
        if self.sites.iter().filter(|s| s.change.is_some()).count() > 1
            || self.turned.iter().enumerate().any(|(i, &c)| {
                self.turned[..i].contains(&c)
                    || !self
                        .buildings
                        .iter()
                        .any(|&(k, x, z)| rotatable(k) && (x, z) == c)
            })
            || self.racks.iter().enumerate().any(|(i, &(x, z))| {
                self.racks[..i].contains(&(x, z)) || !self.buildings.contains(&(STORAGE, x, z))
            })
            || self.sites.iter().any(|s| {
                s.turned && !rotatable(s.kind)
                    || s.change.is_some_and(|c| {
                        !self.buildings.contains(&(s.kind, c.from.0, c.from.1))
                            || c.carrying && s.worker.is_none()
                            || c.mode == Alter::Upgrade
                                && (s.kind != STORAGE || self.racks.contains(&c.from))
                            || c.mode != Alter::Move && c.from != (s.x, s.z)
                    })
            })
        {
            return Err("Invalid refit");
        }
        Ok(())
    }
    pub(crate) fn refund_held(&self) -> Goods {
        self.sites
            .iter()
            .find_map(|s| s.change.map(|c| c.refund))
            .unwrap_or([0; ITEMS])
    }
    pub(crate) fn available_storage(&self) -> usize {
        let loss = self
            .sites
            .iter()
            .find_map(|s| {
                s.change
                    .filter(|c| c.mode == Alter::Dismantle && s.kind == STORAGE)
            })
            .map_or(0, |c| {
                STORAGE_SLOTS + if self.racks.contains(&c.from) { 25 } else { 0 }
            });
        self.storage_slots().saturating_sub(loss)
    }
    fn enough_storage(&self) -> bool {
        let held = self.reserved_outputs();
        Self::protected_slots(|k| usize::from(self.qty(k)) + usize::from(held[k]))
            <= self.available_storage()
    }

    // A removed bridge must not strand a floor, including a planned extension.
    fn removable_floor(&self, from: Cell) -> bool {
        let mut queue = vec![(0, 0)];
        let mut visited = HashSet::from([(0, 0)]);
        while let Some(p) = queue.pop() {
            for c in neighbors(p) {
                if c != from && self.floor(c.0, c.1) && visited.insert(c) {
                    queue.push(c)
                }
            }
        }
        self.buildings
            .iter()
            .all(|&(k, x, z)| k != 0 || (x, z) == from || visited.contains(&(x, z)))
            && self
                .sites
                .iter()
                .all(|s| s.kind != 0 || neighbors((s.x, s.z)).iter().any(|c| visited.contains(c)))
    }

    pub(crate) fn refit(
        &mut self,
        tile: (usize, i16, i16),
        mode: Alter,
        to: Option<Cell>,
        turned: bool,
        rules: &Balance,
    ) -> Result<(), &'static str> {
        let (kind, x, z) = tile;
        let from = (x, z);
        if !BUILDABLE.contains(&kind) || !self.buildings.contains(&tile) {
            return Err("Không thấy công trình");
        }
        if self.sites.iter().any(|s| s.change.is_some()) {
            return Err("Chờ cải tạo xong");
        }
        if self.production.iter().any(|o| (o.x, o.z) == from) {
            return Err("Hoàn tất hoặc hủy mẻ trước");
        }
        if self
            .scoops
            .iter()
            .any(|s| (s.x, s.z) == from && (!s.items.is_empty() || s.worker.is_some()))
        {
            return Err("Chờ dỡ hết lưới");
        }
        if kind == FLOOR
            && (mode != Alter::Dismantle
                || self.occupied(from)
                || !self.removable_floor(from)
                || self.people.iter().any(|p| p.pos == from && p.health > 0))
        {
            return Err("Cần sàn trống và liền bè");
        }
        let mut cost = [0; ITEMS];
        let mut refund = [0; ITEMS];
        let mut dest = from;
        let mut direction = self.turned.contains(&from);
        let mut work = rules.build_ticks[kind];
        match mode {
            Alter::Move => {
                dest = to.ok_or("Chọn vị trí mới")?;
                if dest == from && direction == turned {
                    return Err("Vị trí chưa đổi");
                }
                direction = turned;
                self.check_space(kind, dest, turned, Some(tile))?;
            }
            Alter::Upgrade => {
                if kind != STORAGE || self.racks.contains(&from) {
                    return Err("Không thể lắp thêm kệ");
                }
                cost = rack_cost();
                work = 36;
            }
            Alter::Dismantle => {
                if kind == STORAGE && self.storage_count() == 1 {
                    return Err("Phải giữ lại một kho");
                }
                let extra = if self.racks.contains(&from) {
                    rack_cost()
                } else {
                    [0; ITEMS]
                };
                refund = std::array::from_fn(|i| (rules.build[kind][i] + extra[i]) / 2);
                work = work.div_ceil(2);
            }
        }
        let mut s = Site::new(
            kind,
            dest,
            direction,
            WorkOrder::new(work.max(4), cost, self.people.len()),
        );
        if (mode == Alter::Move || kind == FLOOR) && !self.reachable_after(Some(tile), &s) {
            return Err("Cần chừa lối đi đến kho và các trạm");
        }
        s.change = Some(Change {
            mode,
            from,
            refund,
            carrying: false,
            delivered: false,
        });
        self.sites.push(s);
        if mode == Alter::Dismantle && !self.enough_storage() {
            self.sites.pop();
            return Err("Kho còn lại thiếu chỗ");
        }
        if kind == TENT {
            self.wake_household(from);
        }
        Ok(())
    }

    pub(crate) fn reachable_after(&self, skip: Option<(usize, i16, i16)>, site: &Site) -> bool {
        let mut stations: Vec<_> = self
            .buildings
            .iter()
            .filter(|&&t| Some(t) != skip && t.0 != FLOOR)
            .map(|&(k, x, z)| ((x, z), self.area(k, (x, z))))
            .collect();
        stations.extend(
            self.sites
                .iter()
                .chain([site])
                .filter(|s| s.kind != FLOOR)
                .map(|s| ((s.x, s.z), s.area())),
        );
        let mut open = HashSet::new();
        for (x, z) in self.floor_cells() {
            if skip != Some((FLOOR, x, z)) && !stations.iter().any(|&(a, b)| inside(a, b, (x, z))) {
                open.insert((x, z));
            }
        }
        let Some(&start) = open.iter().next() else {
            return false;
        };
        let mut queue = vec![start];
        let mut seen = HashSet::from([start]);
        while let Some(c) = queue.pop() {
            for p in neighbors(c) {
                if open.contains(&p) && seen.insert(p) {
                    queue.push(p)
                }
            }
        }
        let door_clear = |pos, turned| {
            crate::housing::doors(pos, turned)
                .iter()
                .any(|c| open.contains(c))
        };
        self.buildings.iter().all(|&tile @ (kind, x, z)| {
            kind != TENT || Some(tile) == skip || door_clear((x, z), self.turned.contains(&(x, z)))
        }) && self
            .sites
            .iter()
            .chain([site])
            .all(|s| s.kind != TENT || door_clear((s.x, s.z), s.turned))
            && seen.len() == open.len()
            && stations.iter().all(|&(a, b)| {
                open.iter()
                    .any(|&c| neighbors(c).iter().any(|&n| inside(a, b, n)))
            })
    }

    pub(crate) fn perform_refit(&mut self, n: usize, i: usize) {
        let s = &self.sites[n];
        let c = s.change.unwrap();
        let kind = s.kind;
        let dest = (s.x, s.z);
        let remove = c.mode == Alter::Dismantle;
        let from = c.from;
        let packed = if remove {
            s.order.complete()
        } else {
            s.order.work >= s.order.total.div_ceil(2)
        };
        if !c.delivered && !c.carrying {
            if !self.walk_area(i, from, self.area(kind, from), "Đến tháo dỡ") {
                return;
            }
            if packed {
                self.sites[n].change.as_mut().unwrap().carrying = true;
                self.people[i].reason = "Buộc kiện".into();
                return;
            }
        }
        if packed && !c.delivered {
            let (target, area) = if remove {
                let pos = self.people[i].pos;
                let Some(&(_, x, z)) = self
                    .buildings
                    .iter()
                    .filter(|&&(k, x, z)| k == STORAGE && (x, z) != from)
                    .min_by_key(|&&(_, x, z)| (x - pos.0).abs() + (z - pos.1).abs())
                else {
                    return;
                };
                ((x, z), footprint(STORAGE))
            } else {
                (dest, self.sites[n].area())
            };
            if !self.walk_area(i, target, area, "Chuyển kiện") {
                return;
            }
            if remove
                && (!self.enough_storage()
                    || kind == FLOOR && self.people.iter().any(|p| p.pos == from && p.health > 0))
            {
                self.people[i].reason = "Chờ lối trống".into();
                return;
            }
            let change = self.sites[n].change.as_mut().unwrap();
            change.delivered = true;
            change.carrying = false;
        } else if c.delivered && !self.walk_area(i, dest, self.sites[n].area(), "Đến lắp lại")
        {
            return;
        }
        if !self.sites[n].order.complete() {
            let p = &mut self.people[i];
            p.working = true;
            p.reason = if packed { "Lắp lại" } else { "Tháo dỡ" }.into();
            let order = &mut self.sites[n].order;
            // Stop exactly at the transport boundary even for a skilled builder.
            let rate = if !remove && !packed {
                p.rate(CONSTRUCTION).min(
                    ((order.total.div_ceil(2) - order.work).saturating_mul(100))
                        .saturating_sub(order.fraction),
                )
            } else {
                p.rate(CONSTRUCTION)
            };
            order.advance(rate, i);
            if !order.complete() || remove {
                return;
            }
        }
        let done = self.sites.remove(n);
        self.buildings.retain(|&t| t != (kind, from.0, from.1));
        self.turned.retain(|&c| c != from);
        let rack = self.racks.contains(&from);
        self.racks.retain(|&c| c != from);
        if kind == SCOOP {
            self.scoops.retain(|s| (s.x, s.z) != from);
        }
        if remove {
            for (k, v) in c.refund.into_iter().enumerate() {
                self.change(k, v as i16);
            }
            self.record("Đã chuyển vật tư thu hồi vào kho.");
        } else {
            self.buildings.push((kind, dest.0, dest.1));
            if kind == TENT {
                for p in &mut self.people {
                    if p.home == Some(from) {
                        p.home = Some(dest);
                        p.resting = false;
                    }
                }
            }
            if done.turned {
                self.turned.push(dest)
            }
            if rack {
                self.racks.push(dest)
            }
            if kind == SCOOP {
                self.scoops.push(crate::Scoop::new(dest.0, dest.1));
            }
            self.record("Đã lắp lại công trình.");
        }
        for (j, v) in done.order.credit.into_iter().enumerate() {
            if v > 0 {
                self.credit(j, CONSTRUCTION, v.into())
            }
        }
    }
}
