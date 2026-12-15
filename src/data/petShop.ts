/**
 * Ngọc 💠 và Cửa hàng Bạn Đồng Hành.
 * Ngọc là phần thưởng riêng cho việc học (khác tiền vàng — tiền vàng để đổi quà thật với bố mẹ).
 * Ngọc chỉ dùng để mua đồ cho thú cưng: bánh năng lượng, mũ, đồ cầm tay, phông nền, Pha lê Cầu Vồng.
 */

export const GEM_EMOJI = "💠";
export const GEM_VI = "Ngọc";

/** Các nguồn Ngọc (máy chủ cộng) */
export const GEMS = {
  /** Mở Rương Kho Báu hằng ngày */
  dailyChest: 2,
  /** Mỗi thử thách làm thêm ngoài 3 cái bắt buộc (tối đa 3) */
  extraQuest: 1,
  extraQuestMax: 3,
  weeklyChest: 5,
  familyChest: 3,
  milestone: 5,
  /** Học Bài đạt từ 70%: +1, đạt 100%: +2; tối đa 4 lượt tính Ngọc mỗi ngày */
  study: 1,
  studyPerfect: 2,
  studyMaxPerDay: 4,
  /** Nhận huy hiệu mới / lên cấp */
  badge: 3,
  levelUp: 2,
} as const;

export type ShopKind = "treat" | "hat" | "held" | "background" | "crystal";

export interface ShopItem {
  id: string;
  kind: ShopKind;
  emoji: string;
  vi: string;
  en: string;
  price: number;
  /** Bánh: cộng năng lượng */
  energy?: number;
  /** Phông nền: lớp màu Tailwind */
  bg?: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  // Bánh năng lượng (dùng ngay cho một bạn)
  { id: "cookie", kind: "treat", emoji: "🍪", vi: "Bánh quy năng lượng", en: "Energy cookie", price: 3, energy: 2 },
  { id: "cake", kind: "treat", emoji: "🍰", vi: "Bánh kem sao", en: "Star cake", price: 7, energy: 5 },
  { id: "fruit", kind: "treat", emoji: "🍓", vi: "Giỏ trái cây", en: "Fruit basket", price: 5, energy: 3 },
  // Mũ / đồ đội đầu
  { id: "bow", kind: "hat", emoji: "🎀", vi: "Nơ xinh", en: "Pretty bow", price: 8 },
  { id: "cap", kind: "hat", emoji: "🧢", vi: "Mũ lưỡi trai", en: "Baseball cap", price: 10 },
  { id: "flower", kind: "hat", emoji: "🌸", vi: "Vòng hoa", en: "Flower crown", price: 12 },
  { id: "sunhat", kind: "hat", emoji: "👒", vi: "Mũ rộng vành", en: "Sun hat", price: 12 },
  { id: "tophat", kind: "hat", emoji: "🎩", vi: "Mũ ảo thuật", en: "Top hat", price: 15 },
  { id: "grad", kind: "hat", emoji: "🎓", vi: "Mũ tốt nghiệp", en: "Graduation cap", price: 20 },
  { id: "crown", kind: "hat", emoji: "👑", vi: "Vương miện", en: "Crown", price: 30 },
  // Đồ cầm tay / bạn nhỏ đi kèm
  { id: "balloon", kind: "held", emoji: "🎈", vi: "Bóng bay", en: "Balloon", price: 6 },
  { id: "ball", kind: "held", emoji: "⚽", vi: "Quả bóng", en: "Ball", price: 8 },
  { id: "book", kind: "held", emoji: "📚", vi: "Chồng sách", en: "Books", price: 10 },
  { id: "kite", kind: "held", emoji: "🪁", vi: "Diều", en: "Kite", price: 12 },
  { id: "wand", kind: "held", emoji: "🪄", vi: "Đũa phép", en: "Magic wand", price: 15 },
  { id: "trophy", kind: "held", emoji: "🏆", vi: "Cúp vàng", en: "Gold trophy", price: 25 },
  // Phông nền nhà của bạn đồng hành
  { id: "meadow", kind: "background", emoji: "🌿", vi: "Đồng cỏ", en: "Meadow", price: 10, bg: "from-lime-100 to-emerald-200 dark:from-emerald-950 dark:to-lime-900" },
  { id: "beach", kind: "background", emoji: "🏖️", vi: "Bãi biển", en: "Beach", price: 12, bg: "from-sky-100 to-amber-100 dark:from-sky-950 dark:to-amber-900" },
  { id: "sakura", kind: "background", emoji: "🌸", vi: "Vườn hoa anh đào", en: "Cherry garden", price: 15, bg: "from-pink-100 to-rose-200 dark:from-pink-950 dark:to-rose-900" },
  { id: "night", kind: "background", emoji: "🌙", vi: "Trời sao", en: "Starry night", price: 15, bg: "from-indigo-200 to-violet-300 dark:from-indigo-950 dark:to-violet-900" },
  { id: "candy", kind: "background", emoji: "🍭", vi: "Lâu đài kẹo", en: "Candy castle", price: 18, bg: "from-fuchsia-100 to-amber-100 dark:from-fuchsia-950 dark:to-amber-900" },
  { id: "space", kind: "background", emoji: "🚀", vi: "Vũ trụ", en: "Outer space", price: 25, bg: "from-slate-700 to-indigo-900 dark:from-slate-900 dark:to-indigo-950" },
  // Pha lê Cầu Vồng (giới hạn mỗi tuần để học vẫn là con đường chính)
  { id: "rainbow", kind: "crystal", emoji: "🌈", vi: "Pha lê Cầu Vồng", en: "Rainbow crystal", price: 25 },
];

export const TREATS_PER_DAY = 3;
export const CRYSTALS_PER_WEEK = 2;

export const SHOP_KIND_VI: Record<ShopKind, string> = {
  treat: "🍪 Bánh năng lượng",
  hat: "🎩 Mũ & đồ đội đầu",
  held: "🎈 Đồ chơi đi kèm",
  background: "🏞️ Phông nền",
  crystal: "🌈 Pha lê",
};

export function findShopItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((i) => i.id === id);
}

export interface PetGear {
  hat?: string;
  held?: string;
}

/** Dòng lịch sử Ngọc */
export interface GemEntry {
  date: string;
  gems: number;
  note: string;
}
