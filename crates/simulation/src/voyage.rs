use serde::{Deserialize, Serialize};

pub const ZONES: usize = 5;
const DAY: u32 = 480;
const MIN_DURATION: u32 = 2 * DAY;
const MAX_DURATION: u32 = 5 * DAY;

/// Local ocean state. No route index or history is required for infinite drift.
#[derive(Debug, Default, PartialEq, Clone, Serialize, Deserialize)]
pub struct Voyage {
    state: u32,
    pub previous: usize,
    pub next: usize,
    pub elapsed: u32,
    pub duration: u32,
}

impl Voyage {
    pub fn seed_once(&mut self, seed: impl FnOnce() -> u32) {
        if self.state == 0 {
            self.state = seed().max(1);
        }
    }

    fn roll(&mut self, limit: u32) -> u32 {
        self.state ^= self.state << 13;
        self.state ^= self.state >> 17;
        self.state ^= self.state << 5;
        ((u64::from(self.state) * u64::from(limit)) >> 32) as u32
    }

    fn roll_duration(&mut self) {
        self.duration = MIN_DURATION + self.roll(MAX_DURATION - MIN_DURATION + 1);
    }

    fn plan(&mut self, zone: usize) {
        // Skip only the current region. Returning to a previous one is possible.
        let choice = self.roll((ZONES - 1) as u32) as usize;
        self.next = choice + usize::from(choice >= zone);
        self.elapsed = 0;
        self.roll_duration();
    }

    pub(crate) fn upgrade_v4(&mut self) {
        // Retain the current, incoming and previous water, plus time already spent.
        if (80..=320).contains(&self.duration) && self.elapsed < self.duration {
            self.roll_duration();
        }
    }

    pub(crate) fn advance(&mut self, zone: &mut usize) {
        if self.duration == 0 {
            // Fixed fallback for offline simulations. The server seeds on first write.
            self.seed_once(|| 0x31c7e52d);
            self.previous = *zone;
            self.plan(*zone);
        }
        self.elapsed += 1;
        if self.elapsed >= self.duration {
            self.previous = *zone;
            *zone = self.next;
            self.plan(*zone);
        }
    }

    pub(crate) fn valid(&self, zone: usize) -> bool {
        zone < ZONES
            && self.previous < ZONES
            && self.next < ZONES
            && if self.duration == 0 {
                self.elapsed == 0
            } else {
                self.state != 0
                    && self.next != zone
                    && self.elapsed < self.duration
                    && (MIN_DURATION..=MAX_DURATION).contains(&self.duration)
            }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn seeded_routes() {
        let mut routes = std::collections::BTreeSet::new();
        let mut counts = [0usize; ZONES];
        let mut fingerprint = 0u64;
        let mut returns = 0;
        let mut durations = std::collections::BTreeSet::new();
        let mut v = Voyage::default();
        v.seed_once(|| 1);
        assert_eq!([v.roll(u32::MAX), v.roll(u32::MAX)], [270368, 67634688]);
        for seed in 1u32..=512 {
            let mut v = Voyage::default();
            v.seed_once(|| seed.wrapping_mul(2654435761));
            let mut z = 0;
            let mut route = Vec::new();
            for _ in 0..64 {
                v.advance(&mut z);
                assert!(v.valid(z));
                assert!((960..=2400).contains(&v.duration));
                assert_ne!(z, v.next);
                returns += usize::from(v.previous == v.next);
                durations.insert(v.duration);
                counts[v.next] += 1;
                route.push((v.next, v.duration));
                fingerprint = fingerprint
                    .wrapping_mul(31)
                    .wrapping_add(v.duration as u64 * 5 + v.next as u64);
                let mut other: Voyage =
                    serde_json::from_str(&serde_json::to_string(&v).unwrap()).unwrap();
                let mut other_zone = z;
                v.elapsed = v.duration - 1;
                other.elapsed = v.elapsed;
                v.advance(&mut z);
                other.advance(&mut other_zone);
                assert_eq!((&v, z), (&other, other_zone));
            }
            assert!(routes.insert(route));
        }
        println!("{} routes, {counts:?}, {fingerprint:x}", routes.len());
        assert!((7000..9000).contains(&returns));
        assert!(durations.len() > 1400);
        assert!(counts.iter().all(|&n| (5800..7200).contains(&n)));
    }
}
