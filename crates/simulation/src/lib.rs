//! Deterministic single-raft simulation. One tick is three in-game minutes.
use serde::{Deserialize, Serialize};

mod balance;
mod castaway;
mod catalog;
mod construction;
mod refit;
pub use castaway::Castaway;
pub use refit::{Alter, rack_cost};
mod crew;
mod economy;
mod orders;
pub use orders::WorkOrder;
mod housing;
mod lifecycle;
mod production;
pub use production::{Production, RECIPES, Recipe};
mod parcels;
pub use parcels::PARCELS;
mod policy;
pub use policy::Collection;
mod current;
mod salvage;
mod scoop;
mod tasks;
pub use scoop::Scoop;
mod voyage;
mod wellbeing;
pub use catalog::{BUILDABLE, PROFESSIONS, Profession, STORAGE_SLOTS, footprint, stack_limit};
pub use crew::{Gear, Look, MAX_CREW};
pub use salvage::{Approach, Float};
pub use voyage::{Voyage, ZONES};

pub use balance::Balance;
pub use construction::Site;
pub use crew::Person;
pub use economy::Stock;
pub const ITEMS: usize = 21;
pub type Goods = [u16; ITEMS];
use economy::pay;

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum Action {
    Tick {
        steps: u8,
    },
    Target {
        slot: usize,
        id: u32,
        mode: i8,
    },
    Produce {
        x: i16,
        z: i16,
        item: usize,
        quantity: u16,
        person: Option<usize>,
    },
    AssignProduction {
        x: i16,
        z: i16,
        person: Option<usize>,
    },
    PauseProduction {
        x: i16,
        z: i16,
        paused: bool,
    },
    CancelProduction {
        x: i16,
        z: i16,
    },
    Recall {
        person: usize,
    },
    JobPriority {
        person: usize,
        skill: usize,
        level: u8,
    },
    Collection {
        item: usize,
        rule: Collection,
    },
    Preference {
        person: usize,
        skill: usize,
    },
    Shift {
        person: usize,
        shift: u8,
    },
    Teach {
        person: usize,
        mentor: Option<usize>,
    },
    Learn {
        person: usize,
        skill: usize,
        branch: u8,
    },
    Equip {
        person: usize,
        gear: u32,
    },
    Priority {
        x: i16,
        z: i16,
        priority: u8,
    },
    Build {
        kind: usize,
        x: i16,
        z: i16,
    },
    BuildTurned {
        kind: usize,
        x: i16,
        z: i16,
    },
    Refit {
        kind: usize,
        x: i16,
        z: i16,
        mode: Alter,
        to: Option<(i16, i16)>,
        #[serde(default)]
        turned: bool,
    },
    Staff {
        x: i16,
        z: i16,
        person: Option<usize>,
    },
    CancelBuild {
        x: i16,
        z: i16,
    },
    Research {
        tech: usize,
    },
    RecruitCastaway {
        id: u32,
    },
    DismissCastaway {
        id: u32,
    },
    Restart,
}
#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Game {
    pub ticks: u32,
    pub stock: Stock,
    pub people: Vec<Person>,
    #[serde(default)]
    pub extra: [u16; ITEMS - 6],
    #[serde(default)]
    pub production: Vec<Production>,
    #[serde(default)]
    pub scoops: Vec<Scoop>,
    #[serde(default)]
    pub gear: Vec<Gear>,
    #[serde(default)]
    pub objects: Vec<Float>,
    #[serde(default)]
    pub serial: u32,
    #[serde(default)]
    pub drift_seed: u32,
    #[serde(default)]
    pub drops: Vec<(i16, i16, Goods)>,
    /// Extra floors and production facilities as (type, x, z).
    pub buildings: Vec<(usize, i16, i16)>,
    #[serde(default)]
    pub sites: Vec<Site>,
    #[serde(default)]
    pub turned: Vec<(i16, i16)>,
    #[serde(default)]
    pub racks: Vec<(i16, i16)>,
    pub tech: [bool; 3],
    pub zone: usize,
    #[serde(default)]
    pub voyage: Voyage,
    pub drift: [u32; 12],
    #[serde(default)]
    pub collection: [Collection; ITEMS],
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub castaway: Option<Castaway>,
    #[serde(default)]
    pub castaway_next: u32,
    #[serde(default)]
    pub castaway_serial: u32,
    #[serde(default)]
    pub castaway_pity: u8,
    pub collected: u32,
    pub log: Vec<String>,
}
impl Default for Game {
    fn default() -> Self {
        let intro = "Mưa cuối cùng đã tạnh. Ba người sống sót ghép những mảnh gỗ của căn nhà cuối cùng thành một chiếc bè. Không còn đất liền trong tầm mắt.";
        Self {
            ticks: 0,
            stock: [8, 3, 1, 18, 25, 0],
            people: (0..3).map(Person::new).collect(),
            extra: [0; ITEMS - 6],
            production: vec![],
            scoops: vec![],
            gear: vec![],
            objects: salvage::initial(),
            serial: 12,
            drift_seed: 0,
            drops: vec![],
            buildings: vec![(
                catalog::STORAGE,
                catalog::STARTER_STORAGE.0,
                catalog::STARTER_STORAGE.1,
            )],
            sites: vec![],
            turned: vec![],
            racks: vec![],
            tech: [false; 3],
            zone: 0,
            voyage: Voyage::default(),
            drift: [0; 12],
            collection: [Collection::Auto; ITEMS],
            castaway: None,
            castaway_next: 0,
            castaway_serial: 0,
            castaway_pity: 0,
            collected: 0,
            log: vec![intro.into()],
        }
    }
}
impl Game {
    // Frozen pre-v3 prices: completed legacy stations had no recipe snapshot.
    // Keep their floor. Unfinished stations return only what was actually paid.
    fn retire_stations(&mut self) {
        const PRICES: [Stock; 3] = [[6, 2, 3, 0, 0, 0], [5, 3, 1, 0, 0, 0], [8, 2, 4, 0, 0, 0]];
        let mut refund = [0u16; ITEMS];
        let mut add = |items: &[u16]| {
            for (n, v) in refund.iter_mut().zip(items) {
                *n += v
            }
        };
        self.buildings.retain(|&(kind, _, _)| {
            if (1..=3).contains(&kind) {
                add(&PRICES[kind - 1]);
                false
            } else {
                true
            }
        });
        self.sites.retain(|site| {
            if (1..=3).contains(&site.kind) {
                add(&site.order.spent);
                false
            } else {
                true
            }
        });
        if refund.iter().any(|n| *n > 0) {
            self.drops.push((crew::STORE.0, crew::STORE.1, refund));
            self.restock();
            self.record("Đã tháo công trình thử nghiệm và thu hồi vật tư.");
        }
    }
    pub fn upgrade(&mut self, format: i64) -> Result<(), &'static str> {
        if !(3..=crew::MAX_CREW).contains(&self.people.len()) {
            return Err("Invalid crew");
        }
        if format == 4 {
            self.voyage.upgrade_v4();
        }
        if format < 3 {
            self.retire_stations()
        }
        if format < 3 && self.objects.is_empty() {
            self.objects = salvage::initial();
            self.serial = 12;
            self.extra = [0; ITEMS - 6];
            for (id, p) in self.people.iter_mut().enumerate() {
                let mut next = Person::new(id);
                next.health = p.health;
                next.hunger = p.hunger;
                next.thirst = p.thirst;
                next.job = if p.job == catalog::SALVAGE {
                    p.job
                } else {
                    next.job
                };
                next.legacy_progress = p.progress;
                if p.xp.len() < 4 {
                    return Err("Missing legacy skill data");
                }
                for k in 0..4 {
                    let l = (p.xp[k] / 5).min(5);
                    next.xp[k] = 10 * l * (l + 1)
                        + (p.xp[k] - l * 5).saturating_mul(4 * (l + 1)).min(1_000_000);
                }
                *p = next;
            }
            for s in &mut self.sites {
                s.assigned = s.worker;
                if let Some(i) = s.worker
                    && let Some(cell) = s.route.last()
                    && s.arrival <= self.ticks
                {
                    self.people.get_mut(i).ok_or("Invalid worker")?.pos = *cell;
                }
            }
        }
        // Stock, personal cargo and orders keep their counts by slot. Old loose
        // bottles still at sea become sealed cans without invalidating a claim.
        if format < 6 {
            for object in &mut self.objects {
                if object.goods[7] != 0 {
                    object.goods[7] = 0;
                    object.goods[2] = 1;
                }
            }
        }
        if self.collection.iter().any(|r| !r.valid()) || self.collection[7] != Collection::Auto {
            return Err("Invalid collection policy");
        }
        // New professions only append IDs. Grow existing profiles in memory.
        let crew_len = self.people.len();
        for person in &mut self.people {
            if !catalog::active(person.job)
                || person.shift > 2
                || person.target.is_some_and(|n| n >= 12)
                || person.priorities.iter().any(|&n| n > 3)
                || person.cold > 100
                || person.sleep_credit >= 10
                || person.injury > 100
                || person.rank > 4
                || person.trait_id > 11
                || person.look.is_some_and(|l| !l.valid())
                || person.mentor.is_some_and(|m| m >= crew_len || m == person.id)
                || person.trust.len() > crew_len
            {
                return Err("Invalid crew orders");
            }
            if person.trust.len() < crew_len {
                person.trust.resize(crew_len, 0);
            }
            if format < 7 || person.priorities.is_empty() {
                person.priorities = Person::initial_priorities(person.job);
            } else if person.priorities.len() < catalog::SKILLS {
                person.priorities.resize(catalog::SKILLS, 2);
            }
            if person.xp.len() < 5 || person.branches.len() < 5 {
                return Err("Missing skill data");
            }
            if person.xp.len() < catalog::SKILLS {
                person.xp.resize(catalog::SKILLS, 0)
            }
            if person.branches.len() < catalog::SKILLS {
                person.branches.resize(catalog::SKILLS, 0)
            }
        }
        if self
            .buildings
            .iter()
            .map(|&(_, x, z)| (x, z))
            .chain(self.sites.iter().map(|s| (s.x, s.z)))
            .any(|(x, z)| !catalog::in_bounds(x) || !catalog::in_bounds(z))
            || self.floor_cells().count() > catalog::MAX_TILES
        {
            return Err("Invalid raft footprint");
        }
        self.validate_scoops()?;
        self.people.sort_by_key(|p| p.id);
        if self
            .people
            .iter()
            .enumerate()
            .any(|(i, p)| p.id != i || !catalog::active(p.job))
            || self.objects.len() != 12
            || !self.voyage.valid(self.zone)
        {
            return Err("Invalid world");
        }
        // Ensure migrated saves include the starter 2x2 Tier-1 depot in the center
        // without stranding any survivor inside its 4 tiles.
        if !self
            .buildings
            .iter()
            .any(|&(k, _, _)| k == catalog::STORAGE)
        {
            let (sx, sz) = catalog::STARTER_STORAGE;
            self.buildings.insert(0, (catalog::STORAGE, sx, sz));
            for p in &mut self.people {
                if !p.swimming && catalog::covers((sx, sz), catalog::STORAGE, p.pos) {
                    p.pos = crew::HOME.get(p.id).copied().unwrap_or(crew::STORE);
                }
            }
        }
        // The ledger follows the roster rather than a constant crew size.
        for credit in self
            .sites
            .iter_mut()
            .map(|s| &mut s.order.credit)
            .chain(self.production.iter_mut().map(|o| &mut o.credit))
        {
            if credit.len() > self.people.len() {
                return Err("Unknown worker in order");
            }
            credit.resize(self.people.len(), 0);
        }
        if self
            .objects
            .iter()
            .any(|f| usize::from(f.parcel) > PARCELS.len())
        {
            return Err("Unknown parcel");
        }
        if let Some(c) = self.castaway.as_mut() {
            // Legacy DEV snapshots that rolled the retired lifeboat kind map cleanly to a makeshift raft.
            if c.kind == 2 {
                c.kind = 0;
            }
            if !c.valid() {
                return Err("Invalid castaway");
            }
        }
        self.validate_refits()?;
        self.clear_invalid_sleepers();
        self.validate_production()
    }
    fn record(&mut self, message: &str) {
        self.log.insert(
            0,
            format!("Ngày {} · {message}", 1 + (self.ticks + 160) / 480),
        );
        self.log.truncate(20)
    }
    pub fn ended(&self) -> bool {
        self.people.iter().all(|p| p.health == 0)
    }
    pub fn apply(&mut self, action: Action, rules: &Balance) -> Result<(), &'static str> {
        if matches!(action, Action::Restart) {
            *self = Self::default();
            return Ok(());
        }
        if self.ended() {
            return Err("Hành trình đã kết thúc");
        }
        match action {
            Action::Tick { steps } if (1..=12).contains(&steps) => {
                for _ in 0..steps {
                    self.tick(rules)
                }
            }
            Action::Target { slot, id, mode } => self.target(slot, id, mode)?,
            Action::Recall { person } => self.recall(person)?,
            Action::JobPriority {
                person,
                skill,
                level,
            } => self.set_priority(person, skill, level)?,
            Action::Collection { item, rule } => self.set_collection(item, rule, rules)?,
            Action::Preference { person, skill } if catalog::active(skill) => {
                let p = self.living(person)?;
                if p.priorities[p.job] == 3 {
                    p.priorities[p.job] = 2;
                }
                p.job = skill;
                p.priorities[skill] = 3;
            }
            Action::Shift { person, shift } if shift <= 2 => self.living(person)?.shift = shift,
            Action::Teach { person, mentor } => {
                if let Some(other) = mentor {
                    self.living(other)?;
                    if other == person || self.people[other].mentor == Some(person) {
                        return Err("Chọn người hướng dẫn khác");
                    }
                }
                self.living(person)?.mentor = mentor;
            }
            Action::Learn {
                person,
                skill,
                branch,
            } => self.living(person)?.learn(skill, branch)?,
            Action::Equip { .. } => return Err("Trang bị đang khóa"),
            Action::Priority { x, z, priority } if priority <= 2 => {
                let i = self.site_index(x, z)?;
                self.sites[i].priority = priority;
                if priority == 0
                    && let Some(old) = self.sites[i].worker
                {
                    self.release(old);
                }
            }
            Action::Produce {
                x,
                z,
                item,
                quantity,
                person,
            } => self.produce((x, z), item, quantity, person)?,
            Action::AssignProduction { x, z, person } => self.assign_production((x, z), person)?,
            Action::PauseProduction { x, z, paused } => self.pause_production((x, z), paused)?,
            Action::CancelProduction { x, z } => self.cancel_production((x, z))?,
            Action::Build { kind, x, z } => self.build(kind, x, z, false, rules)?,
            Action::BuildTurned { kind, x, z } => self.build(kind, x, z, true, rules)?,
            Action::Refit {
                kind,
                x,
                z,
                mode,
                to,
                turned,
            } => self.refit((kind, x, z), mode, to, turned, rules)?,
            Action::Staff { x, z, person } => self.staff(x, z, person)?,
            Action::CancelBuild { x, z } => self.cancel_build(x, z)?,
            Action::Research { tech } if tech == 2 && !self.tech[tech] => {
                pay(&mut self.stock, &rules.research[tech])?;
                self.tech[tech] = true;
                self.record(
                    "Giải mã tín hiệu lạ. Cơn mưa đến từ một vùng biển ngoài thế giới này.",
                );
            }
            Action::RecruitCastaway { id } => self.recruit_castaway(id, rules)?,
            Action::DismissCastaway { id } => self.dismiss_castaway(id)?,
            _ => return Err("Thao tác không hợp lệ"),
        }
        self.clear_invalid_sleepers();
        Ok(())
    }
}
