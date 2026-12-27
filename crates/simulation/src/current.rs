//! Motion in raft coordinates (cm per tick). The hull envelope keeps a clear
//! approach for swimmers even along a deck with recesses. No hidden RNG state.
use crate::{Float, Game, crew::Cell};

#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct Face {
    pub end: bool,
    pub sign: i16,
}
impl Face {
    pub fn axes(self, (x, z): Cell) -> Cell {
        if self.end { (z, x) } else { (x, z) }
    }
    pub fn normal(self, pos: Cell) -> i16 {
        self.axes(pos).1 * self.sign
    }
    pub fn offset(self, pos: Cell, by: i16) -> Cell {
        let (t, n) = self.axes(pos);
        self.axes((t, n + by * self.sign))
    }
    pub fn index(self) -> usize {
        usize::from(self.end) * 2 + usize::from(self.sign < 0)
    }
}
#[derive(Clone, Copy)]
pub(crate) struct Hull([i16; 4]);
impl Hull {
    pub fn new(g: &Game) -> Self {
        let mut h = [2; 4];
        for &(k, x, z) in &g.buildings {
            if k == 0 {
                for (a, b) in h.iter_mut().zip([z, -z, x, -x]) {
                    *a = (*a).max(b);
                }
            }
        }
        Self(h)
    }
    pub fn edge(self, side: Face) -> i16 {
        self.0[side.index()]
    }
    pub fn face(self, (x, z): Cell) -> Face {
        let end = x.abs() - 100 * self.0[2 + usize::from(x < 0)]
            > z.abs() - 100 * self.0[usize::from(z < 0)];
        Face {
            end,
            sign: if (if end { x } else { z }) < 0 { -1 } else { 1 },
        }
    }
    pub fn gap(self, pos: Cell) -> i16 {
        let face = self.face(pos);
        face.normal(pos) - self.edge(face) * 100
    }
    pub fn outside(self, pos: Cell, clearance: i16) -> Cell {
        self.face(pos)
            .offset(pos, (clearance - self.gap(pos)).max(0))
    }
    pub fn entry(self, f: &Float, seed: u32, t: u32) -> Cell {
        let key = mix(f.id, seed);
        let (dx, dz) = velocity(f, seed, t, (0, 0));
        let scale = f32::from(dx).hypot(f32::from(dz)).max(1.);
        let (u, v) = (f32::from(dx) / scale, f32::from(dz) / scale);
        let [s, n, e, w] = self.0;
        let reach = 50. * (u.abs() * f32::from(e + w) + v.abs() * f32::from(s + n));
        let width = 50. * (v.abs() * f32::from(e + w) + u.abs() * f32::from(s + n));
        let offset = (width + 172.) * ((key >> 16) as f32 / 32768. - 1.);
        let d = reach + 320. + (key % 120) as f32;
        (
            (50. * f32::from(e - w) - d * u - offset * v).round() as i16,
            (50. * f32::from(s - n) - d * v + offset * u).round() as i16,
        )
    }
    pub fn advance(self, pos: Cell, v: Cell, id: u32) -> Cell {
        let next = (pos.0 + v.0, pos.1 + v.1);
        if self.gap(next) >= 116 || v == (0, 0) || id <= 24 {
            return next;
        }
        let face = self.face(pos);
        let (along, normal) = face.axes(pos);
        let (side, inward) = face.axes(v);
        if face.sign * inward > 0 {
            return next;
        }
        let slide = if side.abs() > 12 {
            side.signum()
        } else if along != 0 {
            along.signum()
        } else if id.is_multiple_of(2) {
            1
        } else {
            -1
        };
        let step = side.abs().max(inward.abs() * 4 / 5);
        face.axes((
            along + slide * step,
            face.sign * (face.sign * normal).min(self.edge(face) * 100 + 116),
        ))
    }
    pub fn passed(self, pos: Cell, v: Cell) -> bool {
        let [s, n, e, w] = self.0;
        let dx = pos.0 - 50 * (e - w);
        let dz = pos.1 - 50 * (s - n);
        let forward = i32::from(dx) * i32::from(v.0) + i32::from(dz) * i32::from(v.1);
        let reach = 50
            * (i32::from(e + w) * i32::from(v.0.abs()) + i32::from(s + n) * i32::from(v.1.abs()));
        forward > reach + 200 * i32::from(v.0.abs().max(v.1.abs())) || self.gap(pos) > 1050
    }
}

fn mix(id: u32, seed: u32) -> u32 {
    let a = (id ^ seed).wrapping_mul(0x9e3779b9);
    (a ^ (a >> 16)).wrapping_mul(0x85ebca6b)
}

pub(crate) fn velocity(f: &Float, seed: u32, t: u32, pos: Cell) -> Cell {
    // Initial wreckage is already passing alongside the deck.
    if f.id <= 24 || f.speed == 0 {
        return (f.speed, 0);
    }
    let key = mix(f.id, seed);
    let time = (t % 12288) as f32 * std::f32::consts::TAU / 12288.;
    let phase = (seed % 4096) as f32 * (std::f32::consts::TAU / 4096.);
    // The local stream veers slowly. Even two opposing objects wedged
    // together along a rail will separate as the flow changes.
    let course = (key & 65535) as f32 * (std::f32::consts::TAU / 65536.) + time * 37.;
    let (x, z) = (f32::from(pos.0), f32::from(pos.1));
    // A broad rotating current plus shear, with extra windage on exposed cargo.
    let water = phase + time * 9. + 0.12 * (time * 37. + x * 0.002 + z * 0.001).sin();
    let wind = phase * 2. + time * 19.;
    let drag = if f.parcel != 0 {
        3.
    } else if f.goods[8] > 0 || f.goods[10] > 0 || f.goods[19] > 0 {
        9.
    } else if f.goods[4] > 0 || f.goods[6] > 0 {
        6.
    } else {
        2.
    };
    let (ss, cs) = course.sin_cos();
    let (sw, cw) = water.sin_cos();
    let (sg, cg) = wind.sin_cos();
    let speed = f32::from(f.speed) * 0.94;
    (
        (cs * speed + cw * 8. + cg * drag).round() as i16,
        (ss * speed + sw * 8. + sg * drag).round() as i16,
    )
}
