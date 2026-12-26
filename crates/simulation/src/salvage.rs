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
pub fn initial() -> Vec<Float> {
    (0..12)
        .map(|i| Float {
            id: i + 1,
            x: ((i * 173 + 520) % 1300) as i16 - 650,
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
            let min = edge[slot % 2] * 100 + 85;
            if (moving && f.x > 800) || f.goods == [0; 12] {
                if f.x > 800 {
                    for p in &mut self.people {
                        if p.target == Some(slot) {
                            p.target = None;
                            p.returning = true
                        }
                    }
                    f.x = -790;
                    f.goods = [0; 12];
                }
                self.serial += 1;
                f.id = self.serial;
                f.priority = 0;
                let seed = f.id.wrapping_mul(2654435761).rotate_left(13);
                f.equipment = None;
                f.goods[..6].copy_from_slice(&rules.loot[slot % 4]);
                if self.zone != 0 {
                    f.goods[if self.zone == 1 { 0 } else { 2 }] += 2
                }
                if slot % 4 == 2 {
                    f.goods[9] += 2
                }
                if slot % 4 == 1 {
                    f.goods[5] += 1;
                    f.goods[10] += 1;
                    f.goods[3] += 1
                }
                if slot % 4 == 3 {
                    f.goods[7] += 1;
                    f.goods[4] += 1
                }
                f.z = sign
                    * (min
                        + if slot >= 8 {
                            0
                        } else {
                            60 + (seed % 144) as i16
                        });
                f.speed = 5 + (f.id % 5) as i16;
            }
            if moving {
                f.x += f.speed;
            }
            f.z = sign * f.z.abs().max(min);
        }
    }
    // A safe boarding point on the outer edge. Water coordinates are centimetres.
    fn shore(&self, z: i16, x: i16) -> Cell {
        let mut best = (((x + 50).div_euclid(100)).clamp(-2, 2), 2 * z.signum());
        for &(k, bx, bz) in &self.buildings {
            if k == 0
                && (bz * z.signum() > best.1.abs()
                    || (bz == best.1 && (bx * 100 - x).abs() < (best.0 * 100 - x).abs()))
            {
                best = (bx, bz)
            }
        }
        best
    }
    pub(crate) fn plan_salvage(&self, i: usize) -> Option<(usize, i32)> {
        let p = &self.people[i];
        if p.recall_until > self.ticks || p.stamina < 40 || p.full() || p.haul.is_some() {
            return None;
        }
        let others = self
            .people
            .iter()
            .filter(|q| q.health > 0 && (q.swimming || q.target.is_some()))
            .count();
        let can_swim = others + 1 < self.people.iter().filter(|q| q.health > 0).count();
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
                let edge = self.shore(f.z, f.x + 40);
                let d = distance((edge.0 * 100, edge.1 * 100), (f.x + 40, f.z));
                let reach = 125;
                if d > 330 || d > reach && (!can_swim || p.stamina < 45 + d as u16 / 9) {
                    return None;
                }
                let mut score = 0;
                for (k, &a) in f.goods.iter().enumerate() {
                    if a == 0 || self.qty(k) + p.cargo[k] >= self.capacity() {
                        continue;
                    }
                    if !p.can_add(k) {
                        continue;
                    }
                    score += if (k == 3 || k == 4) && self.stock[k] < 12 {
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
                }
                if score == 0 {
                    return None;
                }
                score += 400 * i32::from(f.priority) + i32::from(p.rate(0)) / 4 - i32::from(d) / 10;
                Some((slot, score))
            })
            .max_by_key(|&(_, score)| score)
    }
    pub(crate) fn beach(&mut self, i: usize) {
        let (x, z) = self.people[i].water;
        let edge = self.shore(z, x);
        let dest = (edge.0 * 100, edge.1 * 100);
        let p = &mut self.people[i];
        p.water = swim(
            p.water,
            dest,
            if matches!(p.branches[0], 2 | 4) {
                52
            } else if p.full() {
                30
            } else {
                42
            } + (p.rate(0) / 10) as i16,
        );
        p.stamina = p
            .stamina
            .saturating_sub(if p.branches[0] == 5 { 1 } else { 2 });
        p.reason = "Bơi về bè".into();
        if p.water == dest {
            p.pos = edge;
            p.swimming = false;
            p.reason = "Leo lên bè".into();
        }
    }
    pub(crate) fn salvage(&mut self, i: usize, slot: usize, rules: &Balance) {
        let f = &self.objects[slot];
        let dest = (f.x, f.z);
        let edge = self.shore(f.z, f.x + 30);
        let p = &mut self.people[i];
        if f.priority < 0 || self.drift[slot] > self.ticks || p.stamina < 29 || f.x > 740 {
            p.target = None;
            p.returning = true;
            return;
        }
        if !p.swimming && p.pos != edge {
            self.walk(i, (edge.0, edge.1 + edge.1.signum()), "Ra mạn đón đồ");
            return;
        }
        let p = &mut self.people[i];
        let start = if p.swimming {
            p.water
        } else {
            (edge.0 * 100, edge.1 * 100)
        };
        let d = distance(start, dest);
        let reach = if p.swimming { 55 } else { 125 };
        if d > reach {
            if !p.swimming && (d > 370 || self.people.iter().filter(|q| q.health > 0).count() == 1)
            {
                self.people[i].target = None;
                self.people[i].returning = true;
                return;
            }
            let p = &mut self.people[i];
            p.swimming = true;
            p.water = swim(
                start,
                (dest.0 + 10, dest.1),
                (48 + (p.rate(0) / 10) as i16) * rules.work_speed[0] as i16,
            );
            p.stamina = p.stamina.saturating_sub(match p.branches[0] {
                5 => 1,
                3 => 2,
                _ if i == 1 => 2,
                _ => 3,
            });
            p.reason = "Bơi đón kiện".into();
            return;
        }
        let mut picked = false;
        // Take essentials before bulk materials or spare packaging.
        for k in [3, 4, 5, 0, 1, 2, 6, 7, 8, 9, 10, 11] {
            let max = self.capacity().saturating_sub(self.qty(k));
            let p = &mut self.people[i];
            let f = &mut self.objects[slot];
            while f.goods[k] > 0 && p.cargo[k] < max && p.can_add(k) {
                p.cargo[k] += 1;
                f.goods[k] -= 1;
                picked = true;
            }
        }
        if picked {
            self.people[i].packages += 1;
            if self.objects[slot].goods == [0; 12] {
                self.drift[slot] = self.ticks + rules.respawn_ticks;
                self.objects[slot].x = -780;
            }
        }
        let p = &mut self.people[i];
        p.reason = "Thu vật tư".into();
        p.target = None;
        p.returning =
            !picked || p.full() || p.swimming || self.sites.iter().any(|s| s.priority > 0);
        self.objects[slot].priority = 0;
    }
}
