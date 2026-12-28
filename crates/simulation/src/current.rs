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
const R: i16 = crate::catalog::REACH;
const N: usize = (R * 2 + 1) as usize;
pub(crate) struct Hull([i16; 4], [Cell; N], [Cell; N]);
impl Hull {
    pub fn new(g: &Game) -> Self {
        let mut h = [2; 4];
        let mut cols = [(i16::MAX, i16::MIN); N];
        let mut rows = cols;
        for (x, z) in g.floor_cells() {
            for (a, b) in h.iter_mut().zip([z, -z, x, -x]) {
                *a = (*a).max(b);
            }
            for (table, i, j) in [(&mut cols, x, z), (&mut rows, z, x)] {
                let col = &mut table[(i + R) as usize];
                col.0 = col.0.min(j * 100);
                col.1 = col.1.max(j * 100);
            }
        }
        Self(h, cols, rows)
    }
    pub fn landings(&self, face: Face) -> impl Iterator<Item = (i16, i16)> + '_ {
        let spans = if face.end { &self.2 } else { &self.1 };
        let axis = if face.end { 0 } else { 2 };
        (-self.0[axis + 1]..=self.0[axis]).filter_map(move |i| {
            let (lo, hi) = spans[(i + R) as usize];
            if lo > hi {
                return None;
            }
            let row = if face.sign > 0 { hi } else { -lo } / 100;
            (row >= 2).then_some((i, row))
        })
    }
    // Lower bound on the upstream lead time. Do not forecast a replacement
    // inside its predecessor while it still has a long deck to clear.
    pub fn transit(&self, x: i16) -> u32 {
        if self.0[2] <= 5 && self.0[3] <= 5 {
            return 0;
        }
        let remaining = self.0[2] * 100 + 200 - x;
        u32::from(remaining.max(0) as u16).div_ceil(39)
    }
    pub fn entry(&self, id: u32, seed: u32) -> Cell {
        let key = mix(id, seed);
        let left = self.0[1] * 100 + 270;
        let width = i32::from(left + self.0[0] * 100 + 270);
        let z = ((key >> 16) as i32 * width / 65536) as i16 - left;
        (-700 - (self.0[3] - 5).max(0) * 100, z)
    }
    pub fn edge(&self, side: Face) -> i16 {
        self.0[side.index()]
    }
    pub fn face(&self, (x, z): Cell) -> Face {
        let end = x.abs() - 100 * self.0[2 + usize::from(x < 0)]
            > z.abs() - 100 * self.0[usize::from(z < 0)];
        Face {
            end,
            sign: if (if end { x } else { z }) < 0 { -1 } else { 1 },
        }
    }
    pub fn gap(&self, pos: Cell) -> i16 {
        let face = self.face(pos);
        face.normal(pos) - self.edge(face) * 100
    }
    pub fn outside(&self, pos: Cell, clearance: i16) -> Cell {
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
        for (i, &(lo, hi)) in self
            .1
            .iter()
            .enumerate()
            .take((R + self.0[2] + 1) as usize)
            .skip((R - self.0[3]) as usize)
        {
            if lo > hi {
                continue;
            }
            let dx = (x - (i as i16 - R) * 100).abs();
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
            for (i, &(lo, hi)) in self
                .1
                .iter()
                .enumerate()
                .take((R + self.0[2] + 1) as usize)
                .skip((R - self.0[3]) as usize)
            {
                if lo > hi || (x - (i as i16 - R) * 100).abs() >= pad {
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
    pub fn passed(&self, pos: Cell) -> bool {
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

#[cfg(test)]
mod expansion {
    use super::*;
    use crate::{Balance, catalog::site_key};
    #[test]
    fn legacy_cargo_and_future_storeys_keep_distinct_addresses() {
        let mut ids = std::collections::HashSet::new();
        for level in 0..=1 {
            for x in -R..=R {
                for z in -R..=R {
                    assert!(ids.insert(site_key(level, x, z)));
                }
            }
        }
        assert_eq!(site_key(0, 1, -5), 66);
        assert_eq!(site_key(0, 0, 6), 3407);
    }
    #[test]
    fn extended_water_routes_and_nets_round_trip() {
        let mut g = Game::default();
        let rules = Balance::load("").unwrap();
        g.seed_currents(|| 91);
        g.prepare(&rules);
        for a in -20i16..=20 {
            for b in -20i16..=20 {
                if a.abs().max(b.abs()) > 2 {
                    g.buildings.push((0, a, b));
                }
            }
        }
        g.buildings.push((10, 16, -20));
        g.scoops.push(crate::Scoop::new(16, -20));
        g.upgrade(11).unwrap();
        let hull = Hull::new(&g);
        for face in [
            Face {
                end: false,
                sign: 1,
            },
            Face { end: true, sign: 1 },
            Face {
                end: false,
                sign: -1,
            },
            Face {
                end: true,
                sign: -1,
            },
        ] {
            g.people[0].swimming = true;
            g.people[0].water = face.axes((-1300, 2230 * face.sign));
            for _ in 0..10 {
                if g.people[0].swimming {
                    g.beach(0)
                }
            }
            assert!(!g.people[0].swimming);
            assert_eq!(g.people[0].pos, face.axes((-13, 20 * face.sign)));
        }
        g.prepare(&rules);
        assert!((25..70).all(|id| hull.entry(id, g.drift_seed).0 <= -2200));
        let mut arrivals = 0;
        for tick in 1..=1100 {
            let before = g.serial;
            g.ticks = tick;
            g.tide(&rules);
            arrivals += g.serial - before;
            for (i, f) in g.objects.iter().enumerate() {
                if g.drift[i] > tick {
                    continue;
                }
                assert!(hull.clearance((f.x, f.z)) >= 96);
                if f.id > before {
                    assert!(f.x <= -2150);
                }
            }
        }
        assert!(arrivals > 35);
    }
}
