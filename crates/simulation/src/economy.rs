pub type Stock = [u16; 6]; // timber, rope, scrap, meals, drinking water, knowledge
const CAP: u16 = 99;
pub(crate) fn pay(stock: &mut Stock, cost: &Stock) -> Result<(), &'static str> {
    if stock.iter().zip(cost).any(|(a, b)| a < b) {
        return Err("Chưa đủ tài nguyên");
    }
    for (a, b) in stock.iter_mut().zip(cost) {
        *a -= b
    }
    Ok(())
}
pub(crate) fn give(stock: &mut Stock, idx: usize, n: u16) -> bool {
    let before = stock[idx];
    stock[idx] = (before + n).min(CAP);
    stock[idx] > before
}
