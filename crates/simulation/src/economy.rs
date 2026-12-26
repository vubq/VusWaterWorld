use crate::{
    Game,
    catalog::{STORAGE, STORAGE_SLOTS, STORAGE_STACK},
};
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
fn stacks_needed(qty: u16) -> usize {
    usize::from(qty).div_ceil(usize::from(STORAGE_STACK))
}
impl Game {
    // Recover overflow when a depot slot opens. No new loot or XP.
    pub(crate) fn restock(&mut self) {
        if self.drops.is_empty() {
            return;
        }
        let mut drops = std::mem::take(&mut self.drops);
        drops.retain_mut(|(_, _, goods)| {
            for (k, v) in goods.iter_mut().enumerate() {
                if *v == 0 {
                    continue;
                }
                let transfer = (*v).min(self.room_for(k));
                if transfer > 0 {
                    *v -= transfer;
                    self.change(k, transfer as i16);
                }
            }
            goods.iter().any(|n| *n > 0)
        });
        self.drops = drops;
    }
    pub fn storage_count(&self) -> usize {
        self.buildings
            .iter()
            .filter(|&&(k, _, _)| k == STORAGE)
            .count()
    }
    pub fn storage_slots(&self) -> usize {
        self.storage_count().max(1) * STORAGE_SLOTS
    }
    pub fn used_slots(&self) -> usize {
        self.stock
            .iter()
            .chain(&self.extra)
            .map(|&n| stacks_needed(n))
            .sum()
    }
    pub fn room_for(&self, k: usize) -> u16 {
        self.room_for_after(k, &[0; 12])
    }
    pub fn room_for_after(&self, k: usize, pending: &[u16; 12]) -> u16 {
        let mut used = 0usize;
        for (j, &p) in pending.iter().enumerate() {
            used += stacks_needed(self.qty(j).saturating_add(p));
        }
        let q = self.qty(k).saturating_add(pending[k]);
        let rem = q % STORAGE_STACK;
        let partial = if rem == 0 { 0 } else { STORAGE_STACK - rem };
        let free_slots = self.storage_slots().saturating_sub(used);
        let extra = free_slots
            .saturating_mul(usize::from(STORAGE_STACK))
            .min(usize::from(u16::MAX)) as u16;
        partial.saturating_add(extra)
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
