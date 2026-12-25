use crate::{Balance, Game, economy::give};
impl Game {
    pub(crate) fn tick(&mut self, rules: &Balance) {
        if self.ended() {
            return;
        }
        self.ticks += 1;
        let t = self.ticks;
        let mut facilities = [0; 4];
        for &(k, _, _) in &self.buildings {
            facilities[k] += 1u16
        }
        if t.is_multiple_of(60) {
            give(
                &mut self.stock,
                4,
                facilities[1] * (2 + u16::from(self.tech[0])),
            );
            give(
                &mut self.stock,
                3,
                facilities[2] * (1 + u16::from(self.tech[1])),
            );
        }
        for (i, p) in self.people.iter_mut().enumerate() {
            let building = self.sites.iter().any(|s| s.worker == Some(i));
            p.update(&mut self.stock, t, i, rules.needs_interval, building);
            if !building {
                p.work(&mut self.stock, i, &self.tech, facilities[3], rules);
            }
        }
        self.advance_sites();
        if t == 320 {
            self.record(
                "Nửa đêm. La bàn quay không ngừng. Dưới đáy biển có ánh đèn của một thành phố lạ.",
            )
        }
    }
}
