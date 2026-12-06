"use client";

import type { LearnerProgress, SavedWordItem } from "@/types/app";

export interface FamilyMemberPublic {
  id: string;
  name: string;
  avatar: string;
  grade: number;
}

export interface FamilySession {
  code: string;
  token: string;
  member: FamilyMemberPublic;
}

export interface BoardRow extends FamilyMemberPublic {
  xp: number;
  level: number;
  weeklyXp: number;
  weekKey: string;
  streakDays: number;
  outfit: string;
  bossCount: number;
  lastActiveDate: string;
}

export interface MemberDataPayload {
  progress: LearnerProgress;
  savedWords: SavedWordItem[];
  updatedAt: number;
}

const FAMILY_CODE_KEY = "edict_family_code_v1";
const SESSION_KEY = "edict_family_session_v1";
const GUEST_KEY = "edict_guest_mode_v1";

export const AVATARS = ["🦊", "🐰", "🐱", "🐼", "🦄", "🐯", "🐧", "🐨", "🐸", "🐶", "🦁", "🐻"];

export function formatFamilyCode(code: string): string {
  return code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

export function loadFamilyCode(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(FAMILY_CODE_KEY) ?? "";
}

export function saveFamilyCode(code: string): void {
  if (code) window.localStorage.setItem(FAMILY_CODE_KEY, code);
  else window.localStorage.removeItem(FAMILY_CODE_KEY);
}

export function loadSession(): FamilySession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as FamilySession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: FamilySession | null): void {
  if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else window.localStorage.removeItem(SESSION_KEY);
}

export function isGuestMode(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(GUEST_KEY) === "1";
}

export function setGuestMode(on: boolean): void {
  if (on) window.localStorage.setItem(GUEST_KEY, "1");
  else window.localStorage.removeItem(GUEST_KEY);
}

export class FamilyApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function familyApi<T>(
  action: string,
  payload: Record<string, unknown> = {},
  options: { keepalive?: boolean } = {}
): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api/family", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload }),
      keepalive: options.keepalive,
    });
  } catch {
    throw new FamilyApiError("Mất kết nối mạng, bé kiểm tra Wi-Fi rồi thử lại nhé!", 0);
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new FamilyApiError(data.error ?? "Có lỗi xảy ra, thử lại nhé!", res.status);
  }
  return data;
}
