/**
 * Bạn Đồng Hành của eDict — nhân vật tự thiết kế (không dùng nhân vật có bản quyền).
 * 28 dòng × 3 dạng tiến hoá = 84 hình. Hình vẽ ghép từ các phần (thân, tai, đuôi, hoa văn)
 * trong CompanionSprite.
 */

export type PetElement = "leaf" | "fire" | "water" | "spark" | "wind" | "rock" | "star" | "dream";
export type PetRarity = "common" | "rare" | "epic";
export type PetBody = "round" | "bean" | "pear";
export type PetEars = "cat" | "bunny" | "bear" | "fox" | "fin" | "horn" | "feather" | "antenna" | "none";
export type PetTail = "fluffy" | "curl" | "fish" | "flame" | "leaf" | "bolt" | "star" | "cloud" | "none";
export type PetPattern = "spots" | "stripes" | "stars" | "patch" | "none";

export interface PetLine {
  id: string;
  element: PetElement;
  rarity: PetRarity;
  body: PetBody;
  ears: PetEars;
  tail: PetTail;
  pattern: PetPattern;
  /** [màu thân, màu bụng, màu điểm nhấn] */
  colors: [string, string, string];
  /** Tên 3 dạng: [tiếng Việt, tiếng Anh] */
  stages: [[string, string], [string, string], [string, string]];
  likesEn: string;
  likesVi: string;
}

export const ELEMENT_INFO: Record<PetElement, { vi: string; en: string; emoji: string; color: string; crystalVi: string }> = {
  leaf: { vi: "Lá", en: "Leaf", emoji: "🍃", color: "#22c55e", crystalVi: "Hạt Mầm Xanh" },
  fire: { vi: "Lửa", en: "Fire", emoji: "🔥", color: "#f97316", crystalVi: "Than Hồng Ấm" },
  water: { vi: "Nước", en: "Water", emoji: "💧", color: "#0ea5e9", crystalVi: "Ngọc Giọt Sương" },
  spark: { vi: "Tia Chớp", en: "Spark", emoji: "⚡", color: "#8b5cf6", crystalVi: "Pha Lê Tia Sáng" },
  wind: { vi: "Gió", en: "Wind", emoji: "🪶", color: "#14b8a6", crystalVi: "Lông Vũ Gió" },
  rock: { vi: "Đá", en: "Rock", emoji: "🪨", color: "#a16207", crystalVi: "Đá Thạch Anh" },
  star: { vi: "Sao", en: "Star", emoji: "⭐", color: "#eab308", crystalVi: "Bụi Sao Băng" },
  dream: { vi: "Mộng", en: "Dream", emoji: "🌙", color: "#ec4899", crystalVi: "Vỏ Sò Giấc Mơ" },
};

export const RARITY_VI: Record<PetRarity, string> = { common: "Thường gặp", rare: "Hiếm", epic: "Siêu hiếm" };
/** Tỉ lệ khi trứng nở */
export const HATCH_WEIGHTS: Record<PetRarity, number> = { common: 70, rare: 25, epic: 5 };

type L = [
  id: string, element: PetElement, rarity: PetRarity, body: PetBody, ears: PetEars, tail: PetTail, pattern: PetPattern,
  colors: [string, string, string], s1: [string, string], s2: [string, string], s3: [string, string], likesEn: string, likesVi: string,
];

const ROWS: L[] = [
  // ---- Lá ----
  ["mossmiu", "leaf", "common", "round", "cat", "leaf", "spots", ["#86efac", "#f0fdf4", "#15803d"],
    ["Miu Mầm", "Sproutkit"], ["Miu Lá", "Leafkit"], ["Miu Rừng Xanh", "Grovecat"], "I love sunny gardens.", "Tớ thích khu vườn đầy nắng."],
  ["clover", "leaf", "common", "bean", "bunny", "fluffy", "none", ["#bef264", "#fefce8", "#4d7c0f"],
    ["Thỏ Cỏ Non", "Cloverbun"], ["Thỏ Ba Lá", "Cloverhop"], ["Thỏ Đồng Hoa", "Meadowhare"], "I love jumping in the grass.", "Tớ thích nhảy trên bãi cỏ."],
  ["budbear", "leaf", "common", "pear", "bear", "none", "patch", ["#a3e635", "#ecfccb", "#65a30d"],
    ["Gấu Nụ", "Budcub"], ["Gấu Hoa", "Bloomcub"], ["Gấu Đại Thụ", "Oakbear"], "I love planting seeds.", "Tớ thích gieo hạt giống."],
  ["lotus", "leaf", "rare", "round", "fin", "fish", "spots", ["#f9a8d4", "#fdf2f8", "#16a34a"],
    ["Cá Sen Con", "Lotlet"], ["Cá Sen Hồng", "Lotusfin"], ["Thần Sen Hồ", "Lotuskoi"], "I love quiet ponds.", "Tớ thích những hồ nước yên tĩnh."],
  // ---- Lửa ----
  ["ember", "fire", "common", "round", "fox", "flame", "none", ["#fdba74", "#fff7ed", "#ea580c"],
    ["Cáo Tàn Lửa", "Emberkit"], ["Cáo Lửa Hồng", "Blazefox"], ["Cáo Mặt Trời", "Solarfox"], "I love warm cocoa.", "Tớ thích ca cao ấm."],
  ["toasty", "fire", "common", "bean", "horn", "curl", "stripes", ["#fca5a5", "#fef2f2", "#dc2626"],
    ["Rồng Bánh Mì", "Toastling"], ["Rồng Bếp Ấm", "Hearthling"], ["Rồng Lò Than", "Kilnwyrm"], "I love baking bread.", "Tớ thích nướng bánh mì."],
  ["cinder", "fire", "rare", "pear", "bear", "flame", "patch", ["#fb923c", "#ffedd5", "#9a3412"],
    ["Gấu Than Hồng", "Cindercub"], ["Gấu Đuốc", "Torchbear"], ["Gấu Núi Lửa", "Magmabear"], "I love campfire songs.", "Tớ thích hát quanh lửa trại."],
  ["phoenix", "fire", "epic", "bean", "feather", "flame", "stars", ["#fde047", "#fefce8", "#f97316"],
    ["Chim Lửa Nhỏ", "Flickerbird"], ["Chim Lửa Đỏ", "Flarewing"], ["Phượng Hoàng Lửa", "Sunphoenix"], "I love the sunrise.", "Tớ thích ngắm bình minh."],
  // ---- Nước ----
  ["bubbly", "water", "common", "round", "fin", "fish", "spots", ["#7dd3fc", "#f0f9ff", "#0284c7"],
    ["Hải Cẩu Bọt", "Bubbly"], ["Hải Cẩu Sóng", "Splashy"], ["Hải Cẩu Đại Dương", "Tidalseal"], "I love blowing bubbles.", "Tớ thích thổi bong bóng."],
  ["ripple", "water", "common", "bean", "bear", "fluffy", "patch", ["#93c5fd", "#eff6ff", "#1d4ed8"],
    ["Rái Cá Gợn", "Ripple"], ["Rái Cá Suối", "Streamotter"], ["Rái Cá Thác", "Fallsotter"], "I love floating on rivers.", "Tớ thích nổi trên sông."],
  ["pebble", "water", "common", "pear", "none", "none", "none", ["#67e8f9", "#ecfeff", "#0e7490"],
    ["Cụt Băng Con", "Frostpip"], ["Cụt Băng Tuyết", "Snowpen"], ["Vua Băng Sơn", "Glacierking"], "I love sliding on ice.", "Tớ thích trượt trên băng."],
  ["coral", "water", "rare", "round", "antenna", "curl", "stars", ["#fda4af", "#fff1f2", "#0891b2"],
    ["Sứa San Hô", "Corally"], ["Sứa Ngọc Trai", "Pearlelly"], ["Sứa Rạn Sâu", "Reefglow"], "I love colourful reefs.", "Tớ thích rạn san hô nhiều màu."],
  // ---- Tia chớp ----
  ["zippy", "spark", "common", "round", "antenna", "bolt", "stripes", ["#c4b5fd", "#f5f3ff", "#6d28d9"],
    ["Bọ Tia Nhỏ", "Zippy"], ["Bọ Điện Tím", "Zapbug"], ["Bọ Sấm Sét", "Thunderbeetle"], "I love stormy nights.", "Tớ thích những đêm có sấm."],
  ["static", "spark", "common", "bean", "cat", "bolt", "spots", ["#a5b4fc", "#eef2ff", "#4338ca"],
    ["Nhím Tĩnh Điện", "Staticub"], ["Nhím Tia Lửa", "Sparkhog"], ["Nhím Cầu Vồng Điện", "Voltquill"], "I love fuzzy blankets.", "Tớ thích chăn lông mềm."],
  ["neon", "spark", "rare", "pear", "horn", "star", "stripes", ["#f0abfc", "#fdf4ff", "#7c3aed"],
    ["Kỳ Lân Đèn", "Neonling"], ["Kỳ Lân Điện", "Voltcorn"], ["Kỳ Lân Cực Quang", "Auroracorn"], "I love city lights.", "Tớ thích ánh đèn thành phố."],
  // ---- Gió ----
  ["puffin", "wind", "common", "round", "feather", "fluffy", "none", ["#99f6e4", "#f0fdfa", "#0f766e"],
    ["Chim Gió Con", "Puffle"], ["Chim Gió Xanh", "Breezebird"], ["Chim Cuồng Phong", "Galehawk"], "I love flying kites.", "Tớ thích thả diều."],
  ["dandy", "wind", "common", "bean", "bunny", "cloud", "spots", ["#e2e8f0", "#ffffff", "#14b8a6"],
    ["Thỏ Bồ Công Anh", "Dandybun"], ["Thỏ Mây Bay", "Fluffhop"], ["Thỏ Lốc Xoáy", "Whirlhare"], "I love making wishes.", "Tớ thích ước điều tốt lành."],
  ["kitewing", "wind", "common", "pear", "fox", "leaf", "stripes", ["#5eead4", "#f0fdfa", "#0d9488"],
    ["Cáo Diều", "Kitepup"], ["Cáo Lượn", "Glidefox"], ["Cáo Bầu Trời", "Skyfox"], "I love windy hills.", "Tớ thích những ngọn đồi lộng gió."],
  ["owlet", "wind", "rare", "round", "feather", "none", "patch", ["#d6d3d1", "#fafaf9", "#57534e"],
    ["Cú Bông", "Hootlet"], ["Cú Thông Thái", "Wiseowl"], ["Cú Trăng Bạc", "Moonowl"], "I love reading at night.", "Tớ thích đọc sách buổi tối."],
  // ---- Đá ----
  ["pebbo", "rock", "common", "round", "bear", "none", "spots", ["#d6d3d1", "#f5f5f4", "#78716c"],
    ["Đá Cuội Con", "Pebbo"], ["Đá Tảng Hiền", "Bouldo"], ["Núi Đá Nhỏ", "Mountabear"], "I love collecting stones.", "Tớ thích sưu tầm đá đẹp."],
  ["shelly", "rock", "common", "pear", "none", "curl", "patch", ["#fcd34d", "#fffbeb", "#92400e"],
    ["Ốc Đá Nhỏ", "Shelly"], ["Ốc Pháo Đài", "Fortsnail"], ["Ốc Lâu Đài", "Castleshell"], "I love slow walks.", "Tớ thích đi dạo chậm rãi."],
  ["crystal", "rock", "rare", "bean", "horn", "star", "stars", ["#c7d2fe", "#eef2ff", "#a855f7"],
    ["Tê Pha Lê", "Gemhorn"], ["Tê Thạch Anh", "Quartzrhino"], ["Tê Kim Cương", "Diamondrhino"], "I love shiny things.", "Tớ thích những thứ lấp lánh."],
  // ---- Sao ----
  ["twinkle", "star", "common", "round", "cat", "star", "stars", ["#fef08a", "#fefce8", "#ca8a04"],
    ["Mèo Sao Nhỏ", "Twinkit"], ["Mèo Chòm Sao", "Starcat"], ["Mèo Thiên Hà", "Galaxicat"], "I love counting stars.", "Tớ thích đếm sao."],
  ["comet", "star", "rare", "bean", "fox", "star", "stripes", ["#bae6fd", "#f0f9ff", "#eab308"],
    ["Cáo Sao Chổi", "Cometkit"], ["Cáo Sao Băng", "Meteorfox"], ["Cáo Tinh Vân", "Nebulafox"], "I love making wishes on shooting stars.", "Tớ thích ước khi thấy sao băng."],
  ["celestia", "star", "epic", "pear", "horn", "cloud", "stars", ["#fef9c3", "#ffffff", "#a855f7"],
    ["Hươu Sao Mai", "Dawnfawn"], ["Hươu Ánh Sao", "Stardeer"], ["Hươu Thiên Hà", "Cosmostag"], "I love the night sky.", "Tớ thích bầu trời đêm."],
  // ---- Mộng ----
  ["fluff", "dream", "common", "round", "bunny", "cloud", "none", ["#fbcfe8", "#fdf2f8", "#db2777"],
    ["Cừu Mây Hồng", "Fluffle"], ["Cừu Giấc Mơ", "Dreamsheep"], ["Cừu Cầu Vồng", "Rainbowool"], "I love sweet dreams.", "Tớ thích những giấc mơ ngọt ngào."],
  ["mochi", "dream", "rare", "bean", "cat", "curl", "patch", ["#e9d5ff", "#faf5ff", "#9333ea"],
    ["Mèo Mochi", "Mochikit"], ["Mèo Ru Ngủ", "Lullacat"], ["Mèo Trăng Mộng", "Moondreamer"], "I love bedtime stories.", "Tớ thích nghe kể chuyện trước khi ngủ."],
  ["lumi", "dream", "epic", "round", "antenna", "star", "stars", ["#c4b5fd", "#f5f3ff", "#f472b6"],
    ["Đom Đóm Mơ", "Lumibug"], ["Đom Đóm Ánh Trăng", "Glowmoth"], ["Tiên Đom Đóm", "Lumifae"], "I love glowing in the dark.", "Tớ thích phát sáng trong bóng tối."],
];

export const PET_LINES: PetLine[] = ROWS.map(
  ([id, element, rarity, body, ears, tail, pattern, colors, s1, s2, s3, likesEn, likesVi]) => ({
    id, element, rarity, body, ears, tail, pattern, colors, stages: [s1, s2, s3], likesEn, likesVi,
  })
);

const BY_ID = new Map(PET_LINES.map((l) => [l.id, l]));
export function findPetLine(id: string): PetLine | undefined {
  return BY_ID.get(id);
}

export const STAGE_VI = ["Bé con", "Thiếu niên", "Trưởng thành"];
