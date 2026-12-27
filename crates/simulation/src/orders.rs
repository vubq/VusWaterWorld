//! One unit of work. The owning task decides who may work, where to deliver
//! inputs and how to publish the finished output. This ledger has no map logic.
use crate::economy::pay;
use serde::{Deserialize, Serialize};
#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct WorkOrder {
    pub work: u16,
    pub total: u16,
    pub cost: crate::Goods,
    pub spent: crate::Goods,
    #[serde(default)]
    pub supplied: crate::Goods,
    #[serde(default)]
    pub fraction: u16,
    #[serde(default)]
    pub credit: Vec<u16>,
}

impl WorkOrder {
    pub fn new(total: u16, cost: crate::Goods, workers: usize) -> Self {
        assert!(total > 0);
        Self {
            total,
            cost,
            work: 0,
            spent: [0; crate::ITEMS],
            supplied: [0; crate::ITEMS],
            fraction: 0,
            credit: vec![0; workers],
        }
    }
    pub fn missing(&self, stock: &crate::Goods) -> Option<usize> {
        self.due()
            .iter()
            .enumerate()
            .position(|(k, v)| *v > self.supplied[k] + stock[k])
    }
    pub fn remaining(&self) -> crate::Goods {
        std::array::from_fn(|k| self.cost[k] - self.spent[k] - self.supplied[k])
    }
    pub fn complete(&self) -> bool {
        self.work == self.total
    }
    // Cumulative targets distribute integer inputs in recipe order without rounding drift.
    pub(crate) fn due(&self) -> crate::Goods {
        let units = self.cost.iter().map(|&v| u32::from(v)).sum::<u32>();
        let total = u32::from(self.total);
        let mut due = ((units * u32::from(self.work + 1) + total / 2) / total) as u16;
        let mut target = self.cost;
        for amount in &mut target {
            *amount = (*amount).min(due);
            due -= *amount;
        }
        std::array::from_fn(|i| target[i] - self.spent[i])
    }
    pub(crate) fn advance(&mut self, rate: u16, i: usize) {
        self.fraction = self.fraction.saturating_add(rate);
        while self.fraction >= 100 && self.work < self.total {
            let cost = self.due();
            if pay(&mut self.supplied, &cost).is_err() {
                self.fraction = 99;
                break;
            }
            for (n, paid) in self.spent.iter_mut().zip(cost) {
                *n += paid
            }
            self.fraction -= 100;
            self.work += 1;
            self.credit[i] += 1;
        }
    }
}
