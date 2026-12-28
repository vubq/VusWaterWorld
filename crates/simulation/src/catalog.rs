// Stable wire IDs. Slots 1–3 still store XP earned in old worlds.
use serde::Serialize;
pub const SALVAGE: usize = 0;
pub const CONSTRUCTION: usize = 4;
pub const CRAFT: usize = 5;
pub const WATER: usize = 6;
pub const BENCH: usize = 5;
pub const STILL: usize = 6;
pub const ROD: usize = 7;
pub const STOVE: usize = 8;
pub const SPLIT: usize = 9;
pub const SCOOP: usize = 10;
pub const TENT: usize = 11;
pub fn waterfront(k: usize) -> bool {
    matches!(k, STILL | ROD | SCOOP)
}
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
pub const FLOOR: usize = 0;
pub const STORAGE: usize = 4;
pub const STARTER_STORAGE: (i16, i16) = (-1, -1);
pub const STORAGE_SLOTS: usize = 50;
pub const fn stack_limit(k: usize) -> u16 {
    match k {
        15 => 10,
        16 | 19 | 20 => 5,
        17 | 18 => 20,
        _ => 99,
    }
}
pub const BUILDABLE: &[usize] = &[FLOOR, STORAGE, BENCH, STILL, ROD, STOVE, SPLIT, SCOOP, TENT];
pub const fn footprint(kind: usize) -> (i16, i16) {
    match kind {
        STORAGE | TENT => (2, 2),
        BENCH | STILL | SPLIT | SCOOP => (2, 1),
        _ => (1, 1),
    }
}
pub fn covers(origin: (i16, i16), kind: usize, cell: (i16, i16)) -> bool {
    let (w, d) = footprint(kind);
    cell.0 >= origin.0 && cell.0 < origin.0 + w && cell.1 >= origin.1 && cell.1 < origin.1 + d
}
// Safety budget for the current renderer and centimetre simulation.
// These are independent: a long pier need not fill a square.
pub const REACH: i16 = 40;
pub const MAX_TILES: usize = 1681;
pub fn in_bounds(x: i16) -> bool {
    (-REACH..=REACH).contains(&x)
}

// Keep 0..120 for persisted hauls. Reserve a distinct range per level.
pub fn site_key(level: u8, x: i16, z: i16) -> usize {
    let origin = usize::from(level) << 16;
    origin
        + if (-5..=5).contains(&x) && (-5..=5).contains(&z) {
            ((x + 5) * 11 + z + 5) as usize
        } else {
            121 + (x + REACH) as usize * (2 * REACH + 1) as usize + (z + REACH) as usize
        }
}
pub fn key(x: i16, z: i16) -> usize {
    site_key(0, x, z)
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
    Profession {
        id: CRAFT,
        aptitude: 2,
        tool: 1,
        name: "Chế tác",
        icon: "crafting",
        talents: ["Khéo tay", "Ép nhanh", "Gọn động tác"],
        benefits: [
            "+5% thao tác",
            "+15% tốc độ, thành thạo +25%",
            "Tiết kiệm 1 công mỗi mẻ, thành thạo 2 công",
        ],
    },
    Profession {
        id: WATER,
        aptitude: 4,
        tool: 0,
        name: "Bếp nước",
        icon: "salvage-canteen",
        talents: ["Canh nhiệt", "Giữ lửa", "Rót đều"],
        benefits: [
            "+5% thao tác",
            "+15% tốc độ, thành thạo +25%",
            "+10% tốc độ sau món đầu, thành thạo +20%",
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
