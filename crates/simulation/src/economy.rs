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
fn stacks_needed(k: usize, qty: usize) -> usize {
    qty.div_ceil(usize::from(stack_limit(k)))
}
fn protected_stacks(k: usize, qty: usize) -> usize {
    stacks_needed(k, qty).max(usize::from(matches!(k, 3 | 4)))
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
            .map(|(k, &n)| stacks_needed(k, usize::from(n)))
            .sum()
    }
    pub fn room_for(&self, k: usize) -> u16 {
        self.room_for_after(k, &[0; crate::ITEMS])
    }
    pub fn room_for_after(&self, k: usize, pending: &crate::Goods) -> u16 {
        self.room_in(k, pending, &self.reserved_outputs())
    }
    pub(crate) fn room_in(&self, k: usize, pending: &crate::Goods, held: &crate::Goods) -> u16 {
        let capacity = self.available_storage();
        let committed = |j: usize| usize::from(self.qty(j)) + usize::from(held[j]);
        let projected = |j: usize| committed(j) + usize::from(pending[j]);
        let limit = usize::from(stack_limit(k));
        // Keep existing stacks usable even when an older account is full.
        // Charge other projected goods first, including promised outputs.
        let others = Self::protected_slots(projected) - protected_stacks(k, projected(k));
        let mut slots = capacity
            .saturating_sub(others)
            .max(stacks_needed(k, committed(k)));
        if matches!(k, 3 | 4) && slots == 0 {
            // Overflow at the temporary landing cannot consume an emergency
            // slot. If only one slot remains and both stacks are gone, water wins.
            let real: usize = (0..crate::ITEMS)
                .map(|j| stacks_needed(j, committed(j)))
                .sum();
            let water_first = usize::from(k == 3 && committed(4) == 0);
            slots = usize::from(real + water_first < capacity);
        }
        (slots * limit)
            .saturating_sub(projected(k))
            .min(usize::from(u16::MAX)) as u16
    }

    // Project input withdrawals and committed products before starting a
    // batch or removing storage. Two first stacks shared across all depots.
    pub(crate) fn protected_slots(count: impl Fn(usize) -> usize) -> usize {
        (0..crate::ITEMS)
            .map(|k| protected_stacks(k, count(k)))
            .sum()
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
