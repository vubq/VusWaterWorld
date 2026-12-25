//! Deterministic single-raft simulation. One tick is three in-game minutes.
use serde::{Deserialize, Serialize};

mod balance;
mod construction;
mod crew;
mod economy;
mod production;
mod salvage;

pub use balance::Balance;
pub use construction::Site;
pub use crew::Person;
pub use economy::Stock;
use economy::pay;

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum Action {
    Tick {
        steps: u8,
    },
    Collect {
        slot: usize,
    },
    Assign {
        person: usize,
        job: usize,
    },
    Build {
        kind: usize,
        x: i16,
        z: i16,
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
    Travel {
        zone: usize,
    },
    Restart,
}
#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Game {
    pub ticks: u32,
    pub stock: Stock,
    pub people: [Person; 3],
    /// Extra floors and production facilities as (type, x, z).
    pub buildings: Vec<(usize, i16, i16)>,
    #[serde(default)]
    pub sites: Vec<Site>,
    pub tech: [bool; 3],
    pub zone: usize,
    pub drift: [u32; 12],
    pub collected: u32,
    pub log: Vec<String>,
}
impl Default for Game {
    fn default() -> Self {
        let intro = "Mưa cuối cùng đã tạnh. Ba người sống sót ghép những mảnh gỗ của căn nhà cuối cùng thành một chiếc bè. Không còn đất liền trong tầm mắt.";
        Self {
            ticks: 0,
            stock: [18, 8, 5, 24, 30, 0],
            people: [Person::new(0), Person::new(1), Person::new(3)],
            buildings: vec![],
            sites: vec![],
            tech: [false; 3],
            zone: 0,
            drift: [0; 12],
            collected: 0,
            log: vec![intro.into()],
        }
    }
}
impl Game {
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
            Action::Collect { slot } => self.collect(slot, rules)?,
            Action::Assign { person, job } if job <= 4 => {
                let p = self
                    .people
                    .get_mut(person)
                    .filter(|p| p.health > 0)
                    .ok_or("Không thể phân công")?;
                for site in &mut self.sites {
                    if site.worker == Some(person) {
                        site.release();
                    }
                }
                if p.job != job {
                    p.job = job;
                    p.progress = 0
                }
            }
            Action::Build { kind, x, z } => self.build(kind, x, z, rules)?,
            Action::Staff { x, z, person } => self.staff(x, z, person)?,
            Action::CancelBuild { x, z } => self.cancel_build(x, z)?,
            Action::Research { tech } if tech < 3 && !self.tech[tech] => {
                pay(&mut self.stock, &rules.research[tech])?;
                self.tech[tech] = true;
                self.record(["Đã cải tiến hệ thống lọc nước.","Đã học kỹ thuật đan lưới đôi.","Giải mã tín hiệu lạ. Cơn mưa đến từ một vùng biển ngoài thế giới này. Đã mở hải trình mới."][tech]);
            }
            Action::Travel { zone } if zone < 3 && self.zone != zone && self.tech[2] => {
                pay(&mut self.stock, &rules.travel)?;
                self.zone = zone;
                self.record(["Trở lại Biển Lặng.", "Đã đến Rừng Chìm.", "Đã đến Eo Thép."][zone]);
            }
            _ => return Err("Thao tác không hợp lệ"),
        }
        Ok(())
    }
}
