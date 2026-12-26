// Stable wire IDs. Slots 1–3 still store XP earned in old worlds.
use serde::Serialize;
pub const SALVAGE: usize = 0;
pub const CONSTRUCTION: usize = 4;
// Profile storage follows stable IDs, including gaps for retired professions.
pub const SKILLS: usize = {
    let mut n = 5;
    let mut i = 0;
    while i < PROFESSIONS.len() {
        if PROFESSIONS[i].id >= n {
            n = PROFESSIONS[i].id + 1
        }
        i += 1;
    }
    n
};
pub const BUILDABLE: &[usize] = &[0];
pub fn key(x: i16, z: i16) -> usize {
    ((x + 5) * 11 + z + 5) as usize
}
#[derive(Serialize)]
pub struct Profession {
    pub id: usize,
    pub aptitude: usize,
    pub tool: usize,
    pub name: &'static str,
    pub icon: &'static str,
    pub talents: [&'static str; 3],
    pub benefits: [&'static str; 3],
}
pub const PROFESSIONS: &[Profession] = &[
    Profession {
        id: SALVAGE,
        aptitude: 1,
        tool: 0,
        name: "Thu gom",
        icon: "hook",
        talents: ["Đọc sóng", "Kình ngư", "Dai sức"],
        benefits: [
            "Tăng tốc bơi",
            "Bơi nhanh hơn khi có tải",
            "Giảm sức tiêu hao mỗi nhịp bơi",
        ],
    },
    Profession {
        id: CONSTRUCTION,
        aptitude: 2,
        tool: 1,
        name: "Xây dựng",
        icon: "build",
        talents: ["Đo cắt", "Đóng bè", "Lắp ghép"],
        benefits: [
            "Tăng tốc thao tác",
            "Thi công nhanh hơn",
            "Tăng lượng gỗ mang mỗi chuyến",
        ],
    },
];
pub fn profession(id: usize) -> &'static Profession {
    PROFESSIONS
        .iter()
        .find(|p| p.id == id)
        .expect("active profession")
}
pub fn active(id: usize) -> bool {
    PROFESSIONS.iter().any(|p| p.id == id)
}
