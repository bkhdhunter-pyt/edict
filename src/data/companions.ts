/**
 * Bạn Đồng Hành của eDict — theo "Bách khoa 36 Người Bạn Đồng Hành & Thú Cưng Phiêu Lưu"
 * (10 hệ · 36 loài · 108 hình thái). Tranh minh hoạ nằm ở public/pets/{id}-{cấp}.webp.
 */

export type PetElement = "leaf" | "fire" | "water" | "spark" | "wind" | "rock" | "star" | "dream" | "earth" | "metal";
export type PetRarity = "common" | "rare" | "epic";
export type PetBody = "round" | "bean" | "pear" | "box" | "drop";
/** Bốn dòng rô-bốt hệ Kim: Sắt, Đồng, Bạc, Vàng */
export type RobotKind = "iron" | "copper" | "silver" | "gold";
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
  /** Chỉ có ở 4 dòng rô-bốt hệ Kim — quyết định các chi tiết vẽ riêng */
  robot?: RobotKind;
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
  earth: { vi: "Đất (Thổ)", en: "Earth", emoji: "🏺", color: "#c2410c", crystalVi: "Viên Đất Nung" },
  metal: { vi: "Kim", en: "Metal", emoji: "⚙️", color: "#64748b", crystalVi: "Bánh Răng Bạc" },
};

/**
 * Hệ nào có lợi thế trước hệ nào (chỉ để vui khi xem hồ sơ và lúc thi đấu — không ảnh hưởng điểm).
 * Năm hệ Kim – Lá (Mộc) – Nước (Thuỷ) – Lửa (Hoả) – Đất (Thổ) theo vòng tương khắc của Ngũ hành.
 */
export const STRONG_VS: Record<PetElement, { vs: PetElement[]; whyVi: string }> = {
  metal: { vs: ["leaf", "rock"], whyVi: "Kim khắc Mộc: rìu thép chặt được cây, đục thép tạc được đá." },
  leaf: { vs: ["earth", "water"], whyVi: "Mộc khắc Thổ: rễ cây xuyên qua đất và hút nước." },
  earth: { vs: ["water", "spark"], whyVi: "Thổ khắc Thuỷ: đê đất ngăn được nước lũ, đất còn hút tia điện xuống." },
  water: { vs: ["fire", "rock"], whyVi: "Thuỷ khắc Hoả: nước dập tắt lửa, sóng mài mòn cả đá." },
  fire: { vs: ["metal", "leaf"], whyVi: "Hoả khắc Kim: lửa lò rèn nung chảy được kim loại." },
  spark: { vs: ["water", "wind"], whyVi: "Tia điện chạy rất nhanh trong nước và xé ngang bầu trời." },
  wind: { vs: ["earth", "dream"], whyVi: "Gió thổi bay cát bụi và xua tan sương mù giấc mơ." },
  rock: { vs: ["fire", "wind"], whyVi: "Vách đá chắn gió và không sợ lửa." },
  star: { vs: ["dream", "spark"], whyVi: "Ánh sao soi sáng giấc mơ và át cả tia chớp." },
  dream: { vs: ["star", "metal"], whyVi: "Giấc mơ bay xa hơn cả các vì sao, làm mềm cả thép cứng." },
};

/** Vai trò phiêu lưu của từng hệ (theo bảng tổng quan trong tài liệu) */
export const ELEMENT_ROLE_VI: Record<PetElement, string> = {
  metal: "Giải đố cơ học, sạc năng lượng, chiếu hologram, sửa chữa",
  leaf: "Mọc dây leo, tìm quả ngọt hồi sức, phát hiện lối đi ẩn",
  fire: "Thắp sáng hang tối, làm tan băng tuyết, nấu ăn dã ngoại",
  water: "Bơi lướt sóng, lặn tìm rương đáy biển, tạo cầu băng",
  spark: "Chạy siêu tốc, sạc máy móc cổ đại, bật công tắc từ xa",
  wind: "Trinh sát trên cao, thổi tan sương mù, hỗ trợ nhảy/lượn",
  rock: "Đập vỡ đá chắn đường, đào tìm pha lê, làm lều trú ẩn",
  star: "Dẫn đường bằng bản đồ sao, dịch chuyển ngắn, mở cổng cổ",
  dream: "Hồi phục thể lực, hát ru xoa dịu sinh vật, thấy lối tàng hình",
  earth: "Đào đường hầm, đi qua cát lún, tạo bậc thang, hộ vệ bình an",
};

/** Cách hệ Kim tiến hoá: chăm sóc và học hỏi thay vì ăn pha lê như các hệ khác */
export const METAL_CARE_VI = "Chăm sóc (lau gỉ, đánh bóng, sạc pin) & Học hỏi (giải câu đố logic)";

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
  // ---- Đất (Thổ) ----
  ["molly", "earth", "common", "round", "bear", "none", "patch", ["#c89f7b", "#fdf6ec", "#7c4a21"],
    ["Chuột Chũi Con", "Moleling"], ["Chuột Chũi Đào Hầm", "Tunnelmole"], ["Chúa Tể Đường Hầm", "Burrowking"], "I love digging tunnels.", "Tớ thích đào đường hầm."],
  ["sandkit", "earth", "common", "bean", "fox", "fluffy", "spots", ["#fcd9a0", "#fffbeb", "#b45309"],
    ["Cáo Cát Con", "Sandkit"], ["Cáo Đồi Cát", "Dunefox"], ["Cáo Sa Mạc", "Miragefox"], "I love warm sand.", "Tớ thích cát ấm."],
  ["paddy", "earth", "rare", "pear", "none", "curl", "patch", ["#b5c99a", "#f5f0e1", "#6b4f2a"],
    ["Rùa Đất Nhỏ", "Mudshell"], ["Rùa Đồng Ruộng", "Fieldturtle"], ["Rùa Núi Đồi", "Hilltortoise"], "I love rice fields after rain.", "Tớ thích ruộng lúa sau mưa."],
  ["nghe", "earth", "epic", "round", "bear", "cloud", "stars", ["#e8916b", "#fde7d6", "#9a3412"],
    ["Nghê Đất Nhỏ", "Claypup"], ["Nghê Đất Nung", "Terracub"], ["Nghê Thần Hộ Vệ", "Terraguard"], "I love guarding my friends.", "Tớ thích bảo vệ bạn bè."],
  // ---- Kim ----
  ["bolty", "metal", "common", "box", "none", "none", "none", ["#9ca3af", "#e5e7eb", "#475569"],
    ["Bù-Lông", "Bolty"], ["Thép-Nhí", "Steely"], ["Thiết-Giáp", "Titan-Fe"], "I love helping my friends.", "Tớ thích giúp đỡ bạn bè."],
  ["coppy", "metal", "common", "bean", "none", "none", "none", ["#d97745", "#fde3c8", "#9a3412"],
    ["Cuộn-Dây", "Coppy"], ["Tia-Chớp", "Volty"], ["Lôi-Thần Đồng", "Aero-Cu"], "I love running and beeping!", "Tớ thích chạy nhảy và kêu bíp bíp!"],
  ["silvy", "metal", "rare", "drop", "none", "none", "none", ["#e2e8f0", "#f8fafc", "#64748b"],
    ["Giọt-Bạc", "Silvy"], ["Gương-Sáng", "Lumi-Ag"], ["Ngân-Hà", "Astro-Ag"], "I love keeping things tidy.", "Tớ thích giữ mọi thứ gọn gàng."],
  ["goldy", "metal", "epic", "round", "none", "none", "none", ["#facc15", "#fef9c3", "#b45309"],
    ["Hạt-Nắng", "Goldy"], ["Hoàng-Kim", "Aureo"], ["Thái-Dương", "Sol-Au"], "I love cheering everyone on.", "Tớ thích cổ vũ mọi người."],
];

const ROBOT_OF: Record<string, RobotKind> = { bolty: "iron", coppy: "copper", silvy: "silver", goldy: "gold" };

export const PET_LINES: PetLine[] = ROWS.map(
  ([id, element, rarity, body, ears, tail, pattern, colors, s1, s2, s3, likesEn, likesVi]) => ({
    id, element, rarity, body, ears, tail, pattern, colors, stages: [s1, s2, s3], likesEn, likesVi,
    ...(ROBOT_OF[id] ? { robot: ROBOT_OF[id] } : {}),
  })
);

const BY_ID = new Map(PET_LINES.map((l) => [l.id, l]));
export function findPetLine(id: string): PetLine | undefined {
  return BY_ID.get(id);
}

export const STAGE_VI = ["Bé con", "Thiếu niên", "Trưởng thành"];

/* ---------- Hồ sơ: tuyệt chiêu, điều thú vị, chỉ số ---------- */

/** [tuyệt chiêu tiếng Anh, tuyệt chiêu tiếng Việt, điều thú vị] */
const PROFILE: Record<string, [string, string, string]> = {
  mossmiu: ["Leaf Swirl", "Lốc Lá Xanh", "Miu Mầm hay nằm phơi nắng trên lá chuối để \"sạc\" năng lượng."],
  clover: ["Clover Kick", "Cú Đá Ba Lá", "Thỏ Cỏ Non tin rằng ai tìm được cỏ bốn lá sẽ gặp may."],
  budbear: ["Seed Shower", "Mưa Hạt Giống", "Mỗi bước chân của Gấu Đại Thụ làm mọc lên một bông hoa nhỏ."],
  lotus: ["Lotus Wave", "Sóng Sen Hồng", "Thần Sen Hồ chỉ sống ở hồ nước thật trong — giữ ao hồ sạch là giúp bạn ấy đấy!"],
  ember: ["Ember Dash", "Lao Tàn Lửa", "Đuôi Cáo Tàn Lửa ấm như một chiếc lò sưởi nhỏ vào mùa đông."],
  toasty: ["Toast Blast", "Bánh Mì Bùng Nổ", "Rồng Bánh Mì canh lửa rất giỏi, chưa làm cháy chiếc bánh nào."],
  cinder: ["Campfire Roar", "Tiếng Gầm Lửa Trại", "Gấu Than Hồng thích kể chuyện vui bên lửa trại."],
  phoenix: ["Sunrise Flare", "Bình Minh Rực Lửa", "Mỗi sáng, Phượng Hoàng Lửa là người đầu tiên chào Mặt Trời."],
  bubbly: ["Bubble Barrage", "Mưa Bong Bóng", "Hải Cẩu Bọt thổi được bong bóng to bằng cả quả bóng đá."],
  ripple: ["River Spin", "Xoáy Nước Suối", "Rái cá thật ngủ nổi trên mặt nước và nắm tay nhau để không bị trôi."],
  pebble: ["Ice Slide", "Trượt Băng Thần Tốc", "Chim cánh cụt thật trượt bằng bụng trên băng còn nhanh hơn đi bộ."],
  coral: ["Reef Glow", "Ánh Sáng Rạn San Hô", "Sứa San Hô phát sáng nhẹ để dẫn đường cho cá nhỏ trong đêm."],
  zippy: ["Zap Buzz", "Vo Ve Tia Điện", "Bọ Tia Nhỏ bay nhanh tới mức chỉ thấy một vệt sáng tím."],
  static: ["Quill Spark", "Gai Tia Lửa", "Đừng xoa lông Nhím Tĩnh Điện vào ngày hanh khô — tóc em sẽ dựng đứng đấy!"],
  neon: ["Aurora Beam", "Tia Cực Quang", "Sừng Kỳ Lân Đèn đổi màu theo tâm trạng của bạn ấy."],
  puffin: ["Gale Wing", "Cánh Gió Lốc", "Chim Gió Con tập bay bằng cách nhảy theo những cơn gió nhẹ."],
  dandy: ["Wish Whirl", "Lốc Điều Ước", "Mỗi sợi lông của Thỏ Bồ Công Anh mang theo một điều ước tốt lành."],
  kitewing: ["Sky Glide", "Lượn Bầu Trời", "Cáo Diều lượn được cả buổi chiều mà không cần vỗ cánh."],
  owlet: ["Moon Hoot", "Tiếng Cú Ánh Trăng", "Cú Bông đọc sách dưới ánh trăng và nhớ hết mọi từ mới."],
  pebbo: ["Pebble Roll", "Lăn Đá Cuội", "Đá Cuội Con sưu tầm những viên đá có hình trái tim."],
  shelly: ["Shell Guard", "Khiên Vỏ Ốc", "Ốc Lâu Đài đi chậm nhưng chưa bao giờ bỏ cuộc giữa đường."],
  crystal: ["Gem Charge", "Húc Pha Lê", "Sừng Tê Pha Lê lấp lánh bảy màu khi có nắng chiếu vào."],
  twinkle: ["Twinkle Pounce", "Vồ Lấp Lánh", "Mèo Sao Nhỏ đếm được hơn một trăm ngôi sao mỗi đêm."],
  comet: ["Comet Tail", "Đuôi Sao Chổi", "Khi Cáo Sao Chổi chạy, phía sau để lại một vệt bụi sao."],
  celestia: ["Starfall", "Mưa Sao Băng", "Hươu Sao Mai xuất hiện lúc trời vừa hửng sáng, khi sao Mai còn sáng nhất."],
  fluff: ["Cotton Cloud", "Mây Bông Gòn", "Ôm Cừu Mây Hồng một cái là ngủ ngon cả đêm."],
  mochi: ["Lullaby Wave", "Sóng Ru Ngủ", "Mèo Mochi mềm như bánh mochi và kêu \"rừ rừ\" như hát ru."],
  lumi: ["Moonbeam Dance", "Vũ Điệu Ánh Trăng", "Tiên Đom Đóm thắp sáng cả khu rừng chỉ bằng một cái vẫy tay."],
  molly: ["Tunnel Strike", "Đòn Đường Hầm", "Chuột chũi thật mỗi ngày đào được đường hầm dài khoảng 20 mét."],
  sandkit: ["Sand Storm", "Bão Cát Vàng", "Đôi tai to giúp Cáo Cát toả bớt hơi nóng, giống loài cáo fennec ở sa mạc."],
  paddy: ["Field Quake", "Rung Chuyển Đồng Ruộng", "Trên mai Rùa Đồng Ruộng mọc cả một luống rau nhỏ."],
  nghe: ["Terracotta Shield", "Khiên Đất Nung", "Nghê là linh vật canh giữ đình, chùa trong văn hoá Việt Nam."],
  bolty: ["Iron Roll", "Lăn Tròn Thép", "Sắt (ký hiệu Fe) bị nam châm hút. Cầu, đường ray và nhà cao tầng đều cần thép làm từ sắt."],
  coppy: ["Copper Zap", "Tia Điện Đồng", "Đồng (ký hiệu Cu) dẫn điện rất tốt, nên dây điện trong nhà em thường làm bằng đồng."],
  silvy: ["Mirror Beam", "Tia Gương Bạc", "Bạc (ký hiệu Ag) phản chiếu ánh sáng tốt nhất trong các kim loại — ngày xưa người ta tráng bạc sau tấm kính để làm gương."],
  goldy: ["Golden Laser", "Tia Laser Vàng", "Vàng (ký hiệu Au) gần như không bị gỉ, nên đồ vàng cổ hàng nghìn năm tuổi vẫn sáng bóng."],
};

/** Kỹ năng phiêu lưu và hình dáng 3 cấp — theo Bách khoa 36 loài */
const ADVENTURE: Record<string, { skillVi: string; looksVi: [string, string, string] }> = {
  bolty: { skillVi: "Nâng vật nặng, che chắn cho bạn và tự tính toán giải câu đố cơ học khó.", looksVi: ["Khối lập phương bo tròn bằng sắt xám, ốc vít nhỏ trên đầu, mắt LED to tròn, hay cuộn tròn lăn đi.", "Cao lớn hơn, chạy bằng bánh xích mini, đội mũ bảo hộ thép, tay kẹp cơ khí.", "Hiệp sĩ tương lai bằng thép bóng loáng có mạch xanh dương phát sáng, cánh tay biến hoá đa năng."] },
  coppy: { skillVi: "Sạc năng lượng cho cửa và máy móc hỏng, xử lý dữ liệu siêu tốc, mở khoá hệ thống điện.", looksVi: ["Cục pin tròn màu đồng đỏ, hai ăng-ten lò xo rung rinh, phát tia lửa vui mắt.", "Thân thuôn khí động học, đi giày trượt phản lực, tay gắn tụ điện.", "Đồng ánh kim kết hợp kính trong suốt, đôi cánh năng lượng điện từ bay lượn."] },
  silvy: { skillVi: "Chiếu đèn trong bóng tối, phát hologram 3D gợi ý đáp án, tạo lá chắn ánh sáng và giải mã chữ cổ.", looksVi: ["Giọt nước bạc bóng bay lơ lửng, màn hình mặt kính hiện emoji sinh động.", "Có thêm vòng cảm biến xoay quanh thân.", "Phi hành gia tương lai thanh thoát, vỏ bạc ánh cầu vồng."] },
  goldy: { skillVi: "Dùng tia laser vàng vẽ cầu nối, sửa đồ vỡ và cộng hưởng tăng sức mạnh cho cả đội.", looksVi: ["Ngôi sao mũm mĩm bằng vàng đội vương miện mini hơi lệch, hay nhảy tưng tưng.", "Tiểu hoàng tử rô-bốt nhanh nhẹn với áo choàng năng lượng ngắn.", "Oai vệ mà thân thiện, kết hợp vàng kim và lõi pha lê phát sáng ở ngực."] },
  mossmiu: { skillVi: "Đánh hơi tìm kho báu chôn dưới đất và leo cây hái vật phẩm trên cao.", looksVi: ["Mèo con đáng yêu có chồi non trên đầu.", "Mèo khoác áo choàng lá xanh, đuôi hình chiếc lá.", "Mèo linh thú oai vệ với bờm lá rậm và hoa dại nở rộ."] },
  clover: { skillVi: "Giúp tìm được vật phẩm hiếm và nhảy cao qua các bụi gai.", looksVi: ["Thỏ bông xanh nhạt, tai ngắn mũm mĩm.", "Thỏ có đuôi hình cỏ ba lá may mắn.", "Thỏ thanh thoát với vòng hoa rực rỡ quanh cổ, chạy để lại vệt hoa."] },
  budbear: { skillVi: "Húc đổ thân cây mục chắn đường và tạo vùng nghỉ ngơi hồi năng lượng.", looksVi: ["Gấu con tròn xoe đội nụ hoa trên đầu.", "Gấu lớn hơn có hoa nở trên vai.", "Gấu khổng lồ hiền lành, lưng mang cả một tán cây nhỏ toả bóng mát."] },
  lotus: { skillVi: "Tạo thảm lá sen khổng lồ giúp em đi bộ qua sông hồ.", looksVi: ["Cá vàng nhỏ đội lá sen như chiếc ô.", "Cá lớn vây xoè hình cánh hoa sen hồng.", "Linh thú cá rồng uyển chuyển bay lơ lửng trên mặt nước, toả hương thơm."] },
  ember: { skillVi: "Soi sáng cả vùng rộng trong đêm và sưởi ấm khi đi qua vùng tuyết.", looksVi: ["Cáo nhỏ có chóp đuôi phát sáng như que diêm.", "Cáo nhanh nhẹn với đuôi lửa hồng bồng bềnh.", "Cáo rực rỡ có vòng hào quang mặt trời sau lưng."] },
  toasty: { skillVi: "Nấu đồ ăn dã ngoại giúp cả đội chạy nhanh hơn và thân nhau hơn.", looksVi: ["Rồng mũm mĩm màu vàng ruộm như ổ bánh mì mới nướng.", "Rồng đeo tạp dề lửa, bụng tròn ấm áp.", "Rồng đầu bếp vạm vỡ với đôi cánh toả hơi ấm dễ chịu."] },
  cinder: { skillVi: "Làm tan nhanh những tảng băng khổng lồ chặn cửa hang.", looksVi: ["Gấu đen nhỏ có những đốm than đỏ lấp lánh.", "Gấu cầm ngọn đuốc lửa ở tay.", "Gấu oai phong với lớp giáp đá dung nham phát sáng ấm áp."] },
  phoenix: { skillVi: "Đốt cháy chướng ngại vật gai góc và hồi năng lượng tức thì cho cả đội.", looksVi: ["Chim sẻ nhỏ lông cam, hay hắt xì ra tia lửa nhỏ.", "Chim ưng đỏ rực có mào lửa.", "Phượng hoàng lộng lẫy với sải cánh rực sáng bầu trời."] },
  bubbly: { skillVi: "Chở em lướt trên mặt nước, vượt qua các dòng chảy xiết.", looksVi: ["Hải cẩu trắng tròn hay thổi bong bóng nước.", "Hải cẩu lướt sóng có bờm bọt biển.", "Hải cẩu vương giả đội vương miện vỏ sò, lướt đi cực nhanh."] },
  ripple: { skillVi: "Phun tia nước mạnh để xoay bánh xe nước hoặc rửa sạch bùn đất.", looksVi: ["Rái cá nhỏ ôm viên đá cuội ướt.", "Rái cá đeo khăn choàng nước trong suốt.", "Rái cá mạnh mẽ điều khiển hai dòng nước xoáy quanh tay."] },
  pebble: { skillVi: "Tạo cầu băng tạm thời trên mặt nước và trượt tuyết siêu tốc.", looksVi: ["Chim cánh cụt béo tròn đội mũ tuyết.", "Cụt trượt băng chuyên nghiệp với đôi cánh sắc nét.", "Vua cánh cụt khoác áo choàng băng pha lê oai nghiêm."] },
  coral: { skillVi: "Tạo bong bóng khí giúp em lặn xuống đáy biển tìm kho báu.", looksVi: ["Sứa nhỏ màu hồng san hô phát sáng nhẹ.", "Sứa trong suốt mang viên ngọc trai lấp lánh bên trong.", "Sứa khổng lồ lung linh như chiếc đèn chùm đại dương."] },
  zippy: { skillVi: "Chui vào các đường ống nhỏ để bật công tắc điện từ bên trong.", looksVi: ["Bọ cánh cứng mini có cặp râu hình tia sét.", "Bọ vỏ tím ánh kim phát ra tiếng lách tách.", "Bọ chiến binh có cánh năng lượng điện từ cực ngầu."] },
  static: { skillVi: "Cuộn tròn lăn siêu tốc để thu thập vật phẩm và phá các hộp gỗ.", looksVi: ["Nhím tròn xoe, lông dựng đứng vì tĩnh điện.", "Nhím có gai phát sáng vàng rực.", "Nhím rực rỡ với bộ gai toả tia điện bảy sắc cầu vồng."] },
  neon: { skillVi: "Giúp em di chuyển nhanh hơn và bật cùng lúc nhiều trụ năng lượng.", looksVi: ["Ngựa con có chiếc sừng nhỏ phát sáng như bóng đèn.", "Kỳ lân có bờm tia chớp phóng khoáng.", "Kỳ lân uy nghi với dải cực quang uốn lượn theo mỗi bước chạy."] },
  puffin: { skillVi: "Bay lên cao để mở rộng bản đồ xung quanh và thổi bay sương mù.", looksVi: ["Chim non màu xanh ngọc, cánh nhỏ hay vỗ lạch bạch.", "Chim én thon gọn lướt gió êm ái.", "Đại bàng xanh với đôi cánh tạo luồng gió xoáy mạnh mẽ."] },
  dandy: { skillVi: "Tạo luồng gió nâng giúp em nhảy lên các vách đá cao.", looksVi: ["Thỏ có đuôi xù trắng như bông bồ công anh.", "Thỏ dùng tai dài làm cánh quạt, bay lơ lửng trên mây.", "Thỏ năng động lướt đi trên một cơn lốc nhỏ êm ái."] },
  kitewing: { skillVi: "Giúp em lướt từ đỉnh núi xuống thung lũng an toàn.", looksVi: ["Cáo nhỏ có màng cánh giữa chân trước và chân sau.", "Cáo chao lượn điệu nghệ như cánh diều.", "Cáo thanh lịch với dải lụa gió quấn quanh người."] },
  owlet: { skillVi: "Đưa ra gợi ý thông minh khi em gặp câu đố khó.", looksVi: ["Cú mèo tròn như cục bông, mắt to ngơ ngác.", "Cú đeo kính tri thức bằng lông vũ.", "Cú hoàng gia lông ánh bạc, đôi mắt nhìn xuyên màn đêm."] },
  pebbo: { skillVi: "Đẩy khối đá nặng vào đúng chỗ để giải đố và che chắn đá lở.", looksVi: ["Viên đá cuội có hai mắt to tròn và tay chân nhỏ xíu.", "Khối đá lớn thân thiện, có rêu xanh mọc trên vai.", "Người khổng lồ đá hiền hoà, trên đầu có chỏm tuyết nhỏ."] },
  shelly: { skillVi: "Biến thành chiếc lều an toàn cho em trú khi gặp bão cát hay mưa lớn.", looksVi: ["Ốc sên mang vỏ đá cuội nặng trịch nhưng vẫn cố bò.", "Ốc có vỏ hình tháp canh kiên cố.", "Ốc khổng lồ mang cả một lâu đài cổ tích thu nhỏ trên lưng."] },
  crystal: { skillVi: "Húc vỡ tường đá cứng nhất và dò tìm mỏ pha lê tiến hoá ẩn giấu.", looksVi: ["Tê giác con có chiếc sừng pha lê trong suốt.", "Tê giác có tinh thể thạch anh tím mọc dọc sống lưng.", "Tê giác lấp lánh toàn thân như kim cương."] },
  twinkle: { skillVi: "Chiếu tia sáng chỉ đường tới rương kho báu hoặc nhiệm vụ tiếp theo.", looksVi: ["Mèo đen có đốm sáng hình ngôi sao trên trán.", "Mèo có các đường nối chòm sao phát sáng trên thân.", "Mèo huyền bí với bộ lông chứa cả dải ngân hà lấp lánh."] },
  comet: { skillVi: "Lướt dịch chuyển tức thời qua khe vực nhỏ hoặc tường rào.", looksVi: ["Cáo nhỏ chạy nhanh để lại vệt bụi sáng mờ.", "Cáo có chiếc đuôi dài rực sáng như sao băng.", "Cáo uyển chuyển với chiếc đuôi bồng bềnh sắc tím hồng của tinh vân."] },
  celestia: { skillVi: "Mở các cổng dịch chuyển cổ đại và biến bầu trời thành đêm sao tuyệt đẹp.", looksVi: ["Hươu con có cặp sừng nhú lên hai ngôi sao nhỏ.", "Hươu thanh cao với gạc phát sáng rực rỡ.", "Linh thú hươu tráng lệ, cặp gạc nâng cả một hành tinh nhỏ xoay tròn."] },
  fluff: { skillVi: "Tạo chiếc nệm mây êm giúp em nhảy từ trên cao xuống không bị đau.", looksVi: ["Cừu con lông bông màu hồng phấn như kẹo bông gòn.", "Cừu bay lơ lửng trên đám mây nhỏ, đeo chuông vàng.", "Cừu lộng lẫy với bộ lông chuyển màu cầu vồng dịu mắt."] },
  mochi: { skillVi: "Hát ru cho các sinh vật chắn đường ngủ say để em đi qua nhẹ nhàng.", looksVi: ["Mèo trắng mũm mĩm, mềm dẻo như bánh mochi.", "Mèo đội mũ ngủ hình trăng khuyết, hay ôm gối.", "Mèo thần bí nằm nghỉ trên vầng trăng lưỡi liềm bay lơ lửng."] },
  lumi: { skillVi: "Nhìn thấy lối đi tàng hình và mở khoá những vùng đất cổ tích ẩn giấu.", looksVi: ["Đom đóm tròn xoe toả ánh sáng pastel dịu nhẹ.", "Đom đóm có đôi cánh ren lung linh như ánh trăng.", "Nàng tiên đom đóm nhỏ nhắn cầm đũa phép sao, rắc bụi lấp lánh."] },
  molly: { skillVi: "Đào đường hầm ngắn xuyên qua tường đất hoặc bụi rậm để mở lối đi tắt.", looksVi: ["Chuột chũi nhỏ màu nâu đất, mũi hồng, hai bàn tay hơi quá khổ.", "Đeo kính bảo hộ và mũ có đèn pin nhỏ, móng vuốt cứng cáp.", "Khoác áo choàng thám hiểm, đội vương miện đồng mini, đôi tay bọc giáp đào đất."] },
  sandkit: { skillVi: "Giúp em đi qua vùng cát lún an toàn và quét sạch cát phủ trên các rương cổ.", looksVi: ["Cáo tai to màu vàng kem, chóp đuôi hay vương bụi cát.", "Cáo nhanh nhẹn quấn khăn choàng vải thô, đuôi xù như cồn cát.", "Cáo thanh thoát có hoa văn sóng cát phát sáng nhẹ, đi không để lại dấu chân."] },
  paddy: { skillVi: "Tạo bậc thang đất giúp em leo vách cao và làm lá chắn vững chắc trước gió cát.", looksVi: ["Rùa con có chiếc mai màu đất phù sa mịn màng.", "Trên mai mọc lên những thửa ruộng bậc thang mini xanh mướt.", "Rùa khổng lồ hiền lành, mang cả một ngọn đồi nhỏ có lối mòn và cỏ hoa trên lưng."] },
  nghe: { skillVi: "Toả vòng sáng bình an xua tan sương mù, mở khoá đền đài cổ và bảo vệ cả đội.", looksVi: ["Nghê con mũm mĩm nặn từ đất sét mềm, mắt to tròn, miệng cười tươi theo nét điêu khắc dân gian.", "Lên màu gốm đất nung đỏ ấm, chạm hoa văn mây xoắn, cổ đeo lục lạc đồng.", "Linh thú nghê oai vệ mà hiền hậu, gốm tráng men ngọc viền vàng, bờm uốn lượn như mây trời."] },
};

/** Truyền thuyết của Bộ Tứ Linh Thú Siêu Hiếm */
const LEGEND_VI: Record<string, string> = {
  phoenix: "Biểu tượng của lòng dũng cảm và nguồn năng lượng bất tận.",
  celestia: "Linh thú dẫn đường của bầu trời đêm, nâng đỡ hành tinh nhỏ giữa cặp gạc.",
  lumi: "Sứ giả của những giấc mơ ngọt ngào.",
  nghe: "Lấy cảm hứng từ linh vật Nghê canh đình chùa Việt Nam.",
};

/** Tính cách, biệt danh dòng và mô tả từng dạng — hiện có cho 4 dòng rô-bốt hệ Kim */
interface Persona {
  /** Ví dụ "Sắt · Iron · Fe" */
  kindVi: string;
  titleVi: string;
  traitVi: string;
  stagesVi: [string, string, string];
}

const PERSONA: Record<string, Persona> = {
  bolty: {
    kindVi: "Sắt · Iron · Fe",
    titleVi: "Người Bảo Vệ Tận Tụy",
    traitVi: "Thật thà, chăm chỉ, lúc nhỏ hơi hậu đậu nhưng cực kỳ đáng tin cậy.",
    stagesVi: [
      "Khối sắt bo tròn, chỏm tóc là một con ốc vít, mắt LED to tròn. Khi vội thì cuộn tròn lăn đi.",
      "Chạy bằng bánh xích mini, đội mũ bảo hộ thép. Tay kẹp cơ khí nâng được đồ nặng và che chắn cho bạn.",
      "Hiệp sĩ tương lai với giáp thép bóng loáng và mạch sáng xanh. Tay biến thành nhiều dụng cụ, giỏi giải câu đố cơ học.",
    ],
  },
  coppy: {
    kindVi: "Đồng · Copper · Cu",
    titleVi: "Tia Chớp Năng Lượng",
    traitVi: "Hiếu động, tò mò, thích chạy nhảy và hay kêu \"bíp bíp\" vui tai.",
    stagesVi: [
      "Nhỏ như cục pin tròn màu đồng đỏ, hai ăng-ten lò xo rung rinh theo cảm xúc. Lúc vui bắn ra tia điện nhỏ như pháo bông, không hại ai.",
      "Thân thuôn gọn, đi giày trượt phản lực. Hai tay gắn tụ điện để sạc năng lượng cho cỗ máy bị hỏng.",
      "Đồng ánh kim kết hợp kính trong suốt, có đôi cánh năng lượng để bay lượn và điều khiển dòng điện.",
    ],
  },
  silvy: {
    kindVi: "Bạc · Silver · Ag",
    titleVi: "Nhà Thông Thái Ánh Sáng",
    traitVi: "Nhẹ nhàng, tinh tế, thích quan sát và luôn giữ mọi thứ gọn gàng.",
    stagesVi: [
      "Giọt nước bạc bóng loáng bay lơ lửng sát đất. Không có tay chân, mặt là màn hình kính hiện biểu cảm.",
      "Có thêm vòng cảm biến xoay quanh thân, biết chiếu đèn chỗ tối và chiếu hình 3D (hologram) để gợi ý.",
      "Thanh thoát như phi hành gia tương lai, vỏ bạc ánh cầu vồng. Tạo được lá chắn ánh sáng và giải mã chữ cổ.",
    ],
  },
  goldy: {
    kindVi: "Vàng · Gold · Au",
    titleVi: "Thủ Lĩnh Sáng Tạo",
    traitVi: "Ấm áp, tự tin, thích truyền cảm hứng và luôn muốn toả sáng.",
    stagesVi: [
      "Tròn trịa như ngôi sao mũm mĩm bằng vàng, đội vương miện mini hơi lệch, nhảy tưng tưng đầy phấn khích.",
      "Nhanh nhẹn như tiểu hoàng tử rô-bốt, có áo choàng năng lượng. Dùng tia laser vàng \"vẽ\" cầu nối và sửa đồ vỡ.",
      "Oai vệ mà thân thiện, lõi pha lê sáng ở ngực. Cộng hưởng sức mạnh giúp các bạn rô-bốt khác cùng mạnh lên.",
    ],
  },
};

export interface PetProfile {
  moveEn: string;
  moveVi: string;
  factVi: string;
  persona?: Persona;
  /** Kỹ năng phiêu lưu */
  skillVi: string;
  /** Hình dáng 3 cấp */
  looksVi: [string, string, string];
  /** Truyền thuyết — chỉ có ở Bộ Tứ Linh Thú Siêu Hiếm */
  legendVi?: string;
}

export function petProfile(line: PetLine): PetProfile {
  const p = PROFILE[line.id] ?? ["Tackle", "Húc Nhẹ", ""];
  const adv = ADVENTURE[line.id] ?? { skillVi: "", looksVi: ["", "", ""] as [string, string, string] };
  return { moveEn: p[0], moveVi: p[1], factVi: p[2], persona: PERSONA[line.id], skillVi: adv.skillVi, looksVi: adv.looksVi, legendVi: LEGEND_VI[line.id] };
}

/** Đường dẫn tranh minh hoạ; small = bản 128px cho ô nhỏ */
export function petArtSrc(lineId: string, stage: 0 | 1 | 2, small = false): string {
  return `/pets/${lineId}-${stage}${small ? "-s" : ""}.webp`;
}

export interface PetStats {
  power: number;
  speed: number;
  guard: number;
  smart: number;
  heightCm: number;
  weightKg: number;
}

export const STAT_VI: Record<"power" | "speed" | "guard" | "smart", string> = {
  power: "Sức mạnh",
  speed: "Tốc độ",
  guard: "Phòng thủ",
  smart: "Thông minh",
};

const STAT_BIAS: Record<PetElement, [number, number, number, number]> = {
  leaf: [0, 0, 5, 5],
  fire: [12, 5, -5, 0],
  water: [3, 3, 3, 3],
  spark: [3, 12, -5, 2],
  wind: [0, 14, -4, 2],
  rock: [6, -8, 14, 0],
  star: [2, 4, 0, 10],
  dream: [-3, 0, 3, 13],
  earth: [8, -6, 12, 0],
  metal: [6, 0, 12, 2],
};

/** Chỉnh thêm theo tính cách từng dòng rô-bốt */
const LINE_BIAS: Record<string, [number, number, number, number]> = {
  bolty: [2, -4, 8, -2],
  coppy: [-2, 12, -10, 0],
  silvy: [-10, 0, -10, 20],
  goldy: [8, 0, -14, 6],
};

function hashUnit(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

/** Chỉ số vui (0–100) theo loài và dạng tiến hoá — chỉ để xem, không ảnh hưởng điểm thi đấu */
export function petStats(line: PetLine, stage: 0 | 1 | 2): PetStats {
  const base = [22, 46, 70][stage] + (line.rarity === "epic" ? 8 : line.rarity === "rare" ? 4 : 0);
  const lb = LINE_BIAS[line.id] ?? [0, 0, 0, 0];
  const bias = STAT_BIAS[line.element].map((b, i) => b + lb[i]);
  const stat = (i: number, key: string) => Math.max(5, Math.min(100, Math.round(base + bias[i] + (hashUnit(`${line.id}:${key}`) - 0.5) * 14)));
  const size = { round: 1, bean: 1.1, pear: 1.25, box: 1.05, drop: 0.9 }[line.body];
  return {
    power: stat(0, "p"),
    speed: stat(1, "s"),
    guard: stat(2, "g"),
    smart: stat(3, "m"),
    heightCm: Math.round([18, 34, 60][stage] * size * (0.85 + hashUnit(`${line.id}:h`) * 0.3)),
    weightKg: Math.round([1.5, 6, 18][stage] * size * (0.8 + hashUnit(`${line.id}:w`) * 0.4) * 10) / 10,
  };
}

