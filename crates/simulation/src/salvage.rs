use crate::{Balance, Game, economy::give};
impl Game {
    pub(crate) fn collect(&mut self, slot: usize, rules: &Balance) -> Result<(), &'static str> {
        let ready = self.drift.get_mut(slot).ok_or("Vị trí không hợp lệ")?;
        if *ready > self.ticks {
            return Err("Vật phẩm đã được vớt");
        }
        let items = rules.loot[slot % 4];
        let mut gained = false;
        for (i, n) in items.into_iter().enumerate() {
            gained |= give(&mut self.stock, i, n)
        }
        if self.zone > 0 {
            gained |= give(&mut self.stock, if self.zone == 1 { 0 } else { 2 }, 2)
        }
        if !gained {
            return Err("Kho đã đầy");
        }
        *ready = self.ticks + rules.respawn_ticks;
        self.collected += 1;
        if self.collected == 3 {
            self.record(
                "Dưới đáy thùng có dòng chữ khắc ngược. Có lẽ còn những người khác ngoài kia.",
            )
        }
        Ok(())
    }
}
