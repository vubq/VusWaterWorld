use crate::Game;
use serde::{Deserialize, Serialize};

pub type Cell = (i16, i16);
pub const STORE: Cell = (-2, 1);
pub const HOME: [Cell; 3] = [(-1, 1), (1, 2), (1, 0)];
pub const MAX_CREW: usize = 24;
pub const GEAR_SLOT: [usize; 8] = [3, 3, 4, 4, 4, 0, 1, 2]; // hook, hammer, packs, hat, coat, boots

#[derive(Clone, Copy, Default, Serialize, Deserialize, Debug, PartialEq, Eq)]
#[serde(default)]
pub struct Look {
    pub sex: u8,
    pub skin: u8,
    pub hair: u8,
    pub style: u8,
    pub face: u8,
    pub beard: u8,
    pub build: u8,
    pub shirt: u8,
}
impl Look {
    pub(crate) fn valid(&self) -> bool {
        self.sex <= 1
            && self.skin < 8
            && self.hair < 8
            && self.style < 6
            && self.face < 6
            && self.beard < 5
            && (self.sex == 0 || self.beard == 0)
            && self.build < 4
            && self.shirt < 8
    }
}
#[derive(Debug, PartialEq, Serialize, Deserialize)]
pub struct Gear {
    pub id: u32,
    pub kind: usize,
    pub owner: Option<usize>,
    pub durability: u16,
    pub pinned: bool,
}

#[derive(Default, Serialize, Deserialize, Debug, PartialEq)]
#[serde(default)]
pub struct Person {
    pub id: usize,
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub name: String,
    #[serde(default, skip_serializing_if = "is_zero")]
    pub rank: u8,
    #[serde(default, skip_serializing_if = "is_zero")]
    pub trait_id: u8,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub look: Option<Look>,
    pub job: usize,
    pub priorities: Vec<u8>,
    pub cold: u16,
    pub injury: u16,
    pub recovering: bool,
    pub health: u16,
    pub hunger: u16,
    pub thirst: u16,
    pub xp: Vec<u32>,
    pub progress: u16,
    pub legacy_progress: u16,
    pub pos: Cell,
    pub water: Cell,
    pub swimming: bool,
    pub target: Option<usize>,
    pub returning: bool,
    pub cargo: crate::Goods,
    pub bottles: u16,
    pub meals: u16,
    pub empty: u16,
    pub found: Option<usize>,
    pub packages: u16,
    pub net_haul: bool,
    pub haul: Option<usize>,
    pub reason: String,
    pub fatigue: u16,
    pub stamina: u16,
    pub mood: u16,
    pub shift: u8,
    pub resting: bool,
    #[serde(alias = "home", skip_serializing_if = "Option::is_none")]
    pub sleeping_in: Option<Cell>,
    #[serde(skip_serializing_if = "is_zero")]
    pub sleep_credit: u8,
    pub mentor: Option<usize>,
    #[serde(default)]
    pub trust: Vec<u16>,
    pub memory: String,
    pub branches: Vec<u8>,
    pub traits: [u16; 9],
    pub working: bool,
    pub gear: [Option<usize>; 5],
    pub recall_until: u32,
    pub idle: u16,
}
fn is_zero(value: &u8) -> bool {
    *value == 0
}
pub(crate) fn unit_weight(item: usize) -> u16 {
    match item {
        0 | 4 | 6 => 2,
        2 | 16 | 19 | 20 => 3,
        _ => 1,
    }
}
impl Person {
    pub(crate) fn new(id: usize) -> Self {
        let job = [4, 0, 0][id];
        let mut xp = vec![0; crate::catalog::SKILLS];
        xp[job] = 120;
        xp[if job == 0 { 4 } else { 0 }] = 60;
        Self {
            id,
            job,
            priorities: Self::initial_priorities(job),
            xp,
            branches: vec![0; crate::catalog::SKILLS],
            pos: HOME.get(id).copied().unwrap_or(STORE),
            trust: vec![0; 3],
            health: 100,
            hunger: 90,
            thirst: 95,
            stamina: 100,
            mood: 85,
            reason: "Sẵn sàng".into(),
            traits: [
                [6, 5, 7, 5, 5, 5, 5, 5, 5],
                [5, 8, 5, 6, 5, 5, 5, 5, 5],
                [5, 5, 5, 5, 7, 8, 5, 5, 5],
            ][id],
            ..Self::default()
        }
    }
    pub fn display_name(&self) -> &str {
        if !self.name.is_empty() {
            &self.name
        } else {
            ["Minh", "An", "Hải"]
                .get(self.id)
                .copied()
                .unwrap_or("Thủy thủ")
        }
    }
    pub fn effective_trait(&self) -> u8 {
        if self.id < 3 {
            self.id as u8
        } else {
            self.trait_id
        }
    }
    pub fn xp_bonus_pct(&self) -> u32 {
        if self.id == 2 {
            10
        } else {
            match self.rank {
                2 => 15,
                3 => 35,
                4 => 60,
                _ => 0,
            }
        }
    }
    pub fn level(&self, k: usize) -> u32 {
        (((1. + 0.4 * f64::from(self.xp[k])).sqrt() - 1.) / 2.).floor() as u32
    }
    pub(crate) fn learn(&mut self, k: usize, b: u8) -> Result<(), &'static str> {
        if !crate::catalog::active(k) || !(1..=3).contains(&b) {
            return Err("Kỹ năng không hợp lệ");
        }
        let next = self.branches[k];
        if !matches!((next, b), (0, 1) | (1, 2 | 3) | (2, 2) | (3, 3))
            || self.level(k)
                < if next == 0 {
                    5
                } else if next == 1 {
                    10
                } else {
                    15
                }
        {
            return Err("Chưa đủ cấp hoặc đã học");
        }
        self.branches[k] = if next < 2 { b } else { b + 2 };
        Ok(())
    }
    pub fn rate(&self, k: usize) -> u16 {
        let l = self.level(k);
        let prof = crate::catalog::profession(k);
        let talent = self.traits[prof.aptitude] as i32 - 5;
        let branch = self.branches[k];
        ((100 + 80 * l / (10 + l)) as i32
            * (100
                + 3 * talent
                + match branch {
                    1 | 3 | 5 => 5,
                    2 => 15,
                    4 => 25,
                    _ => 0,
                }
                + 5 * i32::from(self.id == 0 && k == 4)
                + 10 * i32::from(
                    (self.effective_trait() == 4 && k == crate::catalog::CRAFT)
                        || (self.effective_trait() == 8 && k == crate::catalog::WATER)
                        || (self.effective_trait() == 9 && k == crate::catalog::CONSTRUCTION)
                        || (self.effective_trait() == 10 && k == crate::catalog::SALVAGE),
                )
                - 12 * i32::from(self.mood < 40)
                - 15 * i32::from(self.fatigue >= 75)
                - 12 * i32::from(self.hunger < 30 || self.thirst < 30)
                - 10 * i32::from(self.cold >= 50)
                - i32::from(self.injury) / 4)
            / 100) as u16
    }
    pub fn slots(&self) -> u16 {
        4
    }
    // Cargo has a destination. Personal supplies share the same stacks but stay on delivery.
    pub fn has_cargo(&self) -> bool {
        self.found.is_some() || self.cargo.iter().any(|&n| n != 0)
    }
    pub fn quantity(&self, i: usize) -> u16 {
        self.cargo[i]
            + match i {
                3 => self.meals,
                4 => self.bottles,
                7 => self.empty,
                _ => 0,
            }
    }
    pub(crate) fn can_add(&self, i: usize) -> bool {
        self.weight() + unit_weight(i) <= self.capacity()
            && (self.load() < self.slots() || !self.quantity(i).is_multiple_of(self.stack(i)))
    }
    pub fn stack(&self, i: usize) -> u16 {
        if i == 0 {
            match self.branches[4] {
                3 => 6,
                5 => 8,
                _ => 4,
            }
        } else {
            [
                4, 2, 3, 3, 2, 1, 3, 4, 4, 4, 4, 3, 4, 3, 3, 3, 2, 4, 4, 2, 2,
            ][i]
        }
    }
    pub fn load(&self) -> u16 {
        u16::from(self.found.is_some())
            + (0..self.cargo.len())
                .map(|i| self.quantity(i).div_ceil(self.stack(i)))
                .sum::<u16>()
    }
    pub fn weight(&self) -> u16 {
        (0..self.cargo.len())
            .map(|i| self.quantity(i) * unit_weight(i))
            .sum::<u16>()
            + u16::from(self.found.is_some()) * 2
    }
    pub fn capacity(&self) -> u16 {
        self.traits[0] * 2 + 6 + self.slots() * 2 + if self.effective_trait() == 5 { 4 } else { 0 }
    }
    pub fn full(&self) -> bool {
        self.weight() * 4 >= self.capacity() * 3
            || (0..self.cargo.len())
                .map(|i| 100 * self.quantity(i) / self.stack(i))
                .sum::<u16>()
                + 100 * u16::from(self.found.is_some())
                >= 75 * self.slots()
    }
}
impl Game {
    pub(crate) fn living(&mut self, i: usize) -> Result<&mut Person, &'static str> {
        self.people
            .get_mut(i)
            .filter(|p| p.health > 0)
            .ok_or("Người không sẵn sàng")
    }
    pub(crate) fn credit(&mut self, i: usize, k: usize, amount: u32) {
        let tutor = self.people[i]
            .mentor
            .filter(|&j| j < self.people.len() && self.people[j].health > 0 && self.people[j].level(k) > self.people[i].level(k))
            .map(|j| (j, self.people[j].display_name().to_string()));
        let len = self.people.len();
        let p = &mut self.people[i];
        if p.trust.len() < len {
            p.trust.resize(len, 0);
        }
        let bonus = if let Some((j, tutor_name)) = tutor {
            p.trust[j] = (p.trust[j] + 1).min(100);
            p.memory = format!("Học việc cùng {tutor_name}");
            amount.div_ceil(if p.trust[j] >= 25 { 2 } else { 3 })
        } else {
            0
        };
        let rank_bonus = (amount * p.xp_bonus_pct()).div_ceil(100);
        p.xp[k] = p.xp[k].saturating_add(amount + bonus + rank_bonus);
    }
    pub(crate) fn unwear(&mut self, i: usize, slot: usize) {
        for g in &mut self.gear {
            if g.owner == Some(i) && GEAR_SLOT[g.kind] == slot {
                g.owner = None;
                g.pinned = false
            }
        }
        self.people[i].gear[slot] = None;
    }
}
