use crate::{Balance, Game, crew::Cell};
use serde::{Deserialize, Serialize};
#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Float {
    pub id: u32,
    pub x: i16,
    pub z: i16,
    pub speed: i16,
    pub equipment: Option<usize>,
    pub priority: i8,
    pub goods: [u16; 12],
}
const NET_LIMIT: u16 = 3;
const LANDING: i16 = 105; // centimetres from tile centre, beyond the lashed floats
const BANK_REACH: i16 = 110;
const FIRST: [usize; 12] = [0, 1, 4, 3, 2, 5, 9, 10, 0, 4, 1, 3];

impl Balance {
    /// Use the same weights in the regional field guide and the spawn roll.
    pub fn drift_items(&self, zone: usize) -> Vec<usize> {
        self.drift_weights(zone)
            .into_iter()
            .enumerate()
            .filter_map(|(item, weight)| (weight > 0).then_some(item))
            .collect()
    }

    fn drift_weights(&self, zone: usize) -> [u32; 12] {
        let mut weights = [0u32; 12];
        for row in self.loot {
            for (w, n) in weights.iter_mut().zip(row) {
                *w += u32::from(n);
            }
        }
        weights[7] = 1;
        weights[9] = 2;
        weights[10] = 2;
        match zone {
            1 => weights[0] += 5,
            2 => weights[2] += 5,
            3 => {
                weights[9] += 3;
                weights[1] += 2;
            }
            4 => {
                weights[3] += 3;
                weights[5] += 2;
            }
            _ => {}
        }
        weights
    }
}

// Resolve a single visible object, including the regional bias, before anyone claims it.
fn material(rules: &Balance, zone: usize, slot: usize, id: u32) -> usize {
    if id <= 24 && zone == 0 {
        return FIRST[slot];
    }
    let weights = rules.drift_weights(zone);
    let mut r = id.wrapping_mul(2654435761).rotate_left(13) % weights.iter().sum::<u32>();
    for (i, w) in weights.into_iter().enumerate() {
        if r < w {
            return i;
        }
        r -= w;
    }
    unreachable!()
}
pub fn initial() -> Vec<Float> {
    (0..12)
        .map(|i| Float {
            id: i + 1,
            x: [
                -150, -65, -45, 35, 140, 155, -400, -370, -255, -235, 295, 275,
            ][i as usize],
            z: (315 + (i % 3) as i16 * 72) * if i % 2 == 0 { 1 } else { -1 },
            speed: 5 + (i % 4) as i16,
            priority: 0,
            equipment: None,
            goods: [0; 12],
        })
        .collect()
}
fn distance(a: Cell, b: Cell) -> i16 {
    f32::from(a.0 - b.0).hypot(f32::from(a.1 - b.1)).ceil() as i16
}
fn swim(a: Cell, b: Cell, step: i16) -> Cell {
    let d = distance(a, b);
    if d <= step {
        return b;
    }
    let move_by = |v: i16| (i32::from(v) * i32::from(step) / i32::from(d)) as i16;
    (a.0 + move_by(b.0 - a.0), a.1 + move_by(b.1 - a.1))
}
impl Game {
    pub(crate) fn target(&mut self, slot: usize, id: u32, mode: i8) -> Result<(), &'static str> {
        if self.drift.get(slot).is_none_or(|&ready| ready > self.ticks) {
            return Err("Vật đã trôi qua");
        }
        let f = self
            .objects
            .get_mut(slot)
            .filter(|f| f.id == id && (-1..=1).contains(&mode))
            .ok_or("Vật đã trôi qua")?;
        f.priority = mode;
        if mode < 0 {
            for p in &mut self.people {
                if p.target == Some(slot) {
                    p.target = None;
                    p.returning = true
                }
            }
        }
        Ok(())
    }
    pub fn prepare(&mut self, rules: &Balance) {
        self.move_floats(rules, false)
    }
    pub(crate) fn tide(&mut self, rules: &Balance) {
        self.move_floats(rules, true)
    }
    fn move_floats(&mut self, rules: &Balance, moving: bool) {
        let mut edge = [2, 2];
        for &(k, _, z) in &self.buildings {
            if k == 0 {
                let side = usize::from(z < 0);
                edge[side] = edge[side].max(z.abs())
            }
        }
        for (slot, f) in self.objects.iter_mut().enumerate() {
            if self.drift[slot] > self.ticks {
                continue;
            }
            let sign = if slot % 2 == 0 { 1 } else { -1 };
            let min = edge[slot % 2] * 100 + 96;
            // A pre-net save may still show an unclaimed mixed crate. Keep its
            // identity, priority and one visible resource. Never edit owned cargo.
            if f.goods.iter().map(|&v| u32::from(v)).sum::<u32>() > 1 {
                let k = f.goods.iter().position(|&n| n > 0).unwrap();
                f.goods = [0; 12];
                f.goods[k] = 1;
            }
            if (moving && f.x > 800) || f.goods == [0; 12] {
                let first = f.id <= 12;
                if f.x > 800 {
                    for p in &mut self.people {
                        if p.target == Some(slot) {
                            p.target = None;
                            p.returning = true;
                        }
                    }
                }
                self.serial += 1;
                f.id = self.serial;
                f.priority = 0;
                let seed = f.id.wrapping_mul(2654435761).rotate_left(13);
                f.equipment = None;
                f.goods = [0; 12];
                f.goods[material(rules, self.zone, slot, f.id)] = 1;
                if !first {
                    f.x = -440 - (seed % 155) as i16;
                }
                f.z = sign
                    * (min
                        + if slot >= 8 {
                            0
                        } else if first {
                            [70, 105, 129, 64, 85, 143, 160, 55][slot]
                        } else {
                            54 + ((seed >> 8) % 108) as i16
                        });
                f.speed = 5 + (f.id % 5) as i16;
            }
            if moving {
                f.x += f.speed;
            }
            f.z = sign * f.z.abs().max(min);
        }
    }
    // The outer water lane is clear even when the deck has fingers or bays.
    fn bank(&self, side: i16) -> i16 {
        self.buildings
            .iter()
            .filter(|&&(k, _, _)| k == 0)
            .map(|&(_, _, z)| z * side)
            .max()
            .unwrap_or(2)
            .max(2)
    }
    fn shore(&self, z: i16, x: i16) -> Cell {
        let sign = z.signum();
        let outer = self.bank(sign);
        (-5..=5)
            .filter_map(|bx| {
                let bz = (2..=outer).rev().find(|&row| self.floor(bx, row * sign))? * sign;
                let penalty = if self.occupied((bx, bz)) {
                    2000
                } else if self.occupied((bx, bz + sign)) {
                    750
                } else {
                    0
                };
                Some((
                    (bx, bz),
                    penalty + (bx * 100 - x).abs() + (outer - bz.abs()) * 140,
                ))
            })
            .min_by_key(|&(_, d)| d)
            .unwrap()
            .0
    }

    pub(crate) fn plan_salvage(&self, i: usize) -> Option<(usize, i32)> {
        let p = &self.people[i];
        if p.recall_until > self.ticks
            || p.stamina < 40
            || p.full()
            || p.haul.is_some()
            || p.packages >= NET_LIMIT
        {
            return None;
        }
        let can_swim = self
            .people
            .iter()
            .any(|q| q.id != i && q.health > 0 && !q.swimming);
        self.objects
            .iter()
            .enumerate()
            .filter_map(|(slot, f)| {
                if f.priority < 0
                    || self.drift[slot] > self.ticks
                    || self.people.iter().any(|q| q.target == Some(slot))
                {
                    return None;
                }
                let k = f.goods.iter().position(|&v| v > 0)?;
                if !p.can_add(k) || self.room_for_after(k, &p.cargo) == 0 {
                    return None;
                }
                let d = if p.swimming {
                    let d = distance(p.water, (f.x, f.z));
                    if p.water.1.signum() != f.z.signum()
                        || d > 185
                        || f.x > 405
                        || p.stamina < 47 + d as u16 / 10
                    {
                        return None;
                    }
                    d
                } else {
                    let edge = self.shore(f.z, f.x + 25);
                    let d = distance((edge.0 * 100, edge.1 * 100), (f.x + 25, f.z));
                    if d > 335 || d > BANK_REACH && (!can_swim || p.stamina < 45 + d as u16 / 9) {
                        return None;
                    }
                    if p.has_cargo() && ((p.pos.0 - edge.0).abs() + (p.pos.1 - edge.1).abs() > 2) {
                        return None;
                    }
                    d
                };
                let need = if (k == 3 || k == 4) && self.stock[k] < 12 {
                    300
                } else if k < 6
                    && self
                        .sites
                        .iter()
                        .any(|s| s.priority > 0 && s.order.remaining()[k] > self.stock[k])
                {
                    220
                } else {
                    10
                };
                Some((
                    slot,
                    need + 400 * i32::from(f.priority) + i32::from(p.rate(0)) / 4
                        - i32::from(d) / 10,
                ))
            })
            .max_by_key(|&(_, score)| score)
    }

    pub(crate) fn beach(&mut self, i: usize) {
        let (x, z) = self.people[i].water;
        let edge = self.shore(z, x);
        let face = z.signum();
        let landing = (edge.0 * 100, edge.1 * 100 + face * LANDING);
        let lane = self.bank(face) * 100 + LANDING;
        let p = &mut self.people[i];
        if p.water == landing {
            p.pos = edge;
            p.swimming = false;
            p.reason = "Leo lên bè".into();
            return;
        }
        let goal = if x != landing.0 && lane > landing.1.abs() {
            if z.abs() < lane {
                (x, face * lane)
            } else {
                (landing.0, face * lane)
            }
        } else {
            landing
        };
        let step = if matches!(p.branches[0], 2 | 4) {
            52
        } else if p.full() {
            30
        } else {
            42
        };
        p.water = swim(p.water, goal, step + (p.rate(0) / 10) as i16);
        p.stamina = p
            .stamina
            .saturating_sub(if p.branches[0] == 5 { 1 } else { 2 });
        p.reason = "Bơi về bè".into();
    }
    pub(crate) fn salvage(&mut self, i: usize, slot: usize, rules: &Balance) {
        let f = &self.objects[slot];
        let dest = (f.x, f.z);
        let side = f.z.signum();
        let edge = self.shore(f.z, f.x + 20);
        let lane = self.bank(side) * 100 + LANDING;
        let p = &self.people[i];
        if f.priority < 0
            || self.drift[slot] > self.ticks
            || p.stamina < 29
            || f.x > 740
            || p.packages >= NET_LIMIT
            || (p.swimming && p.water.1.signum() != side)
        {
            self.release(i);
            return;
        }
        if !p.swimming && p.pos != edge {
            // walk stops next to its goal. Step onto the actual launch tile
            // even if a neighbouring extension also borders the water cell.
            if self.walk(i, edge, "Ra mạn đón đồ") {
                self.people[i].pos = edge;
                self.people[i].reason = "Ra mạn đón đồ".into();
            }
            return;
        }
        let start = if p.swimming {
            p.water
        } else {
            (edge.0 * 100, edge.1 * 100)
        };
        let d = distance(start, dest);
        if !p.swimming && d > BANK_REACH {
            if d > 370
                || !self
                    .people
                    .iter()
                    .any(|q| q.id != i && q.health > 0 && !q.swimming)
            {
                self.release(i);
                return;
            }
            let p = &mut self.people[i];
            p.water = (start.0, start.1 + side * LANDING);
            p.swimming = true;
            p.reason = "Xuống nước".into();
            return;
        }
        if p.swimming && d > 65 {
            let p = &mut self.people[i];
            let target = if start.1.abs() < lane {
                (start.0, side * lane)
            } else {
                (dest.0 + 6, side * dest.1.abs().max(lane))
            };
            // Leave the last stretch for the net, even on accelerated DEV settings.
            let step =
                ((48 + (p.rate(0) / 10) as i16) * rules.work_speed[0] as i16).min((d - 47).max(1));
            p.water = swim(start, target, step);
            p.stamina = p.stamina.saturating_sub(match p.branches[0] {
                5 => 1,
                3 => 2,
                _ if i == 1 => 2,
                _ => 3,
            });
            p.reason = "Bơi đón vật tư".into();
            return;
        }
        let Some(k) = f.goods.iter().position(|&n| n > 0) else {
            self.release(i);
            return;
        };
        if !p.can_add(k) || self.room_for_after(k, &p.cargo) == 0 {
            self.release(i);
            return;
        }
        self.objects[slot].goods[k] = 0;
        self.objects[slot].priority = 0;
        self.drift[slot] = self.ticks + rules.respawn_ticks;
        let p = &mut self.people[i];
        p.cargo[k] += 1;
        p.packages += 1;
        p.reason = if p.swimming {
            "Vơ vào lưới"
        } else {
            "Vớt sát mạn"
        }
        .into();
        p.target = None;
        let urgent = k < 6
            && self
                .sites
                .iter()
                .any(|s| s.priority > 0 && s.order.remaining()[k] > self.stock[k]);
        let next = if urgent {
            None
        } else {
            self.plan_salvage(i).map(|a| a.0)
        };
        self.people[i].target = next;
        self.people[i].returning = next.is_none();
    }
}
