use crate::{
    Balance, Game,
    catalog::{CONSTRUCTION, SALVAGE, STARTER_STORAGE, STORAGE, footprint, key},
    crew::Cell,
};

enum Task {
    Site(usize),
    Produce(usize),
    Unload(usize),
    Salvage(usize),
    Return,
    Idle,
}
impl Game {
    pub(crate) fn nearest_store(&self, i: usize) -> (Cell, (i16, i16)) {
        let pos = self.people[i].pos;
        let origin = self
            .buildings
            .iter()
            .filter(|&&(k, _, _)| k == STORAGE)
            .min_by_key(|&&(_, x, z)| (x - pos.0).abs() + (z - pos.1).abs())
            .map(|&(_, x, z)| (x, z))
            .unwrap_or(STARTER_STORAGE);
        (origin, footprint(STORAGE))
    }
    pub(crate) fn walk(&mut self, i: usize, to: Cell, reason: &str) -> bool {
        self.walk_area(i, to, (1, 1), reason)
    }
    pub(crate) fn walk_area(&mut self, i: usize, to: Cell, area: (i16, i16), reason: &str) -> bool {
        let start = self.people[i].pos;
        let Some(route) = self.route_area(start, to, area) else {
            self.people[i].reason = "Bị chặn đường".into();
            return false;
        };
        if let Some(&next) = route.get(1) {
            let p = &mut self.people[i];
            p.pos = next;
            p.reason = reason.into();
            if let Some(s) = self.sites.iter_mut().find(|s| s.worker == Some(i)) {
                s.arrival = self.ticks + route.len() as u32 - 1;
                s.route = route;
            }
            return false;
        }
        true
    }
    pub(crate) fn release(&mut self, i: usize) {
        self.people[i].working = false;
        for net in &mut self.scoops {
            if net.worker == Some(i) {
                net.worker = None;
            }
        }
        for s in &mut self.sites {
            if s.worker == Some(i) {
                s.release()
            }
        }
        for o in &mut self.production {
            if o.worker == Some(i) {
                o.worker = None;
            }
        }
        let p = &mut self.people[i];
        p.target = None;
        p.haul = None;
        p.returning = p.swimming || p.has_cargo();
    }
    pub(crate) fn recall(&mut self, i: usize) -> Result<(), &'static str> {
        self.living(i)?;
        self.unpin_production(i);
        self.release(i);
        for s in &mut self.sites {
            if s.assigned == Some(i) {
                s.assigned = None;
            }
        }
        self.people[i].returning = true;
        self.people[i].recall_until = self.ticks + 30;
        Ok(())
    }
    fn task(&self, i: usize) -> Task {
        let p = &self.people[i];
        if let Some(n) = p.target {
            return Task::Salvage(n);
        }
        if let Some(n) = self.sites.iter().position(|s| s.worker == Some(i)) {
            return Task::Site(n);
        }
        if let Some(n) = self.production.iter().position(|o| o.worker == Some(i)) {
            return Task::Produce(n);
        }
        if let Some(n) = self.scoops.iter().position(|s| s.worker == Some(i)) {
            return Task::Unload(n);
        }
        if p.returning || p.swimming || p.haul.is_some() {
            return Task::Return;
        }
        if p.empty > 0 && self.needs_flasks() {
            return Task::Return;
        }
        if p.recall_until > self.ticks {
            return Task::Idle;
        }
        let mut best = Task::Idle;
        let mut top = i32::MIN;
        if let Some((slot, score)) = self.plan_salvage(i) {
            best = Task::Salvage(slot);
            top = score + p.job_score(SALVAGE);
        }
        if p.has_cargo() {
            return if matches!(best, Task::Idle) {
                Task::Return
            } else {
                best
            };
        }
        if p.priorities[SALVAGE] > 0 && !self.scoops.is_empty() {
            let pending = self.incoming(true);
            for (n, net) in self.scoops.iter().enumerate() {
                if net.worker.is_some() || !self.can_unload(n, i, &pending) {
                    continue;
                }
                let distance = (net.x - p.pos.0).abs() + (net.z - p.pos.1).abs();
                let score = 125 + 25 * net.items.len() as i32 + p.job_score(SALVAGE)
                    - 4 * i32::from(distance);
                if score > top {
                    top = score;
                    best = Task::Unload(n);
                }
            }
        }
        let estimate = |job: usize, (x, z): Cell, prio: u8, pinned: bool| {
            160 * i32::from(prio) + p.job_score(job)
                - 5 * i32::from((x - p.pos.0).abs() + (z - p.pos.1).abs())
                + if pinned { 1200 } else { 0 }
        };
        for (n, s) in self.sites.iter().enumerate() {
            if (p.priorities[CONSTRUCTION] == 0 && s.assigned.is_none())
                || s.priority == 0
                || s.worker.is_some()
                || s.assigned.is_some_and(|j| i != j)
            {
                continue;
            }
            if s.order.missing(&self.goods()).is_some() {
                continue;
            }
            let score = estimate(CONSTRUCTION, (s.x, s.z), s.priority, s.assigned.is_some());
            if score > top {
                best = Task::Site(n);
                top = score
            }
        }
        for (n, o) in self.production.iter().enumerate() {
            let skill = o.recipe.skill;
            if o.worker.is_some()
                || o.assigned.is_some_and(|j| j != i)
                || (o.assigned.is_none() && p.priorities[skill] == 0)
                || !self.batch_ready(o)
            {
                continue;
            }
            let score = estimate(skill, o.pos(), 2, o.assigned.is_some());
            if score > top {
                top = score;
                best = Task::Produce(n);
            }
        }
        best
    }
    pub(crate) fn act(&mut self, i: usize, rules: &Balance) {
        // A save made with a larger demo pack may be over capacity. Keep every unit.
        let p = &self.people[i];
        if !p.returning && p.has_cargo() && (p.load() > p.slots() || p.weight() > p.capacity()) {
            self.release(i);
        }
        if self.people[i].swimming
            && (self.people[i].unsafe_to_swim() || self.people[i].off_shift(self.ticks))
        {
            self.release(i);
        }
        if self.people[i].swimming && self.people[i].target.is_none() {
            // On the way home only scoop within net reach, never detour.
            let p = &self.people[i];
            if p.returning
                && p.packages > 0
                && !p.unsafe_to_swim()
                && let Some((slot, _)) = self.plan_salvage(i)
            {
                self.salvage(i, slot, rules);
            } else {
                self.beach(i);
            }
            return;
        }
        if self.people[i].returning {
            self.deliver(i);
            return;
        }
        if self.needs(i) {
            return;
        }
        match self.task(i) {
            Task::Return => {
                self.people[i].returning = true;
                self.deliver(i)
            }
            Task::Unload(n) => self.unload(n, i),
            Task::Produce(n) => {
                self.production[n].worker = Some(i);
                self.operate(n, i);
            }
            Task::Site(n) => {
                let site = &mut self.sites[n];
                site.worker = Some(i);
                self.construct(n, i);
            }
            Task::Salvage(slot) => {
                if self.people[i].target.is_none() {
                    self.people[i].target = Some(slot);
                    self.people[i].reason = "Đón vật tư".into();
                } else {
                    self.salvage(i, slot, rules)
                }
            }
            Task::Idle => {
                let p = &mut self.people[i];
                p.reason = if p.recall_until > self.ticks {
                    "Đã gọi về"
                } else if p.stamina < 40 {
                    "Hồi sức"
                } else {
                    "Sẵn sàng"
                }
                .into();
                p.idle = p.idle.saturating_add(1);
                if p.idle.is_multiple_of(20) {
                    p.mood = (p.mood + 3).min(100)
                }
            }
        }
    }
    fn deliver(&mut self, i: usize) {
        let (store, area) = self.nearest_store(i);
        if !self.walk_area(i, store, area, "Mang về kho") {
            return;
        }
        self.finish_delivery(i);
        let mut delivered = self.store_gear(i);
        for k in 0..crate::ITEMS {
            let n = self.people[i].cargo[k].min(self.room_for(k));
            if n > 0 {
                self.change(k, n as i16);
                self.people[i].cargo[k] -= n;
                delivered = true;
            }
        }
        if self.people[i].has_cargo() {
            let (x, z) = self.people[i].pos;
            self.drops
                .push((x, z, std::mem::take(&mut self.people[i].cargo)));
            self.people[i].reason = "Hạ hàng ở bãi tạm".into()
        } else {
            self.people[i].reason = "Về kho".into()
        }
        let count = std::mem::take(&mut self.people[i].packages);
        self.people[i].net_haul = false;
        if delivered && count > 0 {
            if self.collected < 3 && self.collected + u32::from(count) >= 3 {
                self.record(
                    "Một món đồ vừa vớt có dòng chữ khắc ngược. Có lẽ còn những người khác ngoài kia.",
                )
            }
            self.collected += u32::from(count);
            self.credit(i, SALVAGE, 10 * u32::from(count));
        }
        self.people[i].returning = false;
        self.people[i].haul = None;
        self.refill(i)
    }
    fn store_gear(&mut self, i: usize) -> bool {
        if let Some(kind) = self.people[i].found.take() {
            self.serial += 1;
            self.gear.push(crate::Gear {
                id: self.serial,
                kind,
                owner: None,
                durability: 80,
                pinned: false,
            });
            true
        } else {
            false
        }
    }
    pub(crate) fn handle_death(&mut self, i: usize) {
        self.finish_delivery(i);
        self.unpin_production(i);
        self.release(i);
        self.store_gear(i);
        for slot in 0..5 {
            self.unwear(i, slot)
        }
        let p = &mut self.people[i];
        p.swimming = false;
        p.net_haul = false;
        p.cargo[3] += std::mem::take(&mut p.meals);
        p.cargo[4] += std::mem::take(&mut p.bottles);
        p.cargo[7] += std::mem::take(&mut p.empty);
        if p.has_cargo() {
            self.drops
                .push((p.pos.0, p.pos.1, std::mem::take(&mut p.cargo)))
        }
        for s in &mut self.sites {
            if s.assigned == Some(i) {
                s.assigned = None
            }
        }
    }
    pub(crate) fn validate_assignments(&mut self) {
        for i in 0..self.people.len() {
            if self.people[i].health == 0 {
                self.handle_death(i);
                continue;
            }
            if let Some(dest) = self.people[i].haul
                && !self
                    .sites
                    .iter()
                    .any(|s| key(s.x, s.z) == dest && s.worker == Some(i))
                && !self
                    .production
                    .iter()
                    .any(|o| key(o.x, o.z) == dest && o.worker == Some(i))
            {
                self.people[i].returning = true;
                self.people[i].haul = None;
            }
        }
    }
}
