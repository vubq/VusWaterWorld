// Read-only experiment. No production code, game account or database is used.
// Measure actual depot arrivals of five durable materials. The scenario never spends them.
use simulation::{Action, Balance, Game};

fn main() {
    let balance = Balance::load("").unwrap();
    println!("crew,seed,day,alive,plank,cord,can,foam,sail");
    for n in [3, 2, 1] {
        for seed in 1u32..=128 {
            let mut g = Game::default();
            g.seed_currents(|| seed.wrapping_mul(0x9e3779b9));
            let initial = [0, 1, 2, 8, 10].map(|k| g.qty(k));
            for person in [0, 2].into_iter().take(3 - n) {
                g.apply(
                    Action::JobPriority {
                        person,
                        skill: 0,
                        level: 0,
                    },
                    &balance,
                )
                .unwrap();
            }
            for day in 1..=30 {
                for _ in 0..40 {
                    if g.ended() {
                        break;
                    }
                    g.apply(Action::Tick { steps: 12 }, &balance).unwrap();
                }
                let alive = g.people.iter().filter(|p| p.health > 0).count();
                print!("{n},{seed},{day},{alive}");
                for (idx, k) in [0, 1, 2, 8, 10].into_iter().enumerate() {
                    print!(",{}", g.qty(k).checked_sub(initial[idx]).unwrap());
                }
                println!();
                if alive != 3 {
                    break;
                }
            }
        }
    }
}
