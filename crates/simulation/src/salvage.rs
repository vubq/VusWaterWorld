use crate::{
    Balance, Game,
    crew::Cell,
    current::{Face, Hull, velocity},
};
use serde::{Deserialize, Serialize};
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Float {
    pub id: u32,
    pub x: i16,
    pub z: i16,
    pub speed: i16,
    pub equipment: Option<usize>,
    pub priority: i8,
    #[serde(default)]
    pub parcel: u8,
    pub goods: crate::Goods,
}
// Nominal scale for each object before adding current and wind.
fn drift_speed(id: u32) -> i16 {
    30 + (id % 5) as i16
}
const MISSED_DELAY: u32 = 6;
pub(crate) const NET_LIMIT: u16 = 3;
// Centimetres between centres. The longest rotating plank sweeps ~88 cm.
// Leave room for swell and a visible strip of water between neighbours.
const DRIFT_GAP: i32 = 110;
const LANDING: i16 = 105; // centimetres from tile centre, beyond the lashed floats
const BANK_REACH: i16 = 122; // Can lean out to a passing item at the rail.
// A few supplies drift off the wreck at the start. Only use ordinary materials.
const FIRST: [usize; 12] = [0, 1, 4, 3, 2, 6, 8, 10, 0, 4, 1, 3];

/// A render-only lead-in, never another inventory or a valid target.
#[derive(Serialize, Debug, PartialEq)]
pub struct Approach {
    slot: usize,
    id: u32,
    item: Option<usize>,
    parcel: u8,
    x: i16,
    z: i16,
    dx: i16,
    dz: i16,
}

impl Game {
    pub fn approaches(&self, rules: &Balance) -> Vec<Approach> {
        // An object missed or taken next tick cannot re-enter before this
        // window ends. This fixes the future serials, including ties by slot.
        let horizon = self
            .ticks
            .saturating_add(MISSED_DELAY.min(rules.respawn_ticks));
        let mut due = [(0u32, 0usize); 12];
        let mut count = 0;
        for (slot, &at) in self.drift.iter().enumerate() {
            if at > self.ticks && at <= horizon {
                due[count] = (at, slot);
                count += 1;
            }
        }
        if count == 0 {
            return Vec::new();
        }
        due[..count].sort_unstable();
        let hull = Hull::new(self);
        let mut zone = self.zone;
        let mut voyage = self.voyage.clone();
        let mut time = self.ticks;
        let mut result = Vec::with_capacity(count);
        for (n, &(at, slot)) in due[..count].iter().enumerate() {
            while time < at {
                voyage.advance(&mut zone);
                time += 1;
            }
            let id = self.serial + n as u32 + 1;
            let mut f = self.objects[slot].clone();
            f.id = id;
            f.speed = drift_speed(id);
            f.goods.fill(0);
            f.parcel = Float::parcel_kind(id, self.drift_seed);
            let item = if f.parcel == 0 {
                let k = rules.material(zone, slot, id, self.drift_seed);
                f.goods[k] = 1;
                Some(k)
            } else {
                None
            };
            let (x, z) = hull.entry(&f, self.drift_seed, at);
            let (dx, dz) = velocity(&f, self.drift_seed, at, (x, z));
            result.push(Approach {
                slot,
                id,
                item,
                parcel: f.parcel,
                x,
                z,
                dx,
                dz,
            });
        }
        result
    }
}

impl Game {
    pub fn seed_currents(&mut self, seed: impl Fn() -> u32) {
        self.voyage.seed_once(&seed);
        if self.drift_seed == 0 {
            self.drift_seed = seed().max(1);
        }
    }
}

impl Balance {
    pub fn drift_items(&self, zone: usize) -> Vec<usize> {
        self.drift_tables[zone]
            .iter()
            .enumerate()
            .filter_map(|(item, &weight)| (weight > 0).then_some(item))
            .collect()
    }

    fn material(&self, zone: usize, slot: usize, id: u32, seed: u32) -> usize {
        let row = &self.drift_tables[zone];
        if id <= 24 && zone == 0 && row[FIRST[slot]] != 0 {
            return FIRST[slot];
        }
        let mut ticket = shuffled_ticket(id.saturating_sub(25), seed);
        for (item, &weight) in row.iter().enumerate() {
            if ticket < weight {
                return item;
            }
            ticket -= weight;
        }
        unreachable!("validated material table")
    }
}

// Shuffle each group of 100 consecutive spawns. Rebuild the requested prefix
// from the saved salt and ID, so reloads and batch sizes cannot reroll an item.
pub(crate) fn shuffled_ticket(index: u32, seed: u32) -> u16 {
    let mut state = (seed ^ (index / 100).wrapping_mul(0x9e3779b9)).max(1);
    let mut tickets: [u16; 100] = std::array::from_fn(|i| i as u16);
    let end = (index % 100) as usize;
    for i in 0..=end {
        state ^= state << 13;
        state ^= state >> 17;
        state ^= state << 5;
        let offset = (u64::from(state) * (100 - i) as u64) >> 32;
        tickets.swap(i, i + offset as usize);
    }
    tickets[end]
}

pub fn initial() -> Vec<Float> {
    (0..12)
        .map(|i| Float {
            id: i + 1,
            x: [
                -150, -65, -45, 35, 140, 155, -400, -370, -255, -235, 295, 275,
            ][i as usize],
            z: (315 + (i % 3) as i16 * 72) * if i % 2 == 0 { 1 } else { -1 },
            speed: drift_speed(i + 1),
            priority: 0,
            parcel: 0,
            equipment: None,
            goods: [0; crate::ITEMS],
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
        let hull = Hull::new(self);
        let mut order = [(false, std::cmp::Reverse(0i16), 0usize); 12];
        let mut count = 0;
        for (slot, f) in self.objects.iter_mut().enumerate() {
            if self.drift[slot] > self.ticks {
                continue;
            }
            let sign = if slot % 2 == 0 { 1 } else { -1 };
            let min = hull.edge(Face { end: false, sign }) * 100 + 96;
            // A pre-net save may still show an unclaimed mixed crate. Keep its
            // identity, priority and one visible resource. Never edit owned cargo.
            if f.parcel == 0 && f.goods.iter().map(|&v| u32::from(v)).sum::<u32>() > 1 {
                let k = f.goods.iter().position(|&n| n > 0).unwrap();
                f.goods = [0; crate::ITEMS];
                f.goods[k] = 1;
            }
            // Upgrade the old 5–9 cm/tick drift in place. Preserve the ID,
            // priority, contents and any existing claim when loading a save.
            if (5..=9).contains(&f.speed) {
                f.speed = drift_speed(f.id);
            }
            let spawn = f.goods == [0; crate::ITEMS];
            if spawn {
                let first = f.id <= 12;
                self.serial += 1;
                f.id = self.serial;
                f.priority = 0;

                f.equipment = None;
                f.goods = [0; crate::ITEMS];
                if !f.roll_parcel(self.drift_seed) {
                    f.goods[rules.material(self.zone, slot, f.id, self.drift_seed)] = 1;
                }
                f.speed = drift_speed(f.id);
                if first {
                    f.z = sign
                        * (min
                            + if slot >= 8 {
                                0
                            } else {
                                [70, 105, 129, 64, 85, 143, 160, 55][slot]
                            });
                } else {
                    (f.x, f.z) = hull.entry(f, self.drift_seed, self.ticks);
                }
            }
            if f.id <= 24 && f.z.abs() >= 290 {
                f.z = sign * f.z.abs().max(min);
            }
            order[count] = (spawn, std::cmp::Reverse(f.x), slot);
            count += 1;
        }
        // Move one centre at a time. Reserve the previous positions of the
        // remaining items too, so opposing streams cannot swap through each other.
        let mut active = [false; 12];
        for &(spawn, _, i) in &order[..count] {
            active[i] = !spawn;
        }
        order[..count].sort_unstable();
        let mut settled = [false; 12];
        for &(spawn, _, slot) in &order[..count] {
            let f = &self.objects[slot];
            let old = (f.x, f.z);
            let v = velocity(f, self.drift_seed, self.ticks, old);
            let proposed = if moving {
                hull.advance(old, v, f.id)
            } else {
                old
            };
            let valid = |p: Cell, all: bool| {
                if hull.gap(p) < 96 {
                    return false;
                }
                for (i, b) in self.objects.iter().enumerate() {
                    if i == slot || !active[i] || (!settled[i] && !all) {
                        continue;
                    }
                    let dx = i32::from(b.x) - i32::from(p.0);
                    let dz = i32::from(b.z) - i32::from(p.1);
                    if dx * dx + dz * dz < DRIFT_GAP * DRIFT_GAP {
                        return false;
                    }
                }
                true
            };
            let mut next = proposed;
            if !valid(next, !spawn && moving) {
                // On a glancing collision slide to either side. A crowded
                // object can wait for the leader but cannot displace its claim.
                let dx = proposed.0 - old.0;
                let dz = proposed.1 - old.1;
                let mut chosen = None;
                if moving && !spawn && f.id <= 24 {
                    chosen = (0..dx)
                        .rev()
                        .map(|step| (old.0 + step, old.1))
                        .find(|&p| valid(p, true));
                }
                for (forward, s) in [(2, 3), (2, -3), (0, 4), (0, -4), (-2, 3), (-2, -3)] {
                    if chosen.is_some() {
                        break;
                    }
                    let p = (
                        old.0 + (dx * forward - s * dz) / 4,
                        old.1 + (dz * forward + s * dx) / 4,
                    );
                    if moving && !spawn && valid(p, true) {
                        chosen = Some(p);
                        break;
                    }
                }
                if chosen.is_none() && moving && !spawn {
                    for n in (0..=8).rev() {
                        let p = (old.0 + dx * n / 9, old.1 + dz * n / 9);
                        if valid(p, true) {
                            chosen = Some(p);
                            break;
                        }
                    }
                }
                // Reconcile legacy overlaps or freshly added deck cells.
                next = chosen.unwrap_or_else(|| {
                    let p = hull.outside(old, 116);
                    for n in 0..=12 {
                        let r = n * 110;
                        for c in [
                            (p.0 - r, p.1),
                            (p.0 + r, p.1),
                            (p.0, p.1 - r),
                            (p.0, p.1 + r),
                        ] {
                            if valid(c, false) {
                                return c;
                            }
                        }
                    }
                    p
                });
            }
            if moving && !self.scoops.is_empty() && self.intercept(slot, next, rules.respawn_ticks)
            {
                active[slot] = false;
                continue;
            }
            let f = &mut self.objects[slot];
            (f.x, f.z) = next;
            settled[slot] = true;
            active[slot] = true;
            if moving && hull.passed(next, v) {
                active[slot] = false;
                // Claims and priority never keep a missed object afloat.
                // Retain its last position and velocity for the trailing wake.
                f.goods.fill(0);
                f.parcel = 0;
                f.priority = 0;
                f.equipment = None;
                self.drift[slot] = self.ticks + MISSED_DELAY;
                for p in &mut self.people {
                    if p.target == Some(slot) {
                        p.target = None;
                        p.returning = p.swimming || p.has_cargo();
                    }
                }
            }
        }
    }
    fn shore(&self, hull: Hull, face: Face, target: Cell) -> Cell {
        let x = face.axes(target).0;
        let outer = hull.edge(face);
        (-5..=5)
            .filter_map(|bx| {
                let row = (2..=outer).rev().find(|&row| {
                    let (a, b) = face.axes((bx, row * face.sign));
                    self.floor(a, b)
                })?;
                let edge = face.axes((bx, row * face.sign));
                let penalty = if self.occupied(edge) {
                    2000
                } else if self.occupied(face.offset(edge, 1)) {
                    750
                } else {
                    0
                };
                Some((edge, penalty + (bx * 100 - x).abs() + (outer - row) * 140))
            })
            .min_by_key(|&(_, d)| d)
            .unwrap()
            .0
    }

    pub(crate) fn plan_salvage(&self, i: usize) -> Option<(usize, i32)> {
        let p = &self.people[i];
        if p.priorities[crate::catalog::SALVAGE] == 0
            || p.off_shift(self.ticks)
            || p.recall_until > self.ticks
            || p.stamina < 40
            || p.full()
            || p.haul.is_some()
            || p.packages >= NET_LIMIT
        {
            return None;
        }
        let hull = Hull::new(self);
        let pending = self.incoming(true);
        let reserved = self.reserved_outputs();
        let mut busy = [false; 4];
        for other in &self.people {
            if let Some(slot) = other.target {
                let f = &self.objects[slot];
                busy[hull.face((f.x, f.z)).index()] = true;
            }
        }
        let can_swim = !p.unsafe_to_swim()
            && self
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
                let pos = (f.x, f.z);
                let face = hull.face(pos);
                let flow = velocity(f, self.drift_seed, self.ticks + 1, pos);
                let ahead = hull.advance(pos, flow, f.id);
                if hull.gap(pos) > 390 || (!p.returning && hull.passed(ahead, flow)) {
                    return None;
                }
                let k = self.pickup(p, f, &pending, &reserved)?;
                let count = self
                    .qty(k)
                    .saturating_add(pending[k])
                    .saturating_add(reserved[k]);
                let rule = self.collection[k];
                let (d, walk, start) = if p.swimming {
                    let d = distance(p.water, (f.x, f.z));
                    if self.swimmer_face(hull, p.water) != face
                        || d > if p.returning { 65 } else { 185 }
                        || p.stamina < 47 + d as u16 / 10
                    {
                        return None;
                    }
                    (d, 0, p.water)
                } else {
                    let edge = self.shore(hull, face, ahead);
                    let walk = (p.pos.0 - edge.0).abs() + (p.pos.1 - edge.1).abs();
                    let d = distance((edge.0 * 100, edge.1 * 100), ahead);
                    if d > 335
                        || d > BANK_REACH && (!can_swim || p.stamina < 45 + d as u16 / 9)
                        || p.has_cargo() && walk > 2
                    {
                        return None;
                    }
                    (d, walk, face.offset((edge.0 * 100, edge.1 * 100), LANDING))
                };
                if !self.scoops.is_empty()
                    && !p.swimming
                    && f.priority == 0
                    && self.due_at_net(f, hull)
                {
                    return None;
                }
                // Forecast the earliest reachable tick, including the walk,
                // launch and net reach. Do not send someone after a lost race.
                let swimming = p.swimming || d > BANK_REACH;
                let launch = 1 + walk + i16::from(!p.swimming && swimming);
                let pace = 48 + (p.rate(0) / 10) as i16;
                let mut end = pos;
                let mut eta = 0;
                if !p.returning {
                    for step in 1..=launch + 12 {
                        let v = velocity(f, self.drift_seed, self.ticks + step as u32, end);
                        end = hull.advance(end, v, f.id);
                        if hull.passed(end, v) {
                            return None;
                        }
                        if step >= launch
                            && (!swimming || distance(start, end) <= 65 + (step - launch) * pace)
                        {
                            eta = step;
                            break;
                        }
                    }
                    if eta == 0 {
                        return None;
                    }
                }
                let critical = k == 3 || k == 4;
                let need = if critical && count < 4 {
                    450
                } else if rule.urgent(count) {
                    360
                } else if critical && count < 12 && !matches!(rule, crate::Collection::Reserve(_)) {
                    320
                } else if self
                    .sites
                    .iter()
                    .any(|s| s.priority > 0 && s.order.remaining()[k] > count)
                {
                    235
                } else {
                    10
                };
                let expiring = if hull.gap(end) > hull.gap(pos) && eta <= 4 {
                    35
                } else {
                    0
                };
                let crowded = busy[face.index()] && !p.swimming;
                let curious = p.id == 2 && k == 5;
                Some((
                    slot,
                    need + 500 * i32::from(f.priority) + expiring + 25 * i32::from(curious)
                        - 45 * i32::from(crowded)
                        - 9 * i32::from(eta)
                        - i32::from(d) / 12,
                ))
            })
            .max_by_key(|&(_, score)| score)
    }

    // A recessed landing can cross the diagonal between two faces of the
    // envelope. Once aligned, stay in its clear channel right up to the deck.
    fn swimmer_face(&self, hull: Hull, water: Cell) -> Face {
        let nearest = hull.face(water);
        if hull.gap(water) >= LANDING {
            return nearest;
        }
        for end in [nearest.end, !nearest.end] {
            let sign = if end { water.0 } else { water.1 }.signum();
            let face = Face { end, sign };
            let (along, normal) = face.axes(water);
            if along % 100 == 0 && normal.abs() >= 200 + LANDING {
                let edge = self.shore(hull, face, water);
                if face.axes(edge).0 * 100 == along
                    && face.normal(edge) * 100 + LANDING <= normal.abs()
                {
                    return face;
                }
            }
        }
        nearest
    }
    pub(crate) fn beach(&mut self, i: usize) {
        let hull = Hull::new(self);
        let water = self.people[i].water;
        let face = self.swimmer_face(hull, water);
        let edge = self.shore(hull, face, water);
        let landing = face.offset((edge.0 * 100, edge.1 * 100), LANDING);
        let lane = hull.edge(face) * 100 + LANDING;
        let p = &mut self.people[i];
        if p.water == landing {
            p.pos = edge;
            p.swimming = false;
            p.reason = "Leo lên bè".into();
            return;
        }
        let (x, z) = face.axes(water);
        let (a, b) = face.axes(landing);
        let goal = if x != a && lane > b.abs() {
            if z.abs() < lane {
                face.axes((x, face.sign * lane))
            } else {
                face.axes((a, face.sign * lane))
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
        let hull = Hull::new(self);
        let face = hull.face(dest);
        let flow = velocity(f, self.drift_seed, self.ticks + 1, dest);
        let ahead = hull.advance(dest, flow, f.id);
        let edge = self.shore(hull, face, ahead);
        let lane = hull.edge(face) * 100 + LANDING;
        let p = &self.people[i];
        if f.priority < 0
            || self.drift[slot] > self.ticks
            || p.stamina < 29
            || p.packages >= NET_LIMIT
            || (p.swimming
                && self.swimmer_face(hull, p.water) != face
                && distance(p.water, dest) > 65)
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
            if p.unsafe_to_swim()
                || d > 370
                || hull.passed(ahead, flow)
                || !self
                    .people
                    .iter()
                    .any(|q| q.id != i && q.health > 0 && !q.swimming)
            {
                self.release(i);
                return;
            }
            let p = &mut self.people[i];
            p.water = face.offset(start, LANDING);
            p.swimming = true;
            p.reason = "Xuống nước".into();
            return;
        }
        if p.swimming && d > 65 {
            let p = &mut self.people[i];
            let step = (48 + (p.rate(0) / 10) as i16) * rules.work_speed[0] as i16;
            p.water = if face.normal(start) < lane {
                // Clear any deck extension before turning into the current.
                swim(
                    start,
                    face.axes((face.axes(start).0, face.sign * lane)),
                    step,
                )
            } else {
                // Leave the last stretch for the net at the next tick's position.
                let target = face.offset(ahead, (lane - face.normal(ahead)).max(0));
                let reach = (distance(start, target) - 47).max(1);
                swim(start, target, step.min(reach))
            };
            p.stamina = p.stamina.saturating_sub(match p.branches[0] {
                5 => 1,
                3 => 2,
                _ if i == 1 => 2,
                _ => 3,
            });
            p.reason = "Bơi đón vật tư".into();
            return;
        }
        let Some(k) = self.pickup(p, f, &self.incoming(false), &self.reserved_outputs()) else {
            self.release(i);
            return;
        };
        let parcel = f.parcel != 0;
        self.objects[slot].goods[k] -= 1;
        if self.objects[slot].goods.iter().all(|&n| n == 0) {
            self.objects[slot].parcel = 0;
            self.objects[slot].speed = 0;
            self.objects[slot].priority = 0;
            self.drift[slot] = self.ticks + rules.respawn_ticks;
        }
        let p = &mut self.people[i];
        p.cargo[k] += 1;
        p.packages += 1;
        p.reason = if parcel {
            "Lấy hàng trong kiện"
        } else if p.swimming {
            "Vơ vào lưới"
        } else {
            "Vớt sát mạn"
        }
        .into();
        p.target = None;
        let urgent = self
            .sites
            .iter()
            .any(|s| s.priority > 0 && s.order.remaining()[k] > self.qty(k));
        let next = if urgent || self.people[i].returning {
            None
        } else {
            self.plan_salvage(i).map(|a| a.0)
        };
        self.people[i].target = next;
        self.people[i].returning = next.is_none();
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn old_overlap_and_new_arrivals_keep_the_claimed_slot() {
        let rules = Balance::load("").unwrap();
        let mut game = Game::default();
        game.drift.fill(500);
        game.drift[8] = 0;
        game.drift[10] = 0;
        game.prepare(&rules);
        let id = game.objects[8].id;
        game.target(8, id, 1).unwrap();
        game.people[0].target = Some(8);
        game.objects[8].x = -600;
        game.objects[10].x = -600;
        game.objects[8].speed = 30;
        game.objects[10].speed = 34;
        game.prepare(&rules);
        assert_eq!(game.objects[10].x, -710);
        game.tide(&rules);
        assert_eq!(game.objects[10].x, -680);
        game.objects[10].goods = [0; crate::ITEMS];
        game.tide(&rules);
        assert_eq!(game.objects[8].x, -540);
        let new = &game.objects[10];
        let v = velocity(new, game.drift_seed, game.ticks, (new.x, new.z));
        assert!(new.id > id && Hull::new(&game).gap((new.x, new.z)) > 250);
        assert!(i32::from(new.x) * i32::from(v.0) + i32::from(new.z) * i32::from(v.1) < 0);
        assert_eq!(game.objects[8].id, id);
        assert_eq!(game.objects[8].priority, 1);
        assert_eq!(game.people[0].target, Some(8));
    }

    #[test]
    fn missed_claim_is_lost_even_after_reloading_and_reusing_the_slot() {
        let rules = Balance::load("").unwrap();
        let mut game = Game::default();
        game.drift.fill(500);
        game.drift[0] = 0;
        game.prepare(&rules);
        let id = game.objects[0].id;
        game.target(0, id, 1).unwrap();
        game.objects[0].speed = 7; // previous save
        game.objects[0].x = 390;
        game.buildings.extend([(0, -3, 0), (0, 3, 0)]);
        let p = &mut game.people[0];
        p.swimming = true;
        p.target = Some(0);
        p.cargo[2] = 1;
        p.packages = 1;
        let stock = game.stock;
        game.prepare(&rules);
        assert_eq!(game.objects[0].x, 390);
        assert_eq!(game.objects[0].speed, drift_speed(id));
        assert_eq!(game.objects[0].priority, 1);
        for tick in 1..=4 {
            game.ticks = tick;
            game.tide(&rules);
            if tick < 4 {
                assert_eq!(game.people[0].target, Some(0));
                assert_eq!(game.objects[0].id, id);
            }
        }
        assert!(game.objects[0].x > 500);
        assert_eq!(game.objects[0].priority, 0);
        assert_eq!(game.objects[0].goods, [0; crate::ITEMS]);
        assert_eq!(game.people[0].target, None);
        assert!(game.people[0].returning);
        assert_eq!(game.people[0].cargo[2], 1);
        assert_eq!(game.people[0].packages, 1);
        assert_eq!(game.stock, stock);
        assert_eq!(game.collected, 0);
        assert!(game.target(0, id, 1).is_err());
        let mut loaded: Game =
            serde_json::from_str(&serde_json::to_string(&game).unwrap()).unwrap();
        loaded.prepare(&rules);
        assert_eq!(loaded, game);
        loaded.ticks = loaded.drift[0];
        loaded.tide(&rules);
        let new = &loaded.objects[0];
        assert_ne!(new.id, id);
        assert!(new.x < -600);
        assert_eq!(new.goods.iter().sum::<u16>(), 1);
        assert_eq!(new.priority, 0);
        assert!(loaded.target(0, id, 1).is_err());
    }

    #[test]
    fn ignored_supplies_cross_the_entire_raft_and_leave() {
        let rules = Balance::load("").unwrap();
        let mut game = Game::default();
        game.prepare(&rules);
        let first = game.serial;
        for slot in 0..12 {
            game.target(slot, game.objects[slot].id, -1).unwrap();
        }
        for tick in 1..=40 {
            game.ticks = tick;
            let positions: Vec<_> = game.objects.iter().map(|f| (f.x, f.z)).collect();
            game.tide(&rules);
            for (i, f) in game.objects.iter().enumerate() {
                if f.id <= first && game.drift[i] <= tick {
                    assert!(distance(positions[i], (f.x, f.z)) <= 35);
                }
            }
        }
        assert!(game.objects.iter().all(|f| f.id > first));
        assert_eq!(game.collected, 0);
    }

    #[test]
    fn swimmer_can_close_the_last_gap_on_a_receding_supply() {
        let rules = Balance::load("").unwrap();
        let mut game = Game::default();
        game.drift.fill(500);
        game.drift[0] = 0;
        game.prepare(&rules);
        game.objects[0].x = 0;
        game.objects[0].speed = 34;
        let p = &mut game.people[0];
        p.water = (-100, game.objects[0].z);
        p.swimming = true;
        p.target = Some(0);
        for _ in 0..6 {
            game.salvage(0, 0, &rules);
            if game.people[0].target.is_none() {
                break;
            }
            game.tide(&rules);
        }
        assert_eq!(game.people[0].packages, 1);
        assert_eq!(game.objects[0].speed, 0);
        assert_eq!(game.drift[0], rules.respawn_ticks);
    }

    #[test]
    fn swimmer_clears_the_side_of_an_extended_deck_before_intercepting() {
        let rules = Balance::load("").unwrap();
        let mut game = Game::default();
        game.buildings.push((0, 1, 3));
        game.prepare(&rules);
        game.objects[0].x = 125;
        let p = &mut game.people[0];
        p.water = (0, 380);
        p.swimming = true;
        p.target = Some(0);
        game.salvage(0, 0, &rules);
        assert_eq!(game.people[0].water, (0, 405));
    }

    #[test]
    fn approach_matches_real_arrivals_without_revealing_parcel_contents() {
        let rules = Balance::load("").unwrap();
        let mut g = Game::default();
        g.seed_currents(|| 311);
        g.prepare(&rules);
        g.voyage.duration = 960;
        g.voyage.elapsed = 956;
        g.voyage.next = 3;
        g.drift = [6, 2, 2, 4, 8, 11, 21, 52, 87, 134, 145, 160];
        for f in &mut g.objects {
            f.goods.fill(0);
        }
        let mut seen_parcel = false;
        for _ in 0..800 {
            let expected = g.approaches(&rules);
            assert_eq!(expected, g.approaches(&rules));
            for a in &expected {
                assert!(g.drift[a.slot] > g.ticks && g.drift[a.slot] <= g.ticks + MISSED_DELAY);
                assert_eq!(a.item.is_none(), a.parcel != 0);
                seen_parcel |= a.parcel != 0;
                assert!(a.dx != 0 || a.dz != 0);
            }
            g.ticks += 1;
            g.voyage.advance(&mut g.zone);
            g.tide(&rules);
            for a in expected {
                if g.drift[a.slot] == g.ticks {
                    let f = &g.objects[a.slot];
                    assert_eq!((a.id, a.parcel), (f.id, f.parcel));
                    if let Some(k) = a.item {
                        assert_eq!(f.goods[k], 1);
                    }
                } else {
                    assert!(g.approaches(&rules).contains(&a));
                }
            }
        }
        assert!(seen_parcel);
    }

    #[test]
    fn fixed_region_batches_match_the_guide() {
        let rules = Balance::load("").unwrap();
        for zone in 0..crate::ZONES {
            for seed in [0, 1, 0x4813a38f, u32::MAX] {
                for batch in 0..10 {
                    let mut counts = [0u16; crate::ITEMS];
                    for i in 0..100 {
                        let id = 25 + 100 * batch + i;
                        counts[rules.material(zone, 0, id, seed)] += 1;
                    }
                    assert_eq!(counts, rules.drift_tables[zone]);
                }
            }
        }
        assert_ne!(shuffled_ticket(34, 28912), shuffled_ticket(34, 73981));
    }
}
