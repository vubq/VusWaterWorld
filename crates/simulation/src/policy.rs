//! Persistent orders. No inventory is moved by editing a policy.
use crate::{
    Game, Person,
    catalog::{self, CONSTRUCTION, SALVAGE},
};
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, Default, PartialEq, Serialize, Deserialize)]
#[serde(tag = "mode", content = "amount", rename_all = "snake_case")]
pub enum Collection {
    #[default]
    Auto,
    Stop,
    Limit(u16),
    Reserve(u16),
    Always,
}
impl Collection {
    pub(crate) fn valid(self) -> bool {
        match self {
            Self::Limit(n) | Self::Reserve(n) => (1..=999).contains(&n),
            _ => true,
        }
    }
    pub(crate) fn allows(self, incoming: u16) -> bool {
        match self {
            Self::Stop => false,
            Self::Limit(n) => incoming < n,
            _ => true,
        }
    }
    pub(crate) fn urgent(self, incoming: u16) -> bool {
        matches!(self, Self::Always) || matches!(self, Self::Reserve(n) if incoming < n)
    }
}
impl Person {
    pub(crate) fn initial_priorities(job: usize) -> Vec<u8> {
        let mut levels = vec![2; catalog::SKILLS];
        levels[job] = 3;
        levels
    }
    pub(crate) fn job_score(&self, skill: usize) -> i32 {
        120 * (i32::from(self.priorities[skill]) - 2) + i32::from(self.rate(skill)) / 3
    }
}
impl Game {
    pub(crate) fn set_priority(
        &mut self,
        i: usize,
        skill: usize,
        level: u8,
    ) -> Result<(), &'static str> {
        if !catalog::active(skill) || level > 3 {
            return Err("Ưu tiên nghề không hợp lệ");
        }
        let p = self.living(i)?;
        p.priorities[skill] = level;
        // Explicit site orders survive a change to automatic job selection.
        if level == 0
            && ((skill == SALVAGE
                && (p.target.is_some() || self.scoops.iter().any(|s| s.worker == Some(i))))
                || self.production.iter().any(|o| {
                    o.recipe.skill == skill && o.worker == Some(i) && o.assigned != Some(i)
                })
                || (skill == CONSTRUCTION
                    && self
                        .sites
                        .iter()
                        .any(|s| s.worker == Some(i) && s.assigned != Some(i))))
        {
            self.release(i);
        }
        Ok(())
    }

    // Count only goods headed to the depot. Personal rations and construction
    // deliveries do not occupy a quota. Claims reserve a unit before pickup.
    pub(crate) fn incoming(&self, claims: bool) -> crate::Goods {
        self.incoming_except(claims, None)
    }
    // A net taking over a pursuit must not count that same float twice.
    pub(crate) fn incoming_except(&self, claims: bool, except: Option<usize>) -> crate::Goods {
        let mut pending = [0u16; crate::ITEMS];
        for p in &self.people {
            if p.haul.is_none() && !self.production.iter().any(|o| o.delivery == Some(p.id)) {
                for (n, &qty) in pending.iter_mut().zip(&p.cargo) {
                    *n = n.saturating_add(qty);
                }
            }
        }
        for (_, _, goods) in &self.drops {
            for (n, &qty) in pending.iter_mut().zip(goods) {
                *n = n.saturating_add(qty);
            }
        }
        if claims {
            let held = self.reserved_outputs();
            for p in &self.people {
                if let Some(slot) = p.target
                    && Some(slot) != except
                    && let Some(k) = self.pickup(p, &self.objects[slot], &pending, &held)
                {
                    pending[k] = pending[k].saturating_add(1);
                }
            }
        }
        pending
    }
    pub(crate) fn set_collection(
        &mut self,
        item: usize,
        rule: Collection,
        rules: &crate::Balance,
    ) -> Result<(), &'static str> {
        if !rule.valid()
            || !rules
                .drift_tables
                .iter()
                .any(|row| row.get(item).is_some_and(|&n| n > 0))
        {
            return Err("Quy tắc thu gom không hợp lệ");
        }
        self.collection[item] = rule;
        let mut incoming = self
            .qty(item)
            .saturating_add(self.incoming(false)[item])
            .saturating_add(self.netted(item))
            .saturating_add(self.reserved_outputs()[item]);
        for i in 0..self.people.len() {
            if let Some(slot) = self.people[i].target
                && self.objects[slot].goods[item] > 0
            {
                if rule.allows(incoming) {
                    incoming = incoming.saturating_add(1);
                } else {
                    self.release(i);
                }
            }
        }
        Ok(())
    }
}
