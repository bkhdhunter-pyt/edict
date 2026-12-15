import {
  ALBUMS,
  CARDS,
  RARITY_INFO,
  activeSeasons,
  cardsInAlbum,
  isDeedOnly,
  seasonOfCard,
  type CardDef,
  type CardRarity,
} from "@/data/cards";

import type { PetState } from "@/lib/pets";

/**
 * Tiền vàng, Rương Kho Báu, Cửa hàng đổi quà và giới hạn giờ học.
 * Dùng chung cho máy chủ và trình duyệt (không có gì phụ thuộc môi trường).
 */

/* ---------- Rương hằng ngày ---------- */

/** Tỉ lệ ra 1..5 tiền vàng (%), tổng 100 */
export const CHEST_ODDS: ReadonlyArray<[coins: number, percent: number]> = [
  [1, 30],
  [2, 30],
  [3, 20],
  [4, 12],
  [5, 8],
];

/** 3 ngày liền chỉ được 1 đồng thì lần sau chắc chắn từ 3 đồng trở lên */
export const PITY_STREAK = 3;

function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Số ngẫu nhiên 0..1 cố định theo hạt giống (mở lại trang không ra kết quả khác) */
export function seededUnit(seed: string): number {
  let t = hashString(seed) + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * Tung rương: luôn ra ít nhất 1 đồng.
 * `recent` là số tiền vàng các lần mở rương gần nhất (mới nhất ở cuối).
 */
export function rollChestCoins(seed: string, recent: number[]): number {
  const unlucky =
    recent.length >= PITY_STREAK && recent.slice(-PITY_STREAK).every((c) => c <= 1);
  const odds = unlucky ? CHEST_ODDS.filter(([c]) => c >= 3) : CHEST_ODDS;
  const total = odds.reduce((s, [, p]) => s + p, 0);
  let roll = seededUnit(seed) * total;
  for (const [coins, p] of odds) {
    if (roll < p) return coins;
    roll -= p;
  }
  return odds[odds.length - 1][0];
}

/* ---------- Ví tiền vàng của từng bé ---------- */

export interface CoinEntry {
  /** Ngày nhận (YYYY-MM-DD) */
  date: string;
  coins: number;
  kind: "chest" | "bonus" | "weekly" | "milestone" | "deed" | "family";
  /** Ghi chú của bố mẹ khi thưởng thêm / điều chỉnh */
  note?: string;
  at: number;
}

export interface Wallet {
  /** Tổng tiền vàng đã nhận từ trước tới nay (kể cả các mục đã bị cắt khỏi lịch sử) */
  earned: number;
  /** Tổng số ngày đã mở Rương Kho Báu (ngày học chăm) */
  chestDays?: number;
  /** Các mốc chăm chỉ đã nhận thưởng */
  milestones?: number[];
  /** Các tuần (thứ Hai đầu tuần) đã mở Rương Tuần */
  weeklyClaimed?: string[];
  /** Các tuần (thứ Hai) đã nhận Rương Gia Đình */
  familyClaimed?: string[];
  /** Album thẻ: số lượng mỗi thẻ đang có */
  cards?: Record<string, number>;
  /** Thẻ đã trả lời đúng câu đố (phát sáng) */
  glowing?: string[];
  /** Bụi sao (đổi từ thẻ trùng) */
  stardust?: number;
  /** Album đã hoàn thành (đã nhận thưởng) */
  albumsDone?: string[];
  /** Ngọc 💠: phần thưởng học tập, dùng mua đồ cho bạn đồng hành */
  gems?: number;
  /** Lịch sử Ngọc gần đây (mới nhất ở cuối) */
  gemLog?: Array<{ date: string; gems: number; note: string }>;
  /** Mã các lần nhận Ngọc một lần duy nhất (huy hiệu, cấp độ) */
  gemClaims?: string[];
  /** Số lượt Học Bài đã tính Ngọc trong ngày */
  gemStudy?: { date: string; count: number };
  /** Bạn đồng hành: trứng, các bạn đã nở, pha lê tiến hoá */
  pets?: PetState;
  /** Những ngày đã gặp Vị khách lạ (giữ 40 ngày) */
  visitorDays?: string[];
  /** Số lần nghỉ giải lao đủ giờ theo ngày (giữ 30 ngày) */
  restDays?: Record<string, number>;
  /** Mảnh thẻ Trái tim vàng đang có (đủ 3 mảnh ghép thành 1 thẻ) */
  heartPieces?: number;
  /** Thẻ nhận được ở lần mở rương gần nhất (mở lại trong ngày vẫn thấy) */
  lastCard?: CardDrop & { date: string; source: "daily" | "weekly" };
  /** Lịch sử gần nhất (mới nhất ở cuối) */
  entries: CoinEntry[];
}

export const MAX_WALLET_ENTRIES = 200;

/* ---------- Thẻ sưu tầm ---------- */

export interface CardDrop {
  id: string;
  isNew: boolean;
  /** Bụi sao nhận được nếu là thẻ trùng */
  dust: number;
}

const RARITY_ORDER: CardRarity[] = ["common", "rare", "epic", "legendary"];

/**
 * Rút một thẻ: chọn độ hiếm theo tỉ lệ, rồi ưu tiên thẻ em chưa có (60%)
 * để album nhanh đầy, không bị trùng mãi.
 */
export function rollCard(
  seed: string,
  owned: Record<string, number>,
  minRarity: CardRarity = "common",
  date?: string
): CardDef {
  const seasons = date ? activeSeasons(date) : [];
  const inSeason = (c: CardDef) => {
    const s = seasonOfCard(c);
    return !s || seasons.includes(s);
  };
  // Trong mùa lễ: 35% cơ hội rút thẳng thẻ của album mùa đó
  if (seasons.length > 0 && seededUnit(`${seed}:season`) < 0.35) {
    const seasonal = CARDS.filter((c) => {
      const s = seasonOfCard(c);
      return s && seasons.includes(s) && RARITY_ORDER.indexOf(c.rarity) >= RARITY_ORDER.indexOf(minRarity);
    });
    const fresh = seasonal.filter((c) => !owned[c.id]);
    const list = fresh.length > 0 ? fresh : seasonal;
    if (list.length > 0) return list[Math.floor(seededUnit(`${seed}:spick`) * list.length) % list.length];
  }
  const allowed = RARITY_ORDER.slice(RARITY_ORDER.indexOf(minRarity));
  const total = allowed.reduce((s, r) => s + RARITY_INFO[r].percent, 0);
  let roll = seededUnit(`${seed}:rarity`) * total;
  let rarity = allowed[allowed.length - 1];
  for (const r of allowed) {
    if (roll < RARITY_INFO[r].percent) {
      rarity = r;
      break;
    }
    roll -= RARITY_INFO[r].percent;
  }
  const pool = CARDS.filter((c) => c.rarity === rarity && !isDeedOnly(c) && inSeason(c));
  const fresh = pool.filter((c) => !owned[c.id]);
  const list = fresh.length > 0 && seededUnit(`${seed}:fresh`) < 0.6 ? fresh : pool;
  return list[Math.floor(seededUnit(`${seed}:pick`) * list.length) % list.length];
}

/** Cho thẻ vào ví: thẻ mới thì thêm vào album, thẻ trùng thì đổi ra bụi sao */
export function addCardToWallet(wallet: Wallet, card: CardDef, dustMultiplier = 1): CardDrop {
  const cards = { ...(wallet.cards ?? {}) };
  const isNew = !cards[card.id];
  cards[card.id] = (cards[card.id] ?? 0) + 1;
  wallet.cards = cards;
  const dust = isNew ? 0 : RARITY_INFO[card.rarity].dustValue * dustMultiplier;
  wallet.stardust = (wallet.stardust ?? 0) + dust;
  return { id: card.id, isNew, dust };
}

/** Ghép thẻ Trái tim vàng: chọn ngẫu nhiên (cố định theo seed) một thẻ chưa có */
export function pickHeartCard(seed: string, owned: Record<string, number>): CardDef | null {
  const fresh = CARDS.filter((c) => isDeedOnly(c) && !owned[c.id]);
  if (fresh.length === 0) return null;
  return fresh[Math.floor(seededUnit(seed) * fresh.length) % fresh.length];
}

/** Album đã đủ thẻ phát sáng mà chưa nhận thưởng */
export function newlyCompletedAlbums(wallet: Wallet): string[] {
  const glowing = new Set(wallet.glowing ?? []);
  const done = new Set(wallet.albumsDone ?? []);
  return ALBUMS.filter(
    (a) => !done.has(a.id) && cardsInAlbum(a.id).every((c) => glowing.has(c.id))
  ).map((a) => a.id);
}

/* ---------- Rương Tuần & Mốc chăm chỉ ---------- */

/** Mở rương ngày đủ 5 ngày trong một tuần (thứ Hai – Chủ nhật) thì được mở Rương Tuần */
export const WEEKLY_DAYS_NEEDED = 5;
export const WEEKLY_COINS = 5;
export const WEEKLY_XP = 100;

/**
 * Rương Gia Đình: nhà có từ 2 bé trở lên, tuần nào mọi bé đều mở rương ngày ít nhất 4 ngày
 * thì mỗi bé nhận thêm 3 tiền vàng — để anh chị em nhắc nhau cùng học.
 */
export const FAMILY_CHEST_DAYS = 4;
export const FAMILY_CHEST_COINS = 3;
export const FAMILY_CHEST_MIN_MEMBERS = 2;

export interface Milestone {
  days: number;
  coins: number;
  /** Trang phục Cáo Sao được tặng */
  outfit: string;
  titleVi: string;
}

/** Mốc tích luỹ (không bao giờ mất): tổng số ngày đã mở rương */
export const MILESTONES: Milestone[] = [
  { days: 7, coins: 10, outfit: "flower", titleVi: "Một tuần chăm ngoan" },
  { days: 30, coins: 30, outfit: "flame", titleVi: "Một tháng bền bỉ" },
  { days: 100, coins: 80, outfit: "golden", titleVi: "Trăm ngày kiên trì" },
  { days: 365, coins: 200, outfit: "halo", titleVi: "Một năm huyền thoại" },
];

/** Thứ Hai đầu tuần của một ngày YYYY-MM-DD */
export function weekStartOf(dateIso: string): string {
  const d = new Date(`${dateIso}T00:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7; // thứ Hai = 0
  return new Date(d.getTime() - dow * 86_400_000).toISOString().slice(0, 10);
}

/** Số ngày khác nhau đã mở rương trong tuần chứa `today` */
export function chestDaysThisWeek(entries: CoinEntry[], today: string): number {
  const week = weekStartOf(today);
  return new Set(entries.filter((e) => e.kind === "chest" && weekStartOf(e.date) === week).map((e) => e.date)).size;
}

/** Số ngày đã mở rương (ví cũ chưa có bộ đếm thì đếm từ lịch sử) */
export function chestDayCount(wallet: Wallet): number {
  return wallet.chestDays ?? wallet.entries.filter((e) => e.kind === "chest").length;
}

export function emptyWallet(): Wallet {
  return { earned: 0, entries: [] };
}

/* ---------- Cửa hàng quà của gia đình ---------- */

export interface ShopItem {
  id: string;
  emoji: string;
  name: string;
  price: number;
  /** "spirit" quà tinh thần, "gift" quà vật chất */
  kind: "spirit" | "gift";
  active: boolean;
}

export type RedemptionStatus = "pending" | "approved" | "rejected" | "cancelled";

export interface Redemption {
  id: string;
  memberId: string;
  itemId: string;
  /** Lưu lại tên + giá lúc đổi (bố mẹ sửa quà sau đó không ảnh hưởng) */
  emoji: string;
  name: string;
  price: number;
  status: RedemptionStatus;
  createdAt: number;
  resolvedAt?: number;
}

export interface StudyLimits {
  /** Học liên tục tối đa bao nhiêu phút thì nghỉ */
  sessionMinutes: number;
  /** Nghỉ bao nhiêu phút */
  breakMinutes: number;
  /** Tối đa mỗi ngày (phút) */
  dailyMinutes: number;
  /** Giờ đi ngủ "HH:MM" (khoá app) */
  bedtimeStart: string;
  /** Giờ được mở lại buổi sáng "HH:MM" */
  bedtimeEnd: string;
}

export type DeedStatus = "pending" | "approved" | "rejected" | "cancelled";

export interface DeedRecord {
  id: string;
  memberId: string;
  deedId: string;
  date: string;
  status: DeedStatus;
  createdAt: number;
  resolvedAt?: number;
  /** Thẻ Trái tim vàng ghép được nhờ việc tốt này */
  cardId?: string;
}

export const MAX_DEED_RECORDS = 300;

export interface FamilyRewards {
  parentPinHash?: string;
  /** Việc tốt của cả nhà (chờ bố mẹ xác nhận / đã xác nhận) */
  deeds?: DeedRecord[];
  /** Số lá trên Cây Yêu Thương = tổng việc tốt đã được xác nhận */
  treeLeaves?: number;
  /** Bố mẹ tắt vị khách lạ + lời chào ngày đặc biệt */
  surprisesOff?: boolean;
  items: ShopItem[];
  redemptions: Redemption[];
  limits: Record<string, StudyLimits>;
  /** Món quà mỗi bé đang để dành (hũ tiết kiệm) */
  goals: Record<string, string>;
}

export const MAX_REDEMPTIONS = 300;
export const MAX_SHOP_ITEMS = 30;
export const MAX_DAILY_MINUTES = 240;

export const DEFAULT_SHOP_ITEMS: ShopItem[] = [
  { id: "s-dinner", emoji: "🍜", name: "Được chọn món ăn tối", price: 10, kind: "spirit", active: true },
  { id: "g-sticker", emoji: "🌟", name: "Một tấm hình dán", price: 10, kind: "gift", active: true },
  { id: "s-play", emoji: "🧩", name: "30 phút chơi cùng bố/mẹ", price: 20, kind: "spirit", active: true },
  { id: "g-crayon", emoji: "🖍️", name: "Hộp bút màu", price: 20, kind: "gift", active: true },
  { id: "s-park", emoji: "🍦", name: "Đi công viên / ăn kem cuối tuần", price: 40, kind: "spirit", active: true },
  { id: "g-comic", emoji: "📚", name: "Một cuốn truyện", price: 40, kind: "gift", active: true },
  { id: "s-boss", emoji: "👑", name: "Một ngày bé làm chủ lịch đi chơi", price: 80, kind: "spirit", active: true },
  { id: "g-lego", emoji: "🧱", name: "Bộ lego nhỏ", price: 80, kind: "gift", active: true },
  { id: "s-trip", emoji: "🦒", name: "Chuyến dã ngoại / đi sở thú", price: 150, kind: "spirit", active: true },
];

export function defaultLimits(grade?: number): StudyLimits {
  return {
    sessionMinutes: 45,
    breakMinutes: 10,
    dailyMinutes: grade && grade <= 5 ? 60 : 90,
    bedtimeStart: "21:30",
    bedtimeEnd: "06:00",
  };
}

export function emptyFamilyRewards(): FamilyRewards {
  return {
    items: DEFAULT_SHOP_ITEMS.map((i) => ({ ...i })),
    redemptions: [],
    limits: {},
    goals: {},
  };
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(raw));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

/** Kiểm tra cài đặt bố mẹ gửi lên, ngoài khoảng cho phép thì kẹp lại */
export function cleanLimits(raw: unknown, grade?: number): StudyLimits {
  const d = defaultLimits(grade);
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    sessionMinutes: clampInt(r.sessionMinutes, 15, 90, d.sessionMinutes),
    breakMinutes: clampInt(r.breakMinutes, 5, 30, d.breakMinutes),
    dailyMinutes: clampInt(r.dailyMinutes, 15, MAX_DAILY_MINUTES, d.dailyMinutes),
    bedtimeStart: typeof r.bedtimeStart === "string" && TIME_RE.test(r.bedtimeStart) ? r.bedtimeStart : d.bedtimeStart,
    bedtimeEnd: typeof r.bedtimeEnd === "string" && TIME_RE.test(r.bedtimeEnd) ? r.bedtimeEnd : d.bedtimeEnd,
  };
}

/** Số tiền vàng đang bị "giữ chỗ" hoặc đã tiêu (chờ duyệt + đã trao) */
export function spentCoins(redemptions: Redemption[], memberId: string): number {
  return redemptions
    .filter((r) => r.memberId === memberId && (r.status === "pending" || r.status === "approved"))
    .reduce((s, r) => s + r.price, 0);
}

/* ---------- Giờ đi ngủ ---------- */

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Đang trong giờ ngủ không (tính theo giờ trên máy của bé) */
export function isBedtime(limits: StudyLimits, now: Date = new Date()): boolean {
  const start = toMinutes(limits.bedtimeStart);
  const end = toMinutes(limits.bedtimeEnd);
  if (start === end) return false;
  const cur = now.getHours() * 60 + now.getMinutes();
  return start < end ? cur >= start && cur < end : cur >= start || cur < end;
}
