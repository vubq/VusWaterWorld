//! Needs run on the simulation clock. Short breaks and sleep have separate
//! thresholds so a worker never starts a new job on each recovery tick.
use crate::{Game, Person, housing::RestPlace};

// Match scene/weather.ts at simulation time. The client smooths only the
// visual transition, so frame rate and network jitter cannot alter exposure.
pub(crate) fn heavy_rain(ticks: u32, zone: usize) -> bool {
    let phase = f64::from(ticks) * 0.031 + zone as f64 * 1.77;
    0.5 - 0.39 * phase.cos() - 0.16 * (phase * 0.43 + 0.8).cos() + 0.055 * zone.min(2) as f64
        >= 0.82
}

impl Person {
    pub(crate) fn off_shift(&self, ticks: u32) -> bool {
        let hour = ((ticks % 480 + 160) % 480) / 20;
        match self.shift {
            1 => !(6..22).contains(&hour),
            2 => (8..16).contains(&hour),
            _ => false,
        }
    }

    pub(crate) fn unsafe_to_swim(&self) -> bool {
        self.stamina < 29
            || self.cold >= 75
            || self.injury >= 50
            || self.health <= 30
            || self.fatigue >= 94
            || self.hunger <= 15
            || self.thirst <= 15
    }

    pub(crate) fn exertion(&mut self, tick: u32, rain: bool) {
        let clock = tick + self.id as u32;
        if self.swimming {
            let cold_step = if rain { 5 } else { 3 };
            let cold_gain = if self.effective_trait() == 3 {
                cold_step - 1
            } else {
                cold_step
            };
            self.cold = (self.cold + cold_gain).min(100);
            if self.stamina < 15 || self.cold >= 90 {
                self.injury = (self.injury + 4).min(100);
                self.mood = self.mood.saturating_sub(if self.effective_trait() == 11 { 1 } else { 2 });
            }
        } else {
            self.cold = if self.resting || self.recovering {
                self.cold.saturating_sub(6)
            } else if rain {
                (self.cold + 1).min(100)
            } else {
                self.cold.saturating_sub(2)
            };
            if self.resting || clock.is_multiple_of(8) && self.hunger > 30 && self.thirst > 30 {
                self.injury = self.injury.saturating_sub(1);
            }
            if self.working {
                self.stamina = self.stamina.saturating_sub(1);
            } else {
                let extra = u16::from(self.effective_trait() == 11) * 2;
                self.stamina = (self.stamina
                    + if self.resting || self.recovering {
                        6
                    } else {
                        3
                    }
                    + extra)
                .min(100);
            }
        }
        if !self.resting {
            let work = self.working || self.swimming || self.haul.is_some();
            let strain = u16::from(work && clock.is_multiple_of(16) && self.effective_trait() != 7);
            self.fatigue = (self.fatigue + strain + u16::from(clock.is_multiple_of(5))).min(100);
            if self.fatigue >= 75 && clock.is_multiple_of(8) {
                self.mood = self.mood.saturating_sub(if self.effective_trait() == 11 { 1 } else { 2 });
            }
        }
    }
}

impl Game {
    pub(crate) fn rest_if_needed(&mut self, i: usize) -> bool {
        let p = &self.people[i];
        let off = p.off_shift(self.ticks);
        // Flexible crews stagger sleep, while scheduled crews stand down
        // together at the requested hour. Never sleep with undelivered goods.
        let bedtime = if p.shift == 0 {
            78 + (i % 3) as u16 * 6
        } else {
            94
        };
        let sleep = off || p.fatigue >= bedtime || p.resting && p.fatigue > 8;
        let break_needed = p.stamina < 35
            || p.cold >= 65
            || p.injury >= 50
            || p.recovering && (p.stamina < 80 || p.cold > 20 || p.injury > 25);
        if !sleep && !break_needed {
            self.people[i].resting = false;
            self.people[i].recovering = false;
            return false;
        }
        self.release(i);
        if self.people[i].returning {
            return true;
        }
        let p = &mut self.people[i];
        p.recovering = !sleep;
        if !sleep {
            p.resting = false;
            p.reason = if p.cold > 20 {
                "Hong khô"
            } else if p.injury > 25 {
                "Dưỡng thương"
            } else {
                "Hồi sức"
            }
            .into();
        } else {
            let indoors = match self.go_to_bed(i) {
                RestPlace::OnWay => return true,
                RestPlace::Deck => false,
                RestPlace::Tent => true,
            };
            let p = &mut self.people[i];
            p.resting = true;
            p.reason = if off && p.fatigue == 0 {
                "Ngoài ca"
            } else {
                "Đang ngủ"
            }
            .into();
            if indoors && p.fatigue > 0 {
                p.sleep_credit += 1;
            }
            let bonus = p.sleep_credit / 10;
            p.sleep_credit %= 10;
            p.fatigue = p.fatigue.saturating_sub(1 + u16::from(bonus));
            p.mood = (p.mood + 1).min(100);
        }
        true
    }
}
