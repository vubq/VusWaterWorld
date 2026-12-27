//! A station owns one finite order. A worker picks up each batch with inputs at a depot.
//! Goods live in exactly one place: depot, carrier, station (incl. tray) or overflow.
use crate::{
    Game, Goods, ITEMS,
    catalog::{BENCH, CRAFT, ROD, SALVAGE, SPLIT, STILL, STOVE, WATER, key},
    crew::Cell,
};
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Serialize, Deserialize, Debug, PartialEq)]
pub struct Recipe {
    pub station: usize,
    pub item: usize,
    pub skill: usize,
    /// Consumed once per batch, once per finished item, and co-product per item.
    pub input: Option<usize>,
    pub unit: Option<usize>,
    pub byproduct: Option<usize>,
    pub batch: u16,
    pub work: u16,
}
impl Recipe {
    fn outputs(self, goods: &mut Goods, n: u16) {
        goods[self.item] += n;
        if let Some(k) = self.byproduct {
            goods[k] += n;
        }
    }
}
pub const RECIPES: &[Recipe] = &[
    Recipe {
        station: BENCH,
        item: 12,
        skill: CRAFT,
        input: Some(2),
        unit: None,
        byproduct: None,
        batch: 1,
        work: 6,
    },
    Recipe {
        station: BENCH,
        item: 13,
        skill: CRAFT,
        input: Some(12),
        unit: None,
        byproduct: None,
        batch: 1,
        work: 10,
    },
    Recipe {
        station: BENCH,
        item: 14,
        skill: CRAFT,
        input: Some(0),
        unit: None,
        byproduct: None,
        batch: 1,
        work: 6,
    },
    Recipe {
        station: STILL,
        item: 4,
        skill: WATER,
        input: Some(14),
        unit: Some(7),
        byproduct: None,
        batch: 3,
        work: 8,
    },
    Recipe {
        station: ROD,
        item: 15,
        skill: SALVAGE,
        input: None,
        unit: None,
        byproduct: None,
        batch: 1,
        work: 26,
    },
    Recipe {
        station: STOVE,
        item: 3,
        skill: WATER,
        input: Some(14),
        unit: Some(15),
        byproduct: None,
        batch: 2,
        work: 9,
    },
    Recipe {
        station: SPLIT,
        item: 0,
        skill: CRAFT,
        input: Some(16),
        unit: None,
        byproduct: Some(1),
        batch: 1,
        work: 8,
    },
    Recipe {
        station: SPLIT,
        item: 1,
        skill: CRAFT,
        input: Some(10),
        unit: None,
        byproduct: None,
        batch: 1,
        work: 12,
    },
    Recipe {
        station: SPLIT,
        item: 14,
        skill: CRAFT,
        input: Some(17),
        unit: None,
        byproduct: None,
        batch: 1,
        work: 5,
    },
    Recipe {
        station: SPLIT,
        item: 18,
        skill: CRAFT,
        input: Some(19),
        unit: None,
        byproduct: Some(8),
        batch: 1,
        work: 8,
    },
    Recipe {
        station: SPLIT,
        item: 6,
        skill: CRAFT,
        input: Some(20),
        unit: None,
        byproduct: Some(1),
        batch: 1,
        work: 6,
    },
];

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Production {
    pub x: i16,
    pub z: i16,
    pub recipe: Recipe,
    pub quantity: u16,
    pub completed: u16,
    pub assigned: Option<usize>,
    pub worker: Option<usize>,
    pub paused: bool,
    pub work: u16,
    pub fraction: u16,
    pub credit: Vec<u16>,
    pub loaded: bool,
    pub supplied: Goods,
    pub tray: u16,
    pub delivery: Option<usize>,
}
impl Production {
    pub(crate) fn pos(&self) -> Cell {
        (self.x, self.z)
    }
    fn batch(&self) -> u16 {
        self.recipe.batch.min(self.quantity - self.completed)
    }
    fn inputs(&self) -> Goods {
        let mut bill = [0; ITEMS];
        if let Some(k) = self.recipe.input {
            bill[k] = 1;
        }
        if let Some(k) = self.recipe.unit {
            bill[k] = self.batch();
        }
        bill
    }
    fn work_tick(&mut self, i: usize, rate: u16) {
        let r = self.recipe;
        let total = r.work * self.batch();
        self.fraction += rate;
        while self.fraction >= 100 && self.work < total {
            self.work += 1;
            self.fraction -= 100;
            self.credit[i] += 1;
            if self.work == r.work / 2
                && let Some(k) = r.input
            {
                self.supplied[k] -= 1;
            }
            if self.work.is_multiple_of(r.work) {
                if let Some(k) = r.unit {
                    self.supplied[k] -= 1;
                }
                self.tray += 1;
            }
        }
    }
}

impl Game {
    pub(crate) fn validate_production(&self) -> Result<(), &'static str> {
        for (n, o) in self.production.iter().enumerate() {
            let r = o.recipe;
            if !RECIPES.contains(&r)
                || o.quantity > 99
                || o.completed >= o.quantity
                || !o.completed.is_multiple_of(r.batch)
                || !self.buildings.contains(&(r.station, o.x, o.z))
                || self.production[..n]
                    .iter()
                    .any(|other| other.pos() == o.pos())
                || [o.worker, o.assigned, o.delivery]
                    .into_iter()
                    .flatten()
                    .any(|i| i >= self.people.len())
            {
                return Err("Invalid production order");
            }
            let total = r.work * o.batch();
            let mut expected = [0; ITEMS];
            if o.loaded {
                if o.work > total || o.tray != o.work / r.work || o.delivery.is_some() {
                    return Err("Invalid station progress");
                }
                expected = o.inputs();
                if o.work >= r.work / 2
                    && let Some(k) = r.input
                {
                    expected[k] -= 1;
                }
                if let Some(k) = r.unit {
                    expected[k] -= o.tray;
                }
            } else if o.tray != 0 || o.work != if o.delivery.is_some() { total } else { 0 } {
                return Err("Invalid delivery");
            }
            if o.supplied != expected {
                return Err("Invalid station supplies");
            }
        }
        Ok(())
    }
    // An empty flask can otherwise stay in an idle survivor's pocket indefinitely.
    pub(crate) fn needs_flasks(&self) -> bool {
        self.production.iter().any(|o| {
            o.recipe.station == STILL
                && !o.paused
                && !o.loaded
                && o.delivery.is_none()
                && o.worker.is_none()
                && self.qty(7) < o.batch()
        })
    }
    fn production_index(&self, cell: Cell) -> Result<usize, &'static str> {
        self.production
            .iter()
            .position(|o| o.pos() == cell)
            .ok_or("Lệnh đã kết thúc")
    }
    pub(crate) fn produce(
        &mut self,
        cell: Cell,
        item: usize,
        quantity: u16,
        person: Option<usize>,
    ) -> Result<(), &'static str> {
        let recipe = *RECIPES
            .iter()
            .find(|r| {
                !self.locked(cell)
                    && r.item == item
                    && self.buildings.contains(&(r.station, cell.0, cell.1))
            })
            .ok_or("Trạm không làm được món này")?;
        if !(1..=99).contains(&quantity) {
            return Err("Chọn từ 1 đến 99 món");
        }
        if self.production_index(cell).is_ok() {
            return Err("Trạm đang có lệnh");
        }
        if let Some(i) = person {
            self.living(i)?;
        }
        self.production.push(Production {
            x: cell.0,
            z: cell.1,
            recipe,
            quantity,
            completed: 0,
            assigned: None,
            worker: None,
            paused: false,
            work: 0,
            fraction: 0,
            credit: vec![0; self.people.len()],
            loaded: false,
            supplied: [0; ITEMS],
            tray: 0,
            delivery: None,
        });
        self.assign_production(cell, person)
    }
    pub(crate) fn unpin_production(&mut self, i: usize) {
        for o in &mut self.production {
            if o.assigned == Some(i) {
                o.assigned = None;
            }
        }
    }
    pub(crate) fn assign_production(
        &mut self,
        cell: Cell,
        person: Option<usize>,
    ) -> Result<(), &'static str> {
        let n = self.production_index(cell)?;
        if let Some(i) = person {
            self.living(i)?;
        }
        if let Some(old) = self.production[n].worker
            && person != Some(old)
        {
            self.release(old);
        }
        if let Some(i) = person {
            self.unpin_production(i);
            for s in &mut self.sites {
                if s.assigned == Some(i) {
                    s.assigned = None;
                }
            }
            if self.production[n].worker != Some(i) && !self.people[i].swimming {
                self.release(i);
            }
            self.people[i].recall_until = 0;
        }
        self.production[n].assigned = person;
        Ok(())
    }
    pub(crate) fn pause_production(
        &mut self,
        cell: Cell,
        paused: bool,
    ) -> Result<(), &'static str> {
        let n = self.production_index(cell)?;
        if paused && let Some(i) = self.production[n].worker {
            self.release(i);
        }
        self.production[n].paused = paused;
        Ok(())
    }
    pub(crate) fn cancel_production(&mut self, cell: Cell) -> Result<(), &'static str> {
        let n = self.production_index(cell)?;
        if let Some(i) = self.production[n].worker {
            self.release(i);
        }
        let o = self.production.remove(n);
        let mut goods = o.supplied;
        o.recipe.outputs(&mut goods, o.tray);
        if goods.iter().any(|&v| v > 0) {
            self.drops.push((cell.0, cell.1, goods));
            self.restock();
        }
        Ok(())
    }
    // The tray reserves capacity from pickup to delivery, including partial batches.
    pub(crate) fn reserved_outputs(&self) -> Goods {
        let mut held = self.refund_held();
        for o in &self.production {
            if o.loaded
                || o.delivery.is_some()
                || o.worker
                    .is_some_and(|i| self.people[i].haul == Some(key(o.x, o.z)))
            {
                o.recipe.outputs(&mut held, o.batch());
            }
        }
        held
    }
    pub(crate) fn batch_ready(&self, o: &Production) -> bool {
        if o.paused || o.delivery.is_some() {
            return false;
        }
        if o.loaded {
            return true;
        }
        let inputs = o.inputs();
        if inputs.iter().enumerate().any(|(k, &v)| self.qty(k) < v) {
            return false;
        }
        let mut held = self.reserved_outputs();
        o.recipe.outputs(&mut held, o.batch());
        let after = |k: usize| usize::from(self.qty(k) - inputs[k]) + usize::from(held[k]);
        // If a legacy depot has just one vacancy for two missing stacks,
        // the still gets the same first-water exception as a direct delivery.
        let first_water =
            o.recipe.item == 4 && self.qty(4) == 0 && held[4] == o.batch() && after(3) == 0;
        Self::protected_slots(after) <= self.available_storage() + usize::from(first_water)
    }
    pub(crate) fn finish_delivery(&mut self, i: usize) {
        let Some(n) = self.production.iter().position(|o| o.delivery == Some(i)) else {
            return;
        };
        let o = &mut self.production[n];
        o.completed += o.batch();
        o.delivery = None;
        o.work = 0;
        o.fraction = 0;
        if o.completed == o.quantity {
            self.production.remove(n);
        }
    }
    pub(crate) fn operate(&mut self, n: usize, i: usize) {
        let o = &self.production[n];
        let pos = o.pos();
        let r = o.recipe;
        let dest = key(o.x, o.z);
        if !o.loaded && self.people[i].haul != Some(dest) {
            if !self.batch_ready(o) {
                self.release(i);
                return;
            }
            let bill = o.inputs();
            if bill.iter().all(|&n| n == 0) {
                self.production[n].loaded = true;
            } else {
                let (store, area) = self.nearest_store(i);
                if !self.walk_area(i, store, area, "Lấy nguyên liệu") {
                    return;
                }
                // A personal empty bottle is a real item, return it before loading cargo.
                self.refill(i);
                if !self.batch_ready(&self.production[n]) {
                    self.release(i);
                    return;
                }
                let p = &mut self.people[i];
                let before = p.cargo;
                for (k, &qty) in bill.iter().enumerate() {
                    for _ in 0..qty {
                        if !p.can_add(k) {
                            p.cargo = before;
                            self.release(i);
                            return;
                        }
                        p.cargo[k] += 1;
                    }
                }
                p.haul = Some(dest);
                p.reason = "Chuyển nguyên liệu".into();
                for (k, &v) in bill.iter().enumerate() {
                    self.change(k, -(v as i16));
                }
                return;
            }
        }
        if !self.walk_area(i, pos, self.area(r.station, pos), "Đến trạm") {
            return;
        }
        let p = &mut self.people[i];
        let o = &mut self.production[n];
        if !o.loaded {
            o.supplied = std::mem::take(&mut p.cargo);
            o.loaded = true;
            p.haul = None;
        }
        let mut rate = p.rate(r.skill);
        let branch = p.branches[r.skill];
        if matches!(branch, 3 | 5) {
            let bonus = if branch == 5 { 2 } else { 1 };
            if r.skill == CRAFT {
                rate = (rate * r.work).div_ceil(r.work - bonus);
            } else if o.tray > 0 {
                rate = rate * (100 + 10 * bonus) / 100;
            }
        }
        p.reason = match r.station {
            STILL => "Ngưng tụ nước",
            ROD => "Câu cá",
            STOVE => "Nấu cá",
            SPLIT => "Tháo tách",
            _ => "Chế tác",
        }
        .into();
        p.working = true;
        o.work_tick(i, rate);
        if o.tray < o.batch() {
            return;
        }
        // Clear room for the output if the worker has picked up personal supplies.
        let before = p.cargo;
        let mut products = [0; ITEMS];
        r.outputs(&mut products, o.tray);
        for (k, &qty) in products.iter().enumerate() {
            for _ in 0..qty {
                if !p.can_add(k) {
                    p.cargo = before;
                    self.release(i);
                    self.people[i].returning = true;
                    return;
                }
                p.cargo[k] += 1;
            }
        }
        p.returning = true;
        p.working = false;
        p.reason = "Giao thành phẩm".into();
        o.tray = 0;
        o.loaded = false;
        o.worker = None;
        o.delivery = Some(i);
        for (j, amount) in std::mem::replace(&mut o.credit, vec![0; self.people.len()])
            .into_iter()
            .enumerate()
        {
            if amount > 0 {
                self.credit(j, r.skill, u32::from(amount));
            }
        }
    }
}
