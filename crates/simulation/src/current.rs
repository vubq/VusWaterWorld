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
pub(crate) struct Hull([i16; 4], [(i16, i16); 11]);
impl Hull {
    pub fn new(g: &Game) -> Self {
        let mut h = [2; 4];
        let mut columns = [(600, -600); 11];
        columns[3..8].fill((-200, 200));
        for &(k, x, z) in &g.buildings {
            if k == 0 {
                let Some(col) = columns.get_mut((x + 5) as usize) else {
                    continue;
                };
                col.0 = col.0.min(z * 100);
                col.1 = col.1.max(z * 100);
                for (a, b) in h.iter_mut().zip([z, -z, x, -x]) {
                    *a = (*a).max(b);
                }
            }
        }
        Self(h, columns)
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
    // Clearance from the actual floor columns. The broad box is still useful
    // to keep swimmers outside recesses, but would deflect debris in open water.
    pub fn clearance(&self, (x, z): Cell) -> i16 {
        let mut gap = (x.abs().max(z.abs()) - 200).max(0);
        if self.0 == [2; 4] {
            return gap;
        }
        for (i, &(lo, hi)) in self.1.iter().enumerate() {
            if lo > hi {
                continue;
            }
            let dx = (x - (i as i16 - 5) * 100).abs();
            gap = gap.min(dx.max((lo - z).max(z - hi)));
        }
        gap
    }

    pub fn advance(&self, (x, z): Cell, (dx, dz): Cell, f: &Float) -> Cell {
        if dx == 0 && dz == 0 {
            return (x, z);
        }
        let next = (x + dx, z + dz);
        let pad = f.hull_radius().min(self.clearance((x, z)).max(96));
        if self.clearance(next) >= pad {
            return next;
        }
        // At a rail retain downstream momentum. Release as soon as the
        // current clears the last corner, even if the cargo misses every net.
        if self.clearance((next.0, z)) >= pad {
            let mut lat = dz;
            while lat != 0 && self.clearance((next.0, z + lat)) < pad {
                lat -= lat.signum()
            }
            return (next.0, z + lat);
        }
        // Split at a blocked bow. A stable side prevents alternating slips
        // around the centreline when the cross-current changes sign.
        let mut side = if z != 0 {
            z.signum()
        } else if dz != 0 {
            dz.signum()
        } else if f.id.is_multiple_of(2) {
            1
        } else {
            -1
        };
        // At a re-entrant corner take the open side of the channel.
        // A protruding arm can block the entire preferred half of the bow.
        if self.0 != [2; 4] {
            for (i, &(lo, hi)) in self.1.iter().enumerate() {
                if lo > hi || (x - (i as i16 - 5) * 100).abs() >= pad {
                    continue;
                }
                if z >= hi + pad {
                    side = 1;
                    break;
                }
                if z <= lo - pad {
                    side = -1;
                    break;
                }
            }
        }
        let slide = (dx.abs() * 4 / 5 + dz * side / 3).clamp(18, dx.abs().max(18));
        let run = (self.clearance((x, z)) - pad).clamp(0, dx.max(0));
        for s in [side, -side] {
            let q = (x + run, z + s * (slide - run / 2).max(1));
            if self.clearance(q) >= pad {
                return q;
            }
        }
        (x + run, z)
    }
    pub fn passed(self, pos: Cell) -> bool {
        pos.0 > self.0[2] * 100 + 200
    }
}

fn mix(id: u32, seed: u32) -> u32 {
    let a = (id ^ seed).wrapping_mul(0x9e3779b9);
    (a ^ (a >> 16)).wrapping_mul(0x85ebca6b)
}

pub(crate) fn velocity(f: &Float, seed: u32, t: u32, pos: Cell) -> Cell {
    if f.speed == 0 || f.id <= 24 {
        return (f.speed, 0);
    }
    // +X is the water passing the raft from bow to stern. Neighbours
    // experience the same cross-current. Only windage varies by material.
    let phase = (seed % 4096) as f32 * (std::f32::consts::TAU / 4096.);
    let time = (t % 12288) as f32 * std::f32::consts::TAU / 12288.;
    let shear = phase + time * 31. + 0.15 * (time * 39. + f32::from(pos.0) * 0.003).sin();
    let wind = phase * 2. + time * 17.;
    let drag = if f.parcel != 0 {
        2.
    } else if f.goods[8] > 0 || f.goods[10] > 0 || f.goods[19] > 0 {
        6.
    } else {
        3.
    };
    let (sw, cw) = wind.sin_cos();
    let dx = f.speed + 2 + (cw * drag * 0.5).round() as i16;
    let dz = (shear.sin() * 11. + sw * drag).round() as i16;
    (dx, dz)
}

// The stream passes a fixed line upstream. A deck extension may change
// the later contact point, but never the position of an approaching object.
pub(crate) fn entry(id: u32, seed: u32) -> Cell {
    let key = mix(id, seed);
    let z = ((key >> 16) as i32 * 940 / 65536 - 470) as i16;
    (-700, z)
}
