use crate::{Balance, Game, economy::pay};
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, VecDeque};

type Cell = (i16, i16);
const NEIGHBORS: [Cell; 4] = [(1, 0), (-1, 0), (0, 1), (0, -1)];
const STATIONS: [Cell; 3] = [(-1, 1), (1, 2), (1, 0)];

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Site {
    pub kind: usize,
    pub x: i16,
    pub z: i16,
    pub worker: Option<usize>,
    pub work: u16,
    pub total: u16,
    pub cost: crate::Stock,
    pub spent: crate::Stock,
    pub route: Vec<Cell>,
    pub arrival: u32,
}

impl Site {
    pub(crate) fn release(&mut self) {
        self.worker = None;
        self.route.clear();
        self.arrival = 0;
    }

    // Spread whole units across the work interval. Timber goes first, then
    // lashings and fittings. Use cumulative targets so rounding cannot drift.
    fn advance(&mut self, stock: &mut crate::Stock) -> bool {
        let units = self.cost.iter().map(|&v| u32::from(v)).sum::<u32>();
        let total = u32::from(self.total);
        let mut due = ((units * u32::from(self.work + 1) + total / 2) / total) as u16;
        let mut target = self.cost;
        for amount in &mut target {
            *amount = (*amount).min(due);
            due -= *amount;
        }
        let payment = std::array::from_fn(|i| target[i] - self.spent[i]);
        if pay(stock, &payment).is_err() {
            return false;
        }
        self.spent = target;
        self.work += 1;
        self.work == self.total
    }
}

impl Game {
    fn floor(&self, x: i16, z: i16) -> bool {
        (x.abs() <= 2 && z.abs() <= 2) || self.buildings.contains(&(0, x, z))
    }
    pub(crate) fn build(
        &mut self,
        kind: usize,
        x: i16,
        z: i16,
        rules: &Balance,
    ) -> Result<(), &'static str> {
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
            cost: *cost,
            total: rules.build_ticks[kind],
            work: 0,
            spent: [0; 6],
            worker: None,
            route: vec![],
            arrival: 0,
        });
        Ok(())
    }

    fn site_index(&self, x: i16, z: i16) -> Result<usize, &'static str> {
        self.sites
            .iter()
            .position(|s| (s.x, s.z) == (x, z))
            .ok_or("Công trường không còn tồn tại")
    }

    pub(crate) fn cancel_build(&mut self, x: i16, z: i16) -> Result<(), &'static str> {
        let index = self.site_index(x, z)?;
        self.sites.remove(index);
        Ok(())
    }

    pub(crate) fn staff(
        &mut self,
        x: i16,
        z: i16,
        person: Option<usize>,
    ) -> Result<(), &'static str> {
        let index = self.site_index(x, z)?;
        let Some(id) = person else {
            self.sites[index].release();
            return Ok(());
        };
        if !self.people.get(id).is_some_and(|p| p.health > 0) {
            return Err("Không thể phân công");
        }
        if self.sites.iter().any(|s| s.worker == Some(id)) {
            return Err("Thành viên đang thi công");
        }
        let route = self
            .route(STATIONS[id], (x, z))
            .ok_or("Không có lối đến công trường")?;
        let site = &mut self.sites[index];
        site.worker = Some(id);
        site.arrival = self.ticks + (route.len() as u32).div_ceil(2);
        site.route = route;
        Ok(())
    }

    // Stand on an existing adjacent tile. Prefer clear deck over crossing
    // equipment, but keep every connected extension serviceable.
    fn route(&self, start: Cell, goal: Cell) -> Option<Vec<Cell>> {
        for avoid_props in [true, false] {
            let mut queue = VecDeque::from([start]);
            let mut parent = HashMap::from([(start, start)]);
            while let Some((x, z)) = queue.pop_front() {
                for (dx, dz) in NEIGHBORS {
                    let next = (x + dx, z + dz);
                    if next == goal {
                        let mut path = vec![(x, z)];
                        let mut at = (x, z);
                        while at != start {
                            at = parent[&at];
                            path.push(at);
                        }
                        path.reverse();
                        return Some(path);
                    }
                    if parent.contains_key(&next) || !self.floor(next.0, next.1) {
                        continue;
                    }
                    if avoid_props
                        && (matches!(
                            next,
                            (0, 0) | (-2..=-1, -2..=-1) | (1..=2, -2) | (-2, 1..=2) | (2, 2)
                        ) || self
                            .buildings
                            .iter()
                            .any(|&(k, a, b)| k != 0 && next == (a, b)))
                    {
                        continue;
                    }
                    parent.insert(next, (x, z));
                    queue.push_back(next);
                }
            }
        }
        None
    }

    pub(crate) fn advance_sites(&mut self) {
        // Stable placement order resolves contention for the last stock item.
        let mut i = 0;
        while i < self.sites.len() {
            let site = &mut self.sites[i];
            if let Some(worker) = site.worker {
                if self.people[worker].health == 0 {
                    site.release();
                } else if self.ticks > site.arrival && site.advance(&mut self.stock) {
                    let finished = self.sites.remove(i);
                    self.buildings.push((finished.kind, finished.x, finished.z));
                    self.record(
                        [
                            "Đã mở rộng sàn bè.",
                            "Máy lọc nước bắt đầu hoạt động.",
                            "Đã thả lưới cá.",
                            "Đã dựng bàn nghiên cứu.",
                        ][finished.kind],
                    );
                    continue;
                }
            }
            i += 1;
        }
    }
}
