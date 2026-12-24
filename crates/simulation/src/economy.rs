pub type Stock = [u16; 6]; // timber, rope, scrap, meals, drinking water, knowledge
const CAP: u16 = 99;
pub const BUILD: [Stock; 4] = [
    [4, 1, 0, 0, 0, 0],
    [6, 2, 3, 0, 0, 0],
    [5, 3, 1, 0, 0, 0],
    [8, 2, 4, 0, 0, 0],
];
pub const RESEARCH: [Stock; 3] = [[0, 0, 2, 0, 0, 4], [0, 2, 0, 0, 0, 6], [6, 0, 4, 0, 0, 8]];
pub const TRAVEL: Stock = [0, 0, 0, 2, 2, 0];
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
