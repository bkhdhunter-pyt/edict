/**
 * Đếm người đang dùng web (máy chủ).
 * - Mỗi trình duyệt gửi "nhịp tim" khoảng 2 phút/lần khi tab đang mở.
 * - Bé đã đăng nhập được tính theo hồ sơ (mở 2 máy vẫn là 1 bé); khách chưa đăng nhập tính theo trình duyệt.
 * - Chỉ lưu mã gia đình + mã hồ sơ + thời điểm, không lưu địa chỉ IP hay thông tin trình duyệt.
 */

export const PRESENCE_KEY = "edict:presence";
export const dauKey = (date: string) => `edict:dau:${date}`;
/** Coi là "đang dùng" nếu có nhịp tim trong 5 phút gần nhất */
export const ONLINE_WINDOW_MS = 5 * 60_000;
export const PING_INTERVAL_MS = 2 * 60_000;
/** Giữ thống kê theo ngày 100 ngày */
export const DAU_TTL_SECONDS = 100 * 86_400;
/** Dọn các nhịp tim cũ hơn 2 ngày khỏi bảng đang dùng */
export const PRESENCE_KEEP_MS = 2 * 86_400_000;

export interface PresenceEntry {
  /** Lần cuối thấy (ms) */
  t: number;
  kind: "kid" | "guest";
  code?: string;
  memberId?: string;
  /** Tab đang mở, ví dụ "lessons" */
  tab?: string;
}

export function todayVn(now = Date.now()): string {
  return new Date(now + 7 * 3600_000).toISOString().slice(0, 10);
}

export function lastDaysVn(n: number, now = Date.now()): string[] {
  const today = todayVn(now);
  const base = new Date(`${today}T00:00:00Z`).getTime();
  return Array.from({ length: n }, (_, i) => new Date(base - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

export function presenceField(entry: Pick<PresenceEntry, "kind" | "code" | "memberId">, visitorId: string): string {
  return entry.kind === "kid" ? `m:${entry.code}:${entry.memberId}` : `g:${visitorId}`;
}

export function parsePresence(raw: string): PresenceEntry | null {
  try {
    const v = JSON.parse(raw) as PresenceEntry;
    return typeof v?.t === "number" ? v : null;
  } catch {
    return null;
  }
}

export const VISITOR_ID_REGEX = /^[A-Za-z0-9-]{8,40}$/;
