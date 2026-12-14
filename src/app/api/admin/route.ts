import { NextResponse, type NextRequest } from "next/server";
import { createHash, randomBytes, timingSafeEqual } from "crypto";
import {
  getKv,
  memberDataKey,
  rewardsKey,
  walletKey,
  type FamilyRecord,
  type KvLike,
  type MemberData,
} from "@/lib/familyStore";
import { chestDayCount, spentCoins, type FamilyRewards, type Wallet } from "@/lib/rewards";
import {
  ONLINE_WINDOW_MS,
  PRESENCE_KEEP_MS,
  PRESENCE_KEY,
  dauKey,
  lastDaysVn,
  parsePresence,
  todayVn,
  type PresenceEntry,
} from "@/lib/presence";
import { calculateLevelInfo, BADGE_DEFINITIONS } from "@/features/progression/xpEngine";
import { applyInactivityDecay } from "@/features/progression/xpRules";
import { buildChildReport } from "@/lib/familyReport";
import { CARDS } from "@/data/cards";
import { findPetLine } from "@/data/companions";

/**
 * Trang quản trị (chỉ đọc).
 * Tài khoản lấy từ biến môi trường ADMIN_USERNAME (mặc định "admin") và ADMIN_PASSWORD.
 * Không đặt ADMIN_PASSWORD thì trang quản trị bị khoá.
 */

const SESSION_TTL = 8 * 3600;
const FAIL_WINDOW = 15 * 60;
const MAX_FAILS = 5;
const MAX_FAMILIES = 1000;
const MIN_PASSWORD = 10;

const adminSessionKey = (t: string) => `edict:admin:session:${t}`;
const adminFailKey = (ip: string) => `edict:admin:fails:${ip}`;

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function sameSecret(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for") ?? "";
  const ip = fwd.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

async function isAdmin(kv: KvLike, token: unknown): Promise<boolean> {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return false;
  return Boolean(await kv.get<number>(adminSessionKey(token)));
}

function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function sumLastDays(log: unknown, days: string[]): number {
  if (!log || typeof log !== "object") return 0;
  const rec = log as Record<string, unknown>;
  return days.reduce((s, d) => s + num(rec[d]), 0);
}

async function loadAllFamilies(kv: KvLike): Promise<FamilyRecord[]> {
  const keys = await kv.keysWithPrefix("edict:family:", MAX_FAMILIES);
  const fams = await Promise.all(keys.map((k) => kv.get<FamilyRecord>(k)));
  return fams.filter((f): f is FamilyRecord => Boolean(f && Array.isArray(f.members)));
}

async function readPresence(kv: KvLike): Promise<Map<string, PresenceEntry>> {
  const raw = await kv.hgetall(PRESENCE_KEY);
  const now = Date.now();
  const out = new Map<string, PresenceEntry>();
  const stale: string[] = [];
  for (const [field, value] of Object.entries(raw)) {
    const e = parsePresence(value);
    if (!e || now - e.t > PRESENCE_KEEP_MS) stale.push(field);
    else out.set(field, e);
  }
  if (stale.length) await kv.hdel(PRESENCE_KEY, stale);
  return out;
}

function memberRow(
  fam: FamilyRecord,
  m: FamilyRecord["members"][number],
  data: MemberData | null,
  wallet: Wallet | null,
  rewards: FamilyRewards | null,
  presence: Map<string, PresenceEntry>,
  week: string[],
  today: string
) {
  const p = (data?.progress ?? {}) as Record<string, unknown>;
  const lastStudy = typeof p.lastStudyDate === "string" ? p.lastStudyDate : typeof p.lastActiveDate === "string" ? p.lastActiveDate : undefined;
  const xp = applyInactivityDecay(num(p.xp), lastStudy, typeof p.decayCheckedDate === "string" ? p.decayCheckedDate : undefined, today).xp;
  const seen = presence.get(`m:${fam.code}:${m.id}`);
  const pets = wallet?.pets?.companions ?? [];
  const earned = wallet?.earned ?? 0;
  return {
    code: fam.code,
    memberId: m.id,
    name: m.name,
    avatar: m.avatar,
    grade: m.grade,
    createdAt: m.createdAt,
    familySize: fam.members.length,
    lastSeen: seen?.t ?? 0,
    online: Boolean(seen && Date.now() - seen.t < ONLINE_WINDOW_MS),
    lastStudyDate: lastStudy ?? "",
    xp,
    level: calculateLevelInfo(xp).level,
    streakDays: num(p.streakDays),
    badges: Array.isArray(p.unlockedBadges) ? p.unlockedBadges.length : 0,
    bosses: Array.isArray(p.bossDefeated) ? p.bossDefeated.length : 0,
    xp7: sumLastDays(p.studyLog, week),
    minutes7: sumLastDays(p.studyMinutes, week),
    savedWords: Array.isArray(data?.savedWords) ? (data!.savedWords as unknown[]).length : 0,
    chestDays: wallet ? chestDayCount(wallet) : 0,
    coins: rewards ? Math.max(0, earned - spentCoins(rewards.redemptions ?? [], m.id)) : earned,
    cards: Object.keys(wallet?.cards ?? {}).length,
    pets: pets.length,
    topPetStage: pets.reduce((s, c) => Math.max(s, c.stage), -1),
  };
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const kv = getKv();
  if (!kv) return bad("Máy chủ chưa gắn cơ sở dữ liệu.", 503);
  const password = process.env.ADMIN_PASSWORD ?? "";
  const username = process.env.ADMIN_USERNAME || "admin";
  if (password.length < MIN_PASSWORD) {
    return bad(`Trang quản trị đang khoá: chủ web cần đặt biến môi trường ADMIN_PASSWORD (ít nhất ${MIN_PASSWORD} ký tự).`, 503);
  }

  const raw = await req.text();
  if (raw.length > 5000) return bad("Yêu cầu quá lớn.", 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return bad("Yêu cầu không hợp lệ.");
  }
  const action = body.action;

  if (action === "login") {
    const ip = clientIp(req);
    const fails = (await kv.get<number>(adminFailKey(ip))) ?? 0;
    if (fails >= MAX_FAILS) return bad("Sai quá nhiều lần. Thử lại sau 15 phút.", 429);
    const okUser = sameSecret(String(body.username ?? ""), username);
    const okPass = sameSecret(String(body.password ?? ""), password);
    if (!okUser || !okPass) {
      await kv.incr(adminFailKey(ip), FAIL_WINDOW);
      return bad("Tên đăng nhập hoặc mật khẩu chưa đúng.", 401);
    }
    await kv.del(adminFailKey(ip));
    const token = randomBytes(32).toString("hex");
    await kv.set(adminSessionKey(token), Date.now(), SESSION_TTL);
    return NextResponse.json({ token, username });
  }

  if (!(await isAdmin(kv, body.token))) return bad("Phiên quản trị đã hết hạn, đăng nhập lại nhé.", 401);

  if (action === "logout") {
    await kv.del(adminSessionKey(String(body.token)));
    return NextResponse.json({ ok: true });
  }

  if (action === "dashboard") {
    const today = todayVn();
    const week = lastDaysVn(7);
    const days30 = lastDaysVn(30);
    const [presence, families, dauRaw] = await Promise.all([
      readPresence(kv),
      loadAllFamilies(kv),
      Promise.all(days30.map((d) => kv.hgetall(dauKey(d)))),
    ]);
    const now = Date.now();
    const onlineEntries = [...presence.values()].filter((e) => now - e.t < ONLINE_WINDOW_MS);
    const daily = days30.map((date, i) => {
      const vals = Object.values(dauRaw[i]);
      return { date, kids: vals.filter((v) => v === "kid").length, guests: vals.filter((v) => v !== "kid").length };
    });

    const members = (
      await Promise.all(
        families.map(async (fam) => {
          const rewards = await kv.get<FamilyRewards>(rewardsKey(fam.code));
          return Promise.all(
            fam.members.map(async (m) => {
              const [data, wallet] = await Promise.all([
                kv.get<MemberData>(memberDataKey(fam.code, m.id)),
                kv.get<Wallet>(walletKey(fam.code, m.id)),
              ]);
              return memberRow(fam, m, data, wallet && Array.isArray(wallet.entries) ? wallet : null, rewards, presence, week, today);
            })
          );
        })
      )
    ).flat();

    const tabs: Record<string, number> = {};
    for (const e of onlineEntries) if (e.tab) tabs[e.tab] = (tabs[e.tab] ?? 0) + 1;

    return NextResponse.json({
      now,
      today,
      online: {
        total: onlineEntries.length,
        kids: onlineEntries.filter((e) => e.kind === "kid").length,
        guests: onlineEntries.filter((e) => e.kind === "guest").length,
        tabs,
      },
      daily,
      totals: {
        families: families.length,
        members: members.length,
        active7: members.filter((m) => m.lastStudyDate && m.lastStudyDate >= week[0]).length,
        newMembers7: members.filter((m) => m.createdAt >= now - 7 * 86_400_000).length,
        xp: members.reduce((s, m) => s + m.xp, 0),
        minutes7: members.reduce((s, m) => s + m.minutes7, 0),
      },
      members,
    });
  }

  if (action === "member") {
    const code = String(body.code ?? "");
    const memberId = String(body.memberId ?? "");
    if (!/^[A-Z0-9]{4,12}$/.test(code) || !/^[\w-]{1,40}$/.test(memberId)) return bad("Mã không hợp lệ.");
    const fam = await kv.get<FamilyRecord>(`edict:family:${code}`);
    const m = fam?.members.find((x) => x.id === memberId);
    if (!fam || !m) return bad("Không tìm thấy bé.", 404);
    const [data, walletRaw, rewards, presence] = await Promise.all([
      kv.get<MemberData>(memberDataKey(code, memberId)),
      kv.get<Wallet>(walletKey(code, memberId)),
      kv.get<FamilyRewards>(rewardsKey(code)),
      readPresence(kv),
    ]);
    const wallet = walletRaw && Array.isArray(walletRaw.entries) ? walletRaw : null;
    const today = todayVn();
    const p = (data?.progress ?? {}) as Record<string, unknown>;
    const badgeIds = Array.isArray(p.unlockedBadges) ? (p.unlockedBadges as string[]) : [];
    const deeds = (rewards?.deeds ?? []).filter((d) => d.memberId === memberId);
    return NextResponse.json({
      row: memberRow(fam, m, data, wallet, rewards, presence, lastDaysVn(7), today),
      family: fam.members.map((x) => ({ id: x.id, name: x.name, avatar: x.avatar, grade: x.grade })),
      familyCreatedAt: fam.createdAt,
      updatedAt: data?.updatedAt ?? 0,
      report: buildChildReport(data?.progress, today),
      studyLog: p.studyLog ?? {},
      studyMinutes: p.studyMinutes ?? {},
      badges: badgeIds.map((id) => {
        const def = BADGE_DEFINITIONS.find((b) => b.id === id);
        return { id, name: def?.nameVi ?? id, description: def?.descriptionVi ?? "" };
      }),
      counters: {
        wordsLookedUp: num(p.wordsLookedUp),
        flashcardsReviewed: num(p.flashcardsReviewed),
        gamesWon: num(p.gamesWon),
        sentencesChecked: num(p.sentencesChecked),
        islandStars: Object.values((p.islandStars ?? {}) as Record<string, number>).reduce((s, v) => s + num(v), 0),
        stories: Array.isArray(p.storiesBest) ? p.storiesBest.length : 0,
        exploreDays: Array.isArray(p.exploreDone) ? p.exploreDone.length : 0,
        gratitude: Array.isArray(p.gratitude) ? p.gratitude.length : 0,
        deedsApproved: deeds.filter((d) => d.status === "approved").length,
        deedsPending: deeds.filter((d) => d.status === "pending").length,
      },
      wallet: wallet
        ? {
            earned: wallet.earned,
            chestDays: chestDayCount(wallet),
            milestones: wallet.milestones ?? [],
            stardust: wallet.stardust ?? 0,
            cardsOwned: Object.keys(wallet.cards ?? {}).length,
            cardsTotal: CARDS.length,
            glowing: (wallet.glowing ?? []).length,
            albumsDone: wallet.albumsDone ?? [],
            redemptions: (rewards?.redemptions ?? []).filter((r) => r.memberId === memberId).length,
          }
        : null,
      pets: (wallet?.pets?.companions ?? []).map((c) => {
        const line = findPetLine(c.line);
        return {
          id: c.id,
          nickname: c.nickname ?? "",
          name: line ? line.stages[c.stage][0] : c.line,
          nameEn: line ? line.stages[c.stage][1] : "",
          stage: c.stage,
          energy: c.energy,
          active: wallet?.pets?.activeId === c.id,
        };
      }),
      eggs: (wallet?.pets?.eggs ?? []).length,
    });
  }

  return bad("Thao tác không hợp lệ.");
}
