use crate::{Balance, Game, economy::pay};
impl Game {
    fn floor(&self, x: i16, z: i16) -> bool {
        (x.abs() <= 2 && z.abs() <= 2) || self.buildings.contains(&(0, x, z))
    }
    pub(crate) fn build(
        &mut self,
        kind: usize,
        x: i16,
        z: i16,
        rules: &Balance,
    ) -> Result<(), &'static str> {
        let cost = rules.build.get(kind).ok_or("Công trình không hợp lệ")?;
        if !(-5..=5).contains(&x) || !(-5..=5).contains(&z) {
            return Err("Đã đến giới hạn bè");
        }
        if kind == 0 {
            if self.floor(x, z)
                || ![(1, 0), (-1, 0), (0, 1), (0, -1)]
                    .iter()
                    .any(|(dx, dz)| self.floor(x + dx, z + dz))
            {
                return Err("Hãy chọn ô nước kề sàn bè");
            }
        } else if !self.floor(x, z)
            || (x.abs() <= 2 && z.abs() <= 2)
            || self
                .buildings
                .iter()
                .any(|&(k, a, b)| k != 0 && a == x && b == z)
        {
            return Err("Chọn một ô sàn mở rộng còn trống");
        }
        pay(&mut self.stock, cost)?;
        self.buildings.push((kind, x, z));
        self.record(
            [
                "Đã mở rộng sàn bè.",
                "Máy lọc nước bắt đầu hoạt động.",
                "Đã thả lưới cá.",
                "Đã dựng bàn nghiên cứu.",
            ][kind],
        );
        Ok(())
    }
}
