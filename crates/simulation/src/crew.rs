use crate::{Balance, Stock, economy::give};
use serde::{Deserialize, Serialize};
#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Person {
    pub job: usize,
    pub health: u16,
    pub hunger: u16,
    pub thirst: u16,
    pub xp: [u32; 4],
    pub progress: u16,
}
impl Person {
    pub(crate) fn new(job: usize) -> Self {
        let mut xp = [0; 4];
        xp[job] = 5;
        Self {
            job,
            xp,
            health: 100,
            hunger: 90,
            thirst: 95,
            progress: 0,
        }
    }
    pub(crate) fn update(
        &mut self,
        stock: &mut Stock,
        t: u32,
        id: usize,
        interval: u32,
        building: bool,
    ) {
        if self.health == 0 {
            return;
        }
        if (t + id as u32 * 5).is_multiple_of(interval) {
            self.hunger = self.hunger.saturating_sub(8);
            self.thirst = self.thirst.saturating_sub(if id == 1 { 9 } else { 10 });
            for (need, amount) in [&mut self.hunger, &mut self.thirst]
                .into_iter()
                .zip(&mut stock[3..5])
            {
                if *need <= 60 && *amount > 0 {
                    *need += 40;
                    *amount -= 1
                }
            }
            if self.hunger == 0 || self.thirst == 0 {
                self.health = self.health.saturating_sub(10);
            } else if self.hunger > 35 && self.thirst > 35 {
                self.health =
                    (self.health + if self.job == 4 && !building { 12 } else { 3 }).min(100);
            }
        }
    }

    pub(crate) fn work(
        &mut self,
        stock: &mut Stock,
        i: usize,
        tech: &[bool; 3],
        benches: u16,
        rules: &Balance,
    ) {
        if self.health == 0 || self.job == 4 {
            return;
        }
        let j = self.job;
        let level = (self.xp[j] / 5).min(5) as u16;
        let rate = 10
            + level
            + if j == 3 { (benches * 4).min(10) } else { 0 }
            + if i == 2 && j == 3 { 2 } else { 0 };
        let duration = [360, 400, 350, 320][j];
        self.progress = (self.progress + rate * rules.work_speed[j]).min(duration);
        if self.progress == duration {
            let (resource, n) = match j {
                0 => ((self.xp[0] % 3) as usize, if i == 0 { 2 } else { 1 }),
                1 => (3, 1 + u16::from(tech[1])),
                2 => (4, 1 + u16::from(tech[0])),
                _ => (5, 1),
            };
            if give(stock, resource, n) || (j == 0 && (0..3).any(|r| give(stock, r, n))) {
                self.progress = 0;
                self.xp[j] += 1;
            }
        }
    }
}
