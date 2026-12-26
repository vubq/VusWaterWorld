use crate::Game;
pub type Stock = [u16; 6];
pub(crate) fn pay(stock: &mut Stock, cost: &Stock) -> Result<(), &'static str> {
    if stock.iter().zip(cost).any(|(a, b)| a < b) {
        return Err("Chưa đủ tài nguyên");
    }
    for (a, b) in stock.iter_mut().zip(cost) {
        *a -= b
    }
    Ok(())
}
impl Game {
    // Recover overflow when a depot slot opens. No new loot or XP.
    pub(crate) fn restock(&mut self) {
        if self.drops.is_empty() {
            return;
        }
        let cap = self.capacity();
        self.drops.retain_mut(|(_, _, goods)| {
            for (q, v) in self
                .stock
                .iter_mut()
                .chain(&mut self.extra)
                .zip(goods.iter_mut())
            {
                let transfer = (*v).min(cap.saturating_sub(*q));
                *v -= transfer;
                *q += transfer;
            }
            goods.iter().any(|n| *n > 0)
        });
    }
    pub fn capacity(&self) -> u16 {
        99
    }
    pub fn qty(&self, k: usize) -> u16 {
        if k < 6 {
            self.stock[k]
        } else {
            self.extra[k - 6]
        }
    }
    pub(crate) fn change(&mut self, k: usize, n: i16) {
        let x = if k < 6 {
            &mut self.stock[k]
        } else {
            &mut self.extra[k - 6]
        };
        *x = x.saturating_add_signed(n);
    }
}
