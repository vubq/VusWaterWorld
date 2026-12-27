use crate::{
    Game,
    catalog::{STORAGE, STORAGE_SLOTS, stack_limit},
};
pub type Stock = [u16; 6];
pub(crate) fn pay(stock: &mut [u16], cost: &[u16]) -> Result<(), &'static str> {
    if stock.iter().zip(cost).any(|(a, b)| a < b) {
        return Err("Chưa đủ tài nguyên");
    }
    for (a, b) in stock.iter_mut().zip(cost) {
        *a -= b
    }
    Ok(())
}
fn stacks_needed(k: usize, qty: u16) -> usize {
    usize::from(qty).div_ceil(usize::from(stack_limit(k)))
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
        self.storage_count().max(1) * STORAGE_SLOTS + 25 * self.racks.len()
    }
    pub fn used_slots(&self) -> usize {
        self.stock
            .iter()
            .chain(&self.extra)
            .enumerate()
            .map(|(k, &n)| stacks_needed(k, n))
            .sum()
    }
    pub fn room_for(&self, k: usize) -> u16 {
        self.room_for_after(k, &[0; crate::ITEMS])
    }
    pub fn room_for_after(&self, k: usize, pending: &crate::Goods) -> u16 {
        let reserved = self.reserved_outputs();
        let mut used = 0usize;
        for (j, &p) in pending.iter().enumerate() {
            used += stacks_needed(j, self.qty(j).saturating_add(p).saturating_add(reserved[j]));
        }
        let q = self
            .qty(k)
            .saturating_add(pending[k])
            .saturating_add(reserved[k]);
        let rem = q % stack_limit(k);
        let partial = if rem == 0 { 0 } else { stack_limit(k) - rem };
        let free_slots = self.available_storage().saturating_sub(used);
        let extra = free_slots
            .saturating_mul(usize::from(stack_limit(k)))
            .min(usize::from(u16::MAX)) as u16;
        partial.saturating_add(extra)
    }
    pub(crate) fn goods(&self) -> crate::Goods {
        std::array::from_fn(|k| self.qty(k))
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
