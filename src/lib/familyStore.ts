import { Redis } from "@upstash/redis";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "crypto";

/**
 * Lưu trữ "Gia đình" (nhiều bé, mỗi bé một hồ sơ) trên Upstash Redis.
 * Khi chạy thử trên máy (không có biến môi trường Redis) dùng bộ nhớ tạm trong RAM.
 */

export interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
  grade: number;
  pinHash: string;
  createdAt: number;
}

export interface FamilyRecord {
  code: string;
  createdAt: number;
  members: FamilyMember[];
}

export interface MemberData {
  progress: unknown;
  savedWords: unknown;
  updatedAt: number;
}

interface KvLike {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  incr(key: string, ttlSeconds: number): Promise<number>;
  del(key: string): Promise<void>;
  /** Hash: ghi một trường (giá trị là chuỗi JSON) */
  hset(key: string, field: string, value: string): Promise<void>;
  hgetall(key: string): Promise<Record<string, string>>;
  hdel(key: string, fields: string[]): Promise<void>;
  expire(key: string, ttlSeconds: number): Promise<void>;
  /** Liệt kê khoá theo tiền tố (chỉ dùng cho trang quản trị) */
  keysWithPrefix(prefix: string, limit: number): Promise<string[]>;
}

/** Upstash tự giải mã JSON khi đọc hash; đưa mọi giá trị về chuỗi JSON cho thống nhất */
function hashToStrings(raw: Record<string, unknown> | null): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw ?? {})) out[k] = typeof v === "string" ? v : JSON.stringify(v);
  return out;
}

function createRedisKv(): KvLike | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const redis = new Redis({ url, token });
  return {
    get: (key) => redis.get(key),
    set: async (key, value, ttl) => {
      if (ttl) await redis.set(key, value, { ex: ttl });
      else await redis.set(key, value);
    },
    incr: async (key, ttl) => {
      const n = await redis.incr(key);
      if (n === 1) await redis.expire(key, ttl);
      return n;
    },
    del: async (key) => {
      await redis.del(key);
    },
    hset: async (key, field, value) => {
      await redis.hset(key, { [field]: value });
    },
    hgetall: async (key) => hashToStrings(await redis.hgetall<Record<string, unknown>>(key)),
    hdel: async (key, fields) => {
      if (fields.length) await redis.hdel(key, ...fields);
    },
    expire: async (key, ttl) => {
      await redis.expire(key, ttl);
    },
    keysWithPrefix: async (prefix, limit) => {
      const found: string[] = [];
      let cursor: string | number = 0;
      do {
        const [next, keys]: [string | number, string[]] = await redis.scan(cursor, { match: `${prefix}*`, count: 500 });
        found.push(...keys);
        cursor = next;
      } while (String(cursor) !== "0" && found.length < limit);
      return found.slice(0, limit);
    },
  };
}

function createMemoryKv(): KvLike {
  const g = globalThis as unknown as { __edictMem?: Map<string, { v: unknown; exp?: number }> };
  g.__edictMem ??= new Map();
  const mem = g.__edictMem;
  const read = (key: string) => {
    const item = mem.get(key);
    if (!item) return null;
    if (item.exp && item.exp < Date.now()) {
      mem.delete(key);
      return null;
    }
    return item.v;
  };
  return {
    get: async <T,>(key: string) => (read(key) as T | null) ?? null,
    set: async (key, value, ttl) => {
      mem.set(key, { v: structuredClone(value), exp: ttl ? Date.now() + ttl * 1000 : undefined });
    },
    incr: async (key, ttl) => {
      const n = ((read(key) as number | null) ?? 0) + 1;
      mem.set(key, { v: n, exp: Date.now() + ttl * 1000 });
      return n;
    },
    del: async (key) => {
      mem.delete(key);
    },
    hset: async (key, field, value) => {
      const h = (read(key) as Record<string, string> | null) ?? {};
      h[field] = value;
      mem.set(key, { v: h, exp: mem.get(key)?.exp });
    },
    hgetall: async (key) => ({ ...((read(key) as Record<string, string> | null) ?? {}) }),
    hdel: async (key, fields) => {
      const h = read(key) as Record<string, string> | null;
      if (!h) return;
      for (const f of fields) delete h[f];
    },
    expire: async (key, ttl) => {
      const item = mem.get(key);
      if (item) item.exp = Date.now() + ttl * 1000;
    },
    keysWithPrefix: async (prefix, limit) =>
      [...mem.keys()].filter((k) => k.startsWith(prefix) && read(k) !== null).slice(0, limit),
  };
}

let kvInstance: KvLike | null | undefined;

/** Trả về null nếu đang chạy trên Vercel mà chưa gắn Redis */
export type { KvLike };

export function getKv(): KvLike | null {
  if (kvInstance !== undefined) return kvInstance;
  const redis = createRedisKv();
  if (redis) kvInstance = redis;
  else kvInstance = process.env.VERCEL ? null : createMemoryKv();
  return kvInstance;
}

export const NOT_CONFIGURED_MESSAGE =
  "Máy chủ chưa được gắn cơ sở dữ liệu (Upstash Redis). Bố mẹ vào Vercel → Storage để kết nối nhé!";

const SESSION_TTL = 60 * 60 * 24 * 365; // 1 năm
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // bỏ 0/O/1/I dễ nhầm

export function normalizeFamilyCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function generateFamilyCode(): string {
  const bytes = randomBytes(8);
  let code = "";
  for (const b of bytes) code += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return code;
}

export function hashPin(pin: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pin, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPin(pin: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(pin, salt, 32);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

export const familyKey = (code: string) => `edict:family:${code}`;
export const memberDataKey = (code: string, memberId: string) =>
  `edict:data:${code}:${memberId}`;
export const walletKey = (code: string, memberId: string) => `edict:wallet:${code}:${memberId}`;
export const rewardsKey = (code: string) => `edict:rewards:${code}`;
const sessionKey = (token: string) => `edict:session:${token}`;
const failKey = (code: string, memberId: string) => `edict:pinfail:${code}:${memberId}`;

export async function loadFamily(kv: KvLike, code: string): Promise<FamilyRecord | null> {
  return kv.get<FamilyRecord>(familyKey(code));
}

export async function saveFamily(kv: KvLike, family: FamilyRecord): Promise<void> {
  await kv.set(familyKey(family.code), family);
}

export async function createSession(
  kv: KvLike,
  code: string,
  memberId: string
): Promise<string> {
  const token = randomUUID() + randomBytes(8).toString("hex");
  await kv.set(sessionKey(token), { code, memberId }, SESSION_TTL);
  return token;
}

export async function readSession(
  kv: KvLike,
  token: string | null | undefined
): Promise<{ code: string; memberId: string } | null> {
  if (!token || token.length > 100) return null;
  return kv.get<{ code: string; memberId: string }>(sessionKey(token));
}

export async function deleteSession(kv: KvLike, token: string): Promise<void> {
  await kv.del(sessionKey(token));
}

/** Đếm số lần nhập sai PIN: tối đa 5 lần mỗi 10 phút */
export async function registerPinFailure(kv: KvLike, code: string, memberId: string): Promise<number> {
  return kv.incr(failKey(code, memberId), 600);
}

export async function getPinFailures(kv: KvLike, code: string, memberId: string): Promise<number> {
  return (await kv.get<number>(failKey(code, memberId))) ?? 0;
}

export async function clearPinFailures(kv: KvLike, code: string, memberId: string): Promise<void> {
  await kv.del(failKey(code, memberId));
}

export function publicMember(m: FamilyMember) {
  return { id: m.id, name: m.name, avatar: m.avatar, grade: m.grade };
}

export const PIN_REGEX = /^\d{4}$/;
export const AVATARS = ["🦊", "🐰", "🐱", "🐼", "🦄", "🐯", "🐧", "🐨", "🐸", "🐶", "🦁", "🐻"];
