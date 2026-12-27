//! A parcel is a sea encounter, never an item. Save the rolled contents on Float.
use crate::{Float, Game, Goods, Person};
use serde::Serialize;

#[derive(Serialize)]
pub struct Parcel {
    pub name: &'static str,
    pub pool: &'static [usize],
    pub kinds: usize,
    pub extra: u16,
}
pub const PARCELS: &[Parcel] = &[
    Parcel {
        name: "Hộp cứu sinh",
        pool: &[3, 4, 1],
        kinds: 2,
        extra: 1,
    },
    Parcel {
        name: "Hòm tiếp tế",
        pool: &[0, 1, 2, 3, 4],
        kinds: 3,
        extra: 2,
    },
    Parcel {
        name: "Kiện tàu buôn",
        pool: &[0, 1, 2, 3, 4, 5],
        kinds: 4,
        extra: 3,
    },
    Parcel {
        name: "Hòm ngư cụ",
        pool: &[18, 19, 20, 1, 10],
        kinds: 3,
        extra: 2,
    },
];
impl Float {
    pub(crate) fn parcel_kind(id: u32, salt: u32) -> u8 {
        if id <= 24 {
            return 0;
        }
        let ticket = super::salvage::shuffled_ticket(id - 25, salt ^ 0x778d34bc);
        match ticket {
            0..=3 => 1,
            4..=5 => 2,
            6 => 3,
            7..=8 => 4,
            _ => 0,
        }
    }
    pub(crate) fn roll_parcel(&mut self, salt: u32) -> bool {
        self.parcel = Self::parcel_kind(self.id, salt);
        if self.parcel == 0 {
            return false;
        }
        let spec = &PARCELS[usize::from(self.parcel) - 1];
        let mut seed = (self.id.wrapping_mul(0xa511e9b3) ^ salt).max(1);
        let mut pick = |len: usize| {
            seed ^= seed << 13;
            seed ^= seed >> 17;
            seed ^= seed << 5;
            ((u64::from(seed) * len as u64) >> 32) as usize
        };
        let mut pool = spec.pool.to_vec();
        for i in 0..spec.kinds {
            let j = i + pick(pool.len() - i);
            pool.swap(i, j);
            self.goods[pool[i]] = 1;
        }
        for _ in 0..pick(usize::from(spec.extra) + 1) {
            self.goods[pool[pick(spec.kinds)]] += 1;
        }
        true
    }
}
impl Game {
    // Reserve exactly one reachable unit. A blocked item never strands its neighbours.
    pub(crate) fn pickup(
        &self,
        p: &Person,
        f: &Float,
        pending: &Goods,
        held: &Goods,
    ) -> Option<usize> {
        f.goods
            .iter()
            .enumerate()
            .filter(|&(_, v)| *v != 0)
            .filter_map(|(k, _)| {
                let count = self
                    .qty(k)
                    .saturating_add(pending[k])
                    .saturating_add(held[k])
                    .saturating_add(self.netted(k));
                let rule = self.collection[k];
                if !rule.allows(count) || !p.can_add(k) || self.room_in(k, pending, held) == 0 {
                    return None;
                }
                let essential = matches!(k, 3 | 4);
                Some((
                    (
                        essential && count < 4,
                        rule.urgent(count),
                        essential && count < 12,
                        std::cmp::Reverse(count),
                    ),
                    k,
                ))
            })
            .max_by_key(|v| v.0)
            .map(|v| v.1)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Balance, Collection};
    #[test]
    fn last_slot_accepts_only_water_and_respects_stop_even_in_a_parcel() {
        let mut g = Game {
            stock: [47 * 99, 1, 1, 0, 0, 0],
            ..Default::default()
        };
        let f = &mut g.objects[0];
        f.parcel = 2;
        f.goods.fill(0);
        f.goods[0] = 1;
        f.goods[3] = 1;
        f.goods[4] = 1;
        let choice = |g: &Game| {
            g.pickup(
                &g.people[0],
                &g.objects[0],
                &[0; crate::ITEMS],
                &g.reserved_outputs(),
            )
        };
        assert_eq!(choice(&g), Some(4));
        g.collection[4] = Collection::Stop;
        assert_eq!(choice(&g), None);
        g.stock[0] -= 99;
        assert_eq!(choice(&g), Some(3));
    }

    #[test]
    fn sealed_parcels_vary_and_survive_partial_pickup() {
        let rules = Balance::load("").unwrap();
        let mut g = Game::default();
        let mut seen = [0; 4];
        for id in 25..125 {
            let f = &mut g.objects[0];
            f.id = id;
            f.goods.fill(0);
            if f.roll_parcel(191) {
                let key = usize::from(f.parcel) - 1;
                seen[key] += 1;
                let spec = &PARCELS[key];
                assert_eq!(f.goods.iter().filter(|&&n| n > 0).count(), spec.kinds);
                assert!(f.goods.iter().sum::<u16>() <= spec.kinds as u16 + spec.extra);
            }
        }
        assert_eq!(seen, [4, 2, 1, 2]);
        g.drift.fill(500);
        g.drift[0] = 0;
        let f = &mut g.objects[0];
        f.parcel = 2;
        f.goods.fill(0);
        f.goods[0] = 1;
        f.goods[1] = 2;
        f.z = 299;
        f.x = 0;
        f.speed = 30;
        g.collection[0] = Collection::Stop;
        g.people[0].target = Some(0);
        g.people[0].pos = (0, 2);
        assert_eq!(g.incoming(true).iter().sum::<u16>(), 1);
        g.salvage(0, 0, &rules);
        assert_eq!(g.people[0].cargo[1], 1);
        assert_eq!(g.objects[0].goods[1], 1);
        assert_eq!(g.objects[0].goods[0], 1);
        assert_eq!(g.drift[0], 0);
        g.release(0);
        let saved = serde_json::to_string(&g).unwrap();
        let mut next: Game = serde_json::from_str(&saved).unwrap();
        next.upgrade(9).unwrap();
        next.prepare(&rules);
        assert_eq!(next.objects[0].goods, g.objects[0].goods);
        assert_eq!(next.objects[0].parcel, 2);
    }
}
