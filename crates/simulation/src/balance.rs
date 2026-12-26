use crate::Stock;
use serde::Deserialize;

#[derive(Clone, Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Balance {
    pub build: Vec<Stock>,
    pub(crate) build_ticks: Vec<u16>,
    pub research: [Stock; 3],
    pub(crate) loot: [Stock; 4],
    pub(crate) respawn_ticks: u32,
    pub(crate) needs_interval: u32,
    pub(crate) work_speed: [u16; 4],
}

impl Balance {
    pub fn load(overrides: &str) -> Result<Self, Box<dyn std::error::Error + Send + Sync>> {
        let mut config: toml::Table =
            toml::from_str(include_str!("../../../config/balance/default.toml"))?;
        let mut local = toml::from_str::<toml::Table>(overrides)?;
        // Older private balance files may still have the retired travel fee.
        local.remove("travel");
        config.extend(local);
        let result: Self = config.try_into()?;
        if !(1..=4800).contains(&result.respawn_ticks)
            || !(1..=4800).contains(&result.needs_interval)
            || result.build_ticks.len() != result.build.len()
            || crate::BUILDABLE
                .iter()
                .any(|&kind| kind >= result.build.len())
            || result.build_ticks.iter().any(|n| !(10..=4800).contains(n))
            || result.work_speed.iter().any(|n| !(1..=20).contains(n))
            || result
                .build
                .iter()
                .chain(&result.research)
                .chain(&result.loot)
                .flatten()
                .any(|&n| n > 99)
        {
            return Err("Balance outside allowed bounds".into());
        }
        Ok(result)
    }
}
