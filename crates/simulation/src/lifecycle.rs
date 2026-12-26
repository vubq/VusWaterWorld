use crate::{
    Balance, Game,
    catalog::{CONSTRUCTION, SALVAGE},
};
impl Game {
    pub(crate) fn refill(&mut self, i: usize) {
        let room = self.room_for(7);
        let p = &mut self.people[i];
        let returned = p.empty.min(room);
        p.empty -= returned;
        self.extra[1] += returned;
        if p.empty > 0 {
            let mut overflow = [0; 12];
            overflow[7] = std::mem::take(&mut p.empty);
            self.drops.push((p.pos.0, p.pos.1, overflow));
        }
        if p.meals == 0 && self.stock[3] > 0 && p.can_add(3) {
            p.meals = 1;
            self.stock[3] -= 1
        }
        if p.bottles == 0 && self.stock[4] > 0 && p.can_add(4) {
            p.bottles = 1;
            self.stock[4] -= 1
        }
    }
    pub(crate) fn needs(&mut self, i: usize) -> bool {
        let p = &mut self.people[i];
        if p.swimming {
            return false;
        }
        p.stamina = (p.stamina + 3).min(100);
        let hungry = p.hunger <= 55;
        let thirsty = p.thirst <= 68;
        if hungry && p.meals > 0 {
            p.meals -= 1;
            p.hunger = (p.hunger + 50).min(100);
            p.reason = "Ăn khẩu phần".into();
            return true;
        }
        if thirsty && p.bottles > 0 {
            p.bottles -= 1;
            // Splitting a stack of water into water + flask may require another slot.
            if !p.can_add(7) {
                p.bottles += 1;
                self.release(i);
                return true;
            }
            p.empty += 1;
            p.thirst = (p.thirst + 34).min(100);
            p.reason = "Uống nước".into();
            return true;
        }
        if hungry && self.stock[3] > 0 || thirsty && self.stock[4] > 0 {
            if p.has_cargo() && ((hungry && !p.can_add(3)) || (thirsty && !p.can_add(4))) {
                self.release(i);
                return true;
            }
            if p.hunger < 20 || p.thirst < 20 {
                self.release(i)
            }
            let (store, area) = self.nearest_store(i);
            if self.walk_area(i, store, area, "Đi lấy khẩu phần") {
                self.refill(i)
            }
            return true;
        }
        let p = &mut self.people[i];
        let hour = ((self.ticks + 160) % 480) / 20;
        let off = match p.shift {
            1 => !(6..22).contains(&hour),
            2 => (8..16).contains(&hour),
            _ => false,
        };
        if p.fatigue >= 90 || off && p.fatigue >= 60 || p.resting {
            if !p.resting {
                self.release(i);
                self.people[i].resting = true
            }
            let (store, area) = self.nearest_store(i);
            if self.walk_area(i, store, area, "Tìm chỗ nghỉ") {
                let p = &mut self.people[i];
                p.reason = "Đang nghỉ ngơi".into();
                p.fatigue = p.fatigue.saturating_sub(3);
                p.mood = (p.mood + 1).min(100);
                p.resting = p.fatigue > 5;
            }
            return true;
        }
        false
    }
    pub(crate) fn tick(&mut self, rules: &Balance) {
        if self.ended() {
            return;
        }
        self.ticks += 1;
        let t = self.ticks;
        self.voyage.advance(&mut self.zone);
        self.tide(rules);
        self.validate_assignments();
        self.restock();
        for p in &mut self.people {
            p.working = false;
            if p.health == 0 {
                continue;
            }
            if t.is_multiple_of(4) && !p.resting {
                p.fatigue = (p.fatigue + 1).min(100)
            }
            if (t + p.id as u32 * 5).is_multiple_of(rules.needs_interval) {
                p.hunger = p.hunger.saturating_sub(4);
                p.thirst = p.thirst.saturating_sub(if p.id == 1 { 3 } else { 4 });
                if p.hunger == 0 || p.thirst == 0 {
                    p.health = p.health.saturating_sub(6);
                    p.mood = p.mood.saturating_sub(8);
                } else if p.hunger > 30 && p.thirst > 30 {
                    p.health = (p.health + 3).min(100);
                    p.mood = (p.mood + 1).min(100)
                }
            }
        }
        // Prefer specialists for unclaimed urgent tasks while rotating equivalent candidates.
        let mut ids: Vec<_> = (0..self.people.len()).collect();
        ids.rotate_left(t as usize % self.people.len());
        ids.sort_by_key(|&i| {
            let p = &self.people[i];
            let k = if let Some(s) = self
                .sites
                .iter()
                .find(|s| s.priority > 0 && s.worker.is_none())
            {
                if s.assigned == Some(i) {
                    return 0;
                }
                CONSTRUCTION
            } else {
                SALVAGE
            };
            500 - p.rate(k) - if p.job == k { 50 } else { 0 }
        });
        for i in ids {
            if self.people[i].health > 0 {
                self.act(i, rules)
            } else if self.people[i].swimming
                || self.people[i].load() > 0
                || self.sites.iter().any(|s| s.worker == Some(i))
            {
                self.handle_death(i)
            }
        }
        if t == 320 {
            self.record(
                "Nửa đêm. La bàn quay không ngừng. Dưới đáy biển có ánh đèn của một thành phố lạ.",
            )
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::Game;
    #[test]
    fn meals_release_a_slot_and_refill_uses_only_available_space() {
        let mut g = Game::default();
        let p = &mut g.people[0];
        p.hunger = 50;
        p.meals = 1;
        assert_eq!(p.slots() - p.load(), 3);
        assert!(g.needs(0));
        assert_eq!(g.people[0].load(), 0);
        let water = g.stock[4];
        g.people[0].cargo[0] = 9;
        g.refill(0);
        let p = &mut g.people[0];
        assert_eq!((p.load(), p.meals, p.bottles), (4, 1, 0));
        assert_eq!(g.stock[4], water);
        assert!(p.can_add(3));
        p.cargo[3] = 2;
        assert!(!p.can_add(3));
        assert!(!p.can_add(4));
    }
    #[test]
    fn drinking_cannot_split_a_full_pack_into_five_slots() {
        let mut g = Game::default();
        let p = &mut g.people[0];
        p.thirst = 60;
        p.bottles = 1;
        p.cargo[4] = 1;
        p.cargo[0] = 9;
        assert!(g.needs(0));
        assert!(g.people[0].returning);
        assert_eq!(g.people[0].quantity(4), 2);
        g.people[0].cargo[4] = 0;
        assert!(g.needs(0));
        assert_eq!(g.people[0].quantity(7), 1);
        assert_eq!(g.people[0].load(), 4);
    }
}
