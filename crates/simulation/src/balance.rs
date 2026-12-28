use crate::Stock;
use serde::Deserialize;

#[derive(Clone, Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Balance {
    #[serde(deserialize_with = "read_build")]
    pub build: Vec<crate::Goods>,
    pub build_ticks: Vec<u16>,
    pub research: [Stock; 3],
    #[serde(deserialize_with = "read_drift")]
    pub(crate) drift_tables: [crate::Goods; crate::ZONES],
    pub(crate) respawn_ticks: u32,
    pub needs_interval: u32,
    pub(crate) work_speed: [u16; 4],
    #[serde(default = "default_castaway_interval")]
    pub(crate) castaway_interval: [u32; 2],
    #[serde(default = "default_castaway_weights")]
    pub(crate) castaway_weights: [u16; 4],
}

fn default_castaway_interval() -> [u32; 2] {
    [720, 1200]
}
fn default_castaway_weights() -> [u16; 4] {
    [52, 30, 14, 4]
}

fn read_build<'de, D: serde::Deserializer<'de>>(d: D) -> Result<Vec<crate::Goods>, D::Error> {
    Vec::<Vec<u16>>::deserialize(d)?
        .into_iter()
        .map(|mut row| {
            if matches!(row.len(), 6 | 15 | 18) {
                row.resize(crate::ITEMS, 0);
            }
            row.try_into()
                .map_err(|_| serde::de::Error::custom("invalid bill width"))
        })
        .collect()
}

fn read_drift<'de, D: serde::Deserializer<'de>>(
    d: D,
) -> Result<[crate::Goods; crate::ZONES], D::Error> {
    let rows = <[Vec<u16>; crate::ZONES]>::deserialize(d)?;
    if rows
        .iter()
        .any(|r| !matches!(r.len(), 12 | 18) && r.len() != crate::ITEMS)
    {
        return Err(serde::de::Error::custom("invalid drift width"));
    }
    Ok(rows.map(|r| {
        let mut row = [0; crate::ITEMS];
        row[..r.len()].copy_from_slice(&r);
        row
    }))
}
impl Balance {
    pub fn load(overrides: &str) -> Result<Self, Box<dyn std::error::Error + Send + Sync>> {
        let mut config: toml::Table =
            toml::from_str(include_str!("../../../config/balance/default.toml"))?;
        let mut local = toml::from_str::<toml::Table>(overrides)?;
        // Older private balance files may still have the retired travel fee.
        local.remove("travel");
        for field in ["build", "build_ticks"] {
            if let Some(rows) = local.get_mut(field).and_then(toml::Value::as_array_mut)
                && matches!(rows.len(), 5 | 7 | 10 | 11)
                && let Some(defaults) = config[field].as_array()
            {
                rows.extend_from_slice(&defaults[rows.len()..]);
            }
        }
        config.extend(local);
        let result: Self = config.try_into()?;
        if result.drift_tables.iter().any(|row| {
            row.iter().map(|&v| u32::from(v)).sum::<u32>() != 100
                || row[7] != 0
                || row[12..=15].iter().any(|&n| n != 0)
                || row[..6].contains(&0)
        }) || !(1..=4800).contains(&result.respawn_ticks)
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
                .flatten()
                .chain(result.research.iter().flatten())
                .any(|&n| n > 99)
            || result.castaway_interval[0] < 60
            || result.castaway_interval[1] < result.castaway_interval[0]
            || result.castaway_interval[1] > 9600
            || result.castaway_weights.iter().map(|&w| u32::from(w)).sum::<u32>() != 100
        {
            return Err("Balance outside allowed bounds".into());
        }
        Ok(result)
    }
}
