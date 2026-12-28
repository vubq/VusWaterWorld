//! Drifting sea encounters carrying stranded survivors (gacha recruitment).
//! Runs on its own deterministic stream so the 12 supply drift slots stay untouched.
use crate::{
    Balance, Game, Person,
    catalog::{CONSTRUCTION, CRAFT, SALVAGE, SKILLS, WATER},
    crew::{Cell, Look, MAX_CREW, STORE},
    current::{Face, Hull},
};
use serde::{Deserialize, Serialize};

pub const CRAFT_KINDS: u8 = 3; // 0 = makeshift raft, 1 = rocky sandbar islet, 2 = salvage lifeboat
const ACTIVE_JOBS: [usize; 4] = [SALVAGE, CONSTRUCTION, CRAFT, WATER];

const MALE_NAMES: [&str; 24] = [
    "Nam", "Khánh", "Tùng", "Đức", "Quân", "Sơn", "Hùng", "Bảo", "Leo", "Noah", "Lucas", "Theo",
    "Liam", "Hugo", "Owen", "Min-jun", "Ji-ho", "Tae-ho", "Wei", "Kai", "Lin", "Ren", "Sora",
    "Kenji",
];
const FEMALE_NAMES: [&str; 24] = [
    "Linh", "Thảo", "Mai", "Trang", "Vy", "Chi", "Lan", "Ngọc", "Clara", "Maya", "Nora", "Emma",
    "Chloe", "Iris", "Luna", "Seo-yeon", "Ji-won", "Ha-rin", "Mei", "Ying", "Shu", "Hana", "Yumi",
    "Aoi",
];

#[derive(Clone, Serialize, Deserialize, Debug, PartialEq)]
#[serde(default)]
pub struct Castaway {
    pub id: u32,
    pub kind: u8,
    pub x: i16,
    pub z: i16,
    pub speed: i16,
    pub dismissed: bool,
    pub name: String,
    pub rank: u8,
    pub job: usize,
    pub secondary: usize,
    pub xp: u32,
    pub secondary_xp: u32,
    pub trait_id: u8,
    pub traits: [u16; 9],
    pub look: Look,
    pub health: u16,
    pub hunger: u16,
    pub thirst: u16,
    pub fatigue: u16,
    pub mood: u16,
}

impl Default for Castaway {
    fn default() -> Self {
        Self {
            id: 0,
            kind: 0,
            x: 0,
            z: 0,
            speed: 14,
            dismissed: false,
            name: String::new(),
            rank: 1,
            job: SALVAGE,
            secondary: CONSTRUCTION,
            xp: 60,
            secondary_xp: 0,
            trait_id: 3,
            traits: [5; 9],
            look: Look::default(),
            health: 86,
            hunger: 64,
            thirst: 60,
            fatigue: 24,
            mood: 76,
        }
    }
}

impl Castaway {
    pub(crate) fn valid(&self) -> bool {
        self.id > 0
            && self.kind < CRAFT_KINDS
            && (1..=4).contains(&self.rank)
            && crate::catalog::active(self.job)
            && crate::catalog::active(self.secondary)
            && (3..=11).contains(&self.trait_id)
            && self.look.valid()
            && !self.name.is_empty()
            && self.speed > 0
            && self.health > 0
            && self.health <= 100
            && self.hunger <= 100
            && self.thirst <= 100
            && self.fatigue <= 100
            && self.mood <= 100
    }
}

fn rank_label(rank: u8) -> &'static str {
    match rank {
        1 => "C",
        2 => "B",
        3 => "A",
        4 => "S",
        _ => "?",
    }
}

fn craft_label(kind: u8) -> &'static str {
    match kind {
        0 => "mảnh bè trôi",
        1 => "đảo nổi nhỏ",
        _ => "xuồng cứu sinh",
    }
}

struct Rng(u64);
impl Rng {
    fn new(seed: u32, serial: u32, salt: u32) -> Self {
        let mut x = (u64::from(seed.max(1)) << 32)
            ^ u64::from(serial.wrapping_mul(0x9e37_79b9))
            ^ (u64::from(salt).wrapping_mul(0x85eb_ca6b) << 11)
            ^ 0x517c_c1b7_2722_0a95;
        if x == 0 {
            x = 0x9e37_79b9_7f4a_7c15;
        }
        Self(x)
    }
    fn next_u32(&mut self) -> u32 {
        let mut x = self.0;
        x ^= x >> 12;
        x ^= x << 25;
        x ^= x >> 27;
        self.0 = x;
        (x.wrapping_mul(0x2545_f491_4f6c_dd1d) >> 32) as u32
    }
    fn range(&mut self, lo: u32, hi: u32) -> u32 {
        if hi <= lo {
            return lo;
        }
        lo + (self.next_u32() % (hi - lo + 1))
    }
}

fn roll_rank(rng: &mut Rng, weights: [u16; 4], pity: u8) -> u8 {
    if pity >= 5 {
        // Soft pity guarantees at least rank A on the 6th consecutive C/B draw.
        let high = u32::from(weights[2]) + u32::from(weights[3]);
        if high == 0 {
            return 3;
        }
        let ticket = rng.next_u32() % high;
        return if ticket < u32::from(weights[3]) { 4 } else { 3 };
    }
    let total: u32 = weights.iter().map(|&w| u32::from(w)).sum();
    let mut ticket = rng.next_u32() % total.max(1);
    for (idx, &w) in weights.iter().enumerate() {
        let w = u32::from(w);
        if ticket < w {
            return (idx + 1) as u8;
        }
        ticket -= w;
    }
    1
}

fn roll_traits(rng: &mut Rng, rank: u8, job: usize) -> [u16; 9] {
    // Strictly monotonic by rank:
    // C: core sum 15..=17, primary 6..=7
    // B: core sum 18..=20, primary 7..=8
    // A: core sum 21..=23, primary 8..=9
    // S: core sum 24..=27, primary 9..=10
    let floor = u16::from(rank) + 3; // C:4, B:5, A:6, S:7
    let mut t = [floor; 9];
    for v in &mut t[3..] {
        *v = floor + (rng.next_u32() % 2) as u16;
    }
    let primary_idx = crate::catalog::profession(job).aptitude;
    t[primary_idx] = floor + 2 + u16::from(rank == 4 && rng.next_u32().is_multiple_of(2));
    // Distribute 1..=3 extra core points across core stats (0..3) while keeping bounds clean.
    let extra_budget = if rank == 4 {
        rng.range(1, 3) as usize
    } else {
        rng.range(1, 2) as usize
    };
    let mut spent = 0;
    for _ in 0..12 {
        if spent >= extra_budget {
            break;
        }
        let k = (rng.next_u32() % 3) as usize;
        let cap = if k == primary_idx {
            floor + 3
        } else {
            floor + 1
        };
        if t[k] < cap {
            t[k] += 1;
            spent += 1;
        }
    }
    // Ensure core sum matches strict rank band.
    let min_sum = match rank {
        1 => 15,
        2 => 18,
        3 => 21,
        _ => 24,
    };
    while t[0] + t[1] + t[2] < min_sum {
        for k in 0..3 {
            let cap = if k == primary_idx {
                floor + 3
            } else {
                floor + 1
            };
            if t[k] < cap {
                t[k] += 1;
                if t[0] + t[1] + t[2] >= min_sum {
                    break;
                }
            }
        }
    }
    t
}

impl Game {
    fn next_castaway_delay(&self, rules: &Balance, first: bool) -> u32 {
        let mut rng = Rng::new(
            self.drift_seed,
            self.castaway_serial.wrapping_add(17),
            self.ticks,
        );
        if first {
            let lo = rules.castaway_interval[0].min(360);
            let hi = rules.castaway_interval[1].min(540).max(lo);
            return rng.range(lo, hi);
        }
        let lo = rules.castaway_interval[0];
        let hi = rules.castaway_interval[1].max(lo);
        rng.range(lo, hi)
    }

    fn pick_unique_name(&self, sex: u8, rng: &mut Rng) -> String {
        let pool = if sex == 0 {
            &MALE_NAMES[..]
        } else {
            &FEMALE_NAMES[..]
        };
        let start = (rng.next_u32() as usize) % pool.len();
        for offset in 0..pool.len() {
            let candidate = pool[(start + offset) % pool.len()];
            if self.people.iter().all(|p| p.display_name() != candidate) {
                return candidate.into();
            }
        }
        format!("{} {}", pool[start], self.castaway_serial + 1)
    }

    fn roll_castaway(
        &mut self,
        rules: &Balance,
        kind_override: Option<u8>,
        rank_override: Option<u8>,
        near_deck: bool,
    ) -> Castaway {
        self.castaway_serial = self.castaway_serial.saturating_add(1);
        let id = self.castaway_serial;
        let mut rng = Rng::new(self.drift_seed, id, self.ticks ^ 0x41c6_4e6d);

        let kind = kind_override
            .map(|k| k.min(CRAFT_KINDS - 1))
            .unwrap_or_else(|| (rng.next_u32() % u32::from(CRAFT_KINDS)) as u8);
        let rank = rank_override
            .map(|r| r.clamp(1, 4))
            .unwrap_or_else(|| roll_rank(&mut rng, rules.castaway_weights, self.castaway_pity));
        if rank >= 3 {
            self.castaway_pity = 0;
        } else {
            self.castaway_pity = self.castaway_pity.saturating_add(1);
        }

        let sex = (rng.next_u32() % 2) as u8;
        let name = self.pick_unique_name(sex, &mut rng);
        let job_idx = (rng.next_u32() as usize) % ACTIVE_JOBS.len();
        let job = ACTIVE_JOBS[job_idx];
        let sec_offset = 1 + (rng.next_u32() as usize) % (ACTIVE_JOBS.len() - 1);
        let secondary = ACTIVE_JOBS[(job_idx + sec_offset) % ACTIVE_JOBS.len()];

        let (xp, secondary_xp) = match rank {
            1 => (60, 0),
            2 => (120, 40),
            3 => (240, 80),
            _ => (420, 140),
        };
        let trait_id = 3 + (rng.next_u32() % 9) as u8;
        let traits = roll_traits(&mut rng, rank, job);

        let look = Look {
            sex,
            skin: (rng.next_u32() % 8) as u8,
            hair: (rng.next_u32() % 8) as u8,
            style: (rng.next_u32() % 6) as u8,
            face: (rng.next_u32() % 6) as u8,
            beard: if sex == 0 {
                // Keep beards tasteful (~40% bearded for variety).
                let r = rng.next_u32() % 10;
                if r < 6 { 0 } else { (r - 5) as u8 }
            } else {
                0
            },
            build: (rng.next_u32() % 4) as u8,
            shirt: (rng.next_u32() % 8) as u8,
        };

        let hull = Hull::new(self);
        let side: i16 = if near_deck || rng.next_u32().is_multiple_of(2) {
            1
        } else {
            -1
        };
        let flank = hull.edge(Face {
            end: false,
            sign: side,
        }) * 100;
        let lateral = flank + 320 + (rng.next_u32() % 90) as i16;
        let bow = hull.edge(Face {
            end: true,
            sign: -1,
        }) * 100;
        let x = if near_deck { -180 } else { -(bow + 540) };
        let z = side * lateral;
        let speed = 14 + (rng.next_u32() % 3) as i16;

        Castaway {
            id,
            kind,
            x,
            z,
            speed,
            dismissed: false,
            name,
            rank,
            job,
            secondary,
            xp,
            secondary_xp,
            trait_id,
            traits,
            look,
            health: 80 + (rng.next_u32() % 16) as u16,
            hunger: 52 + (rng.next_u32() % 22) as u16,
            thirst: 48 + (rng.next_u32() % 24) as u16,
            fatigue: 16 + (rng.next_u32() % 22) as u16,
            mood: 68 + (rng.next_u32() % 20) as u16,
        }
    }

    /// DEV/test helper: places a freshly rolled castaway right off the raft flank.
    pub fn spawn_castaway_now(
        &mut self,
        rules: &Balance,
        kind_override: Option<u8>,
        rank_override: Option<u8>,
    ) {
        let encounter = self.roll_castaway(rules, kind_override, rank_override, true);
        self.castaway = Some(encounter);
        self.castaway_next = self
            .ticks
            .saturating_add(self.next_castaway_delay(rules, false));
    }

    pub(crate) fn advance_castaway(&mut self, rules: &Balance) {
        if let Some(mut c) = self.castaway.take() {
            let hull = Hull::new(self);
            let step = if c.dismissed { c.speed * 2 } else { c.speed };
            c.x = c.x.saturating_add(step);
            // Keep safe lateral clearance even if the player builds outward mid-pass.
            if hull.clearance((c.x, c.z)) < 250 {
                let sign = if c.z < 0 { -1 } else { 1 };
                c.z = c.z.saturating_add(sign * 35);
            }
            let stern = hull.edge(Face { end: true, sign: 1 }) * 100;
            if c.x <= stern + 620 {
                self.castaway = Some(c);
            } else {
                self.castaway_next = self
                    .ticks
                    .saturating_add(self.next_castaway_delay(rules, false));
            }
            return;
        }
        if self.people.len() >= MAX_CREW {
            return;
        }
        if self.castaway_next == 0 {
            self.castaway_next = self
                .ticks
                .saturating_add(self.next_castaway_delay(rules, true));
            return;
        }
        if self.ticks >= self.castaway_next {
            self.castaway = Some(self.roll_castaway(rules, None, None, false));
        }
    }

    fn boarding_cell(&self, from: Cell) -> Cell {
        let target_x = from.0 / 100;
        let target_z = from.1 / 100;
        self.floor_cells()
            .filter(|&c| !self.occupied(c))
            .min_by_key(|&(x, z)| {
                let dx = i32::from(x - target_x);
                let dz = i32::from(z - target_z);
                dx * dx + dz * dz
            })
            .unwrap_or(STORE)
    }

    pub(crate) fn recruit_castaway(
        &mut self,
        id: u32,
        rules: &Balance,
    ) -> Result<(), &'static str> {
        let Some(c) = self.castaway.clone() else {
            return Err("Không có người trôi dạt trong tầm");
        };
        if c.id != id || c.dismissed {
            return Err("Người trôi dạt đã rời khỏi tầm");
        }
        if self.people.len() >= MAX_CREW {
            return Err("Bè đã đạt giới hạn dân số");
        }
        if !self.can_add_residents(1) {
            return Err("Cần thêm lều đôi trước khi thu nhận");
        }
        let new_id = self.people.len();
        let new_len = new_id + 1;
        let pos = self.boarding_cell((c.x, c.z));

        let mut xp = vec![0; SKILLS];
        xp[c.job] = c.xp;
        xp[c.secondary] = c.secondary_xp;

        let newcomer = Person {
            id: new_id,
            name: c.name.clone(),
            rank: c.rank,
            trait_id: c.trait_id,
            look: Some(c.look),
            job: c.job,
            priorities: Person::initial_priorities(c.job),
            xp,
            branches: vec![0; SKILLS],
            pos,
            health: c.health,
            hunger: c.hunger,
            thirst: c.thirst,
            stamina: 88,
            mood: c.mood,
            fatigue: c.fatigue,
            reason: "Vừa lên bè".into(),
            memory: format!("Được cứu từ {}", craft_label(c.kind)),
            trust: vec![0; new_len],
            traits: c.traits,
            ..Person::default()
        };

        for existing in &mut self.people {
            existing.trust.resize(new_len, 0);
        }
        self.people.push(newcomer);

        for credit in self
            .sites
            .iter_mut()
            .map(|s| &mut s.order.credit)
            .chain(self.production.iter_mut().map(|o| &mut o.credit))
        {
            credit.resize(new_len, 0);
        }

        self.castaway = None;
        self.castaway_next = self
            .ticks
            .saturating_add(self.next_castaway_delay(rules, false));
        self.record(&format!(
            "Thu nhận {} (Hạng {}) từ {}.",
            c.name,
            rank_label(c.rank),
            craft_label(c.kind)
        ));
        Ok(())
    }

    pub(crate) fn dismiss_castaway(&mut self, id: u32) -> Result<(), &'static str> {
        let Some(c) = self.castaway.as_mut() else {
            return Err("Không có người trôi dạt trong tầm");
        };
        if c.id != id {
            return Err("Người trôi dạt đã rời khỏi tầm");
        }
        c.dismissed = true;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Action, catalog::TENT};

    #[test]
    fn castaway_ranks_are_strictly_ordered_in_stats_xp_and_work_rate() {
        let rules = Balance::load("").unwrap();
        let mut ranges = [(u16::MAX, 0u16, u32::MAX, 0u32); 4];
        for seed in 1u32..=25 {
            for rank in 1u8..=4 {
                let mut g = Game {
                    drift_seed: seed * 97,
                    ..Game::default()
                };
                g.spawn_castaway_now(&rules, None, Some(rank));
                let c = g.castaway.as_ref().unwrap();
                assert!(c.valid());
                let core_sum = c.traits[0] + c.traits[1] + c.traits[2];
                let entry = &mut ranges[(rank - 1) as usize];
                entry.0 = entry.0.min(core_sum);
                entry.1 = entry.1.max(core_sum);
                entry.2 = entry.2.min(c.xp);
                entry.3 = entry.3.max(c.xp);
            }
        }
        for i in 0..3 {
            assert!(
                ranges[i].1 < ranges[i + 1].0,
                "rank {} max core {} must be < rank {} min core {}",
                i + 1,
                ranges[i].1,
                i + 2,
                ranges[i + 1].0
            );
            assert!(ranges[i].3 < ranges[i + 1].2);
        }
    }

    #[test]
    fn recruit_requires_housing_resizes_ledgers_and_survives_reload() {
        let rules = Balance::load("").unwrap();
        let mut g = Game {
            drift_seed: 42,
            ..Game::default()
        };
        g.spawn_castaway_now(&rules, Some(1), Some(3));
        let id = g.castaway.as_ref().unwrap().id;
        // Without tents (3/0), recruiting must fail cleanly without losing the castaway.
        assert!(g.apply(Action::RecruitCastaway { id }, &rules).is_err());
        assert!(g.castaway.is_some());
        assert_eq!(g.people.len(), 3);

        // Two double tents give 4 capacity (3/4) -> 1 free slot.
        g.buildings.extend([(TENT, -2, -2), (TENT, 1, -2)]);
        g.apply(
            Action::Build {
                kind: 0,
                x: 3,
                z: 0,
            },
            &rules,
        )
        .unwrap();
        g.apply(Action::RecruitCastaway { id }, &rules).unwrap();
        assert!(g.castaway.is_none());
        assert_eq!(g.people.len(), 4);
        assert_eq!(g.people[3].rank, 3);
        assert!(g.people[3].look.is_some());
        assert!(!g.people[3].name.is_empty());
        assert!(g.people.iter().all(|p| p.trust.len() == 4));
        assert_eq!(g.sites[0].order.credit.len(), 4);

        // Second castaway cannot be recruited when full (4/4).
        g.spawn_castaway_now(&rules, Some(2), Some(4));
        let id2 = g.castaway.as_ref().unwrap().id;
        assert!(g.apply(Action::RecruitCastaway { id: id2 }, &rules).is_err());

        // Dismiss lets it drift out cleanly.
        g.apply(Action::DismissCastaway { id: id2 }, &rules)
            .unwrap();
        assert!(g.castaway.as_ref().unwrap().dismissed);
        for _ in 0..80 {
            g.apply(Action::Tick { steps: 1 }, &rules).unwrap();
            if g.castaway.is_none() {
                break;
            }
        }
        assert!(g.castaway.is_none());

        // Round-trip save upgrade preserves the 4th resident cleanly.
        let json = serde_json::to_string(&g).unwrap();
        let mut restored: Game = serde_json::from_str(&json).unwrap();
        restored.upgrade(12).unwrap();
        assert_eq!(g, restored);
    }

    #[test]
    fn natural_drifting_castaway_spawns_clears_hull_and_despawns_without_touching_supply_slots() {
        let rules = Balance::load("").unwrap();
        let mut g = Game::default();
        g.seed_currents(|| 1337);
        g.prepare(&rules);
        let mut saw_castaway = false;
        let mut despawned = false;
        for _ in 0..700 {
            g.apply(Action::Tick { steps: 1 }, &rules).unwrap();
            if let Some(c) = &g.castaway {
                saw_castaway = true;
                let hull = Hull::new(&g);
                assert!(hull.clearance((c.x, c.z)) >= 220);
            } else if saw_castaway {
                despawned = true;
                break;
            }
        }
        assert!(saw_castaway, "expected castaway to appear naturally");
        assert!(despawned, "expected ignored castaway to drift past stern");
        assert_eq!(g.objects.len(), 12);
    }

    #[test]
    fn recruited_rank_xp_multiplier_and_real_traits_take_effect() {
        let rules = Balance::load("").unwrap();
        let mut g = Game {
            drift_seed: 77,
            ..Game::default()
        };
        g.buildings.extend([(TENT, -2, -2), (TENT, 1, -2)]);
        g.spawn_castaway_now(&rules, Some(0), Some(4)); // Rank S (+60% XP)
        let id = g.castaway.as_ref().unwrap().id;
        g.apply(Action::RecruitCastaway { id }, &rules).unwrap();
        let before_xp = g.people[3].xp[0];
        g.credit(3, 0, 100);
        assert_eq!(g.people[3].xp[0] - before_xp, 160);

        // Trait 5 (Khỏe vai) adds +4 carry capacity.
        g.people[3].trait_id = 4;
        let base_cap = g.people[3].capacity();
        g.people[3].trait_id = 5;
        assert_eq!(g.people[3].capacity(), base_cap + 4);
    }
}
