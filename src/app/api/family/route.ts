import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "crypto";
import {
  AVATARS,
  NOT_CONFIGURED_MESSAGE,
  PIN_REGEX,
  type FamilyMember,
  type FamilyRecord,
  type KvLike,
  type MemberData,
  clearPinFailures,
  createSession,
  deleteSession,
  familyKey,
  generateFamilyCode,
  getKv,
  getPinFailures,
  hashPin,
  loadFamily,
  memberDataKey,
  normalizeFamilyCode,
  publicMember,
  readSession,
  registerPinFailure,
  saveFamily,
  verifyPin,
  rewardsKey,
  walletKey,
} from "@/lib/familyStore";
import {
  MAX_REDEMPTIONS,
  MAX_SHOP_ITEMS,
  MAX_WALLET_ENTRIES,
  MILESTONES,
  WEEKLY_COINS,
  FAMILY_CHEST_COINS,
  FAMILY_CHEST_DAYS,
  FAMILY_CHEST_MIN_MEMBERS,
  WEEKLY_DAYS_NEEDED,
  chestDayCount,
  chestDaysThisWeek,
  weekStartOf,
  addCardToWallet,
  newlyCompletedAlbums,
  rollCard,
  pickHeartCard,
  MAX_DEED_RECORDS,
  type DeedRecord,
  cleanLimits,
  defaultLimits,
  emptyFamilyRewards,
  emptyWallet,
  rollChestCoins,
  spentCoins,
  type FamilyRewards,
  type Redemption,
  type ShopItem,
  type Wallet,
} from "@/lib/rewards";
import {
  DEED_COINS,
  HEART_PIECES_PER_CARD,
  MAX_DEEDS_PER_DAY,
  findDeed,
} from "@/data/kindness";
import {
  CRYSTAL_DUST_COST,
  FIRST_EGG_DAYS,
  MAX_COMPANIONS,
  NEXT_EGG_DAYS,
  buildChallenge,
  emptyPetState,
  energyCap,
  evolveNeed,
  shownStage,
  pickHatchLine,
  taskProgress,
  type ChallengeMetrics,
  type PetState,
} from "@/lib/pets";
import {
  CARE_STEPS,
  GEAR_EVERY,
  ROBOT_CARE_ENERGY,
  careDone,
  careForToday,
  dailyPuzzle,
  publicPuzzle,
  puzzleSeed,
  type CareStep,
} from "@/lib/robotCare";
import { visitorFor } from "@/data/visitors";
import { dustMultiplier } from "@/data/specialDays";
import { ELEMENT_INFO, findPetLine, type PetElement } from "@/data/companions";
import { ALBUM_COMPLETE_COINS, QUIZ_DUST, RARITY_INFO, activeSeasons, findCard, isDeedOnly, seasonOfCard } from "@/data/cards";
import { calculateLevelInfo } from "@/features/progression/xpEngine";
import { applyInactivityDecay } from "@/features/progression/xpRules";
import { buildChildReport } from "@/lib/familyReport";
import { CRYSTALS_PER_WEEK, GEMS, TREATS_PER_DAY, findShopItem } from "@/data/petShop";

const MAX_MEMBERS = 8;
const MAX_FAILS = 5;
const MAX_REST_REWARDS = 3;
const MAX_BODY_BYTES = 1_500_000;

type Body = Record<string, unknown>;

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function cleanName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const name = raw.trim().replace(/\s+/g, " ").slice(0, 24);
  return name.length >= 1 ? name : null;
}

function cleanGrade(raw: unknown): number {
  const g = Number(raw);
  return Number.isInteger(g) && g >= 3 && g <= 9 ? g : 6;
}

function newMember(body: Body): FamilyMember | string {
  const name = cleanName(body.name);
  if (!name) return "Bé hãy nhập tên (hoặc biệt danh) nhé!";
  const pin = String(body.pin ?? "");
  if (!PIN_REGEX.test(pin)) return "Mã PIN phải gồm đúng 4 chữ số.";
  const avatar = AVATARS.includes(String(body.avatar)) ? String(body.avatar) : AVATARS[0];
  return {
    id: randomUUID().slice(0, 8),
    name,
    avatar,
    grade: cleanGrade(body.grade),
    pinHash: hashPin(pin),
    createdAt: Date.now(),
  };
}

/** Ngày hôm nay theo giờ Việt Nam (YYYY-MM-DD) */
function todayVn(): string {
  return new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
}

/** Tóm tắt điểm số của một bé cho Bảng Thi Đua */
function summarize(data: MemberData | null) {
  const p = (data?.progress ?? {}) as Record<string, unknown>;
  // Bé lâu không mở app vẫn bị trừ điểm vắng học trên bảng thi đua
  const lastStudy =
    typeof p.lastStudyDate === "string"
      ? p.lastStudyDate
      : typeof p.lastActiveDate === "string"
        ? p.lastActiveDate
        : undefined;
  const xp = applyInactivityDecay(
    Number(p.xp ?? 0),
    lastStudy,
    typeof p.decayCheckedDate === "string" ? p.decayCheckedDate : undefined,
    todayVn()
  ).xp;
  return {
    xp,
    level: calculateLevelInfo(xp).level,
    weeklyXp: Number(p.weeklyXp ?? 0),
    weekKey: typeof p.weekKey === "string" ? p.weekKey : "",
    streakDays: Number(p.streakDays ?? 0),
    outfit: typeof p.outfit === "string" ? p.outfit : "captain",
    bossCount: Array.isArray(p.bossDefeated) ? p.bossDefeated.length : 0,
    lastActiveDate: typeof p.lastActiveDate === "string" ? p.lastActiveDate : "",
  };
}

/* ---------- Đấu trường ---------- */

interface ArenaResult {
  /** Đã vào thi nhưng chưa nộp bài (thoát giữa chừng = 0 điểm) */
  pending?: boolean;
  score: number;
  correct: number;
  total: number;
  ms: number;
  grade: number;
  at: number;
}

interface Duel {
  id: string;
  seed: string;
  grade: number;
  from: string;
  to: string;
  createdAt: number;
}

const ARENA_TTL = 60 * 60 * 24 * 10; // 10 ngày
const MAX_DUELS = 30;
const dailyKey = (code: string, day: string, memberId: string) => `edict:arena:d:${code}:${day}:${memberId}`;
const duelIndexKey = (code: string) => `edict:arena:duels:${code}`;
const duelKey = (code: string, id: string) => `edict:arena:duel:${code}:${id}`;
const duelResultKey = (code: string, id: string, memberId: string) =>
  `edict:arena:duel:${code}:${id}:r:${memberId}`;

/** Lớp dùng để ra đề (bài học có cho lớp 3–9) */
function lessonGradeFor(grade: number): number {
  return grade <= 3 ? 3 : grade >= 9 ? 9 : Math.round(grade);
}

function lastDays(today: string, n: number): string[] {
  const base = new Date(`${today}T00:00:00Z`).getTime();
  return Array.from({ length: n }, (_, i) => new Date(base - i * 86_400_000).toISOString().slice(0, 10));
}

function cleanArenaResult(body: Body): ArenaResult | null {
  const total = Number(body.total);
  const correct = Number(body.correct);
  const score = Number(body.score);
  const ms = Number(body.ms);
  const grade = Number(body.grade);
  if (![total, correct, score, ms, grade].every(Number.isFinite)) return null;
  if (!Number.isInteger(total) || total < 1 || total > 20) return null;
  if (!Number.isInteger(correct) || correct < 0 || correct > total) return null;
  if (score < 0 || score > correct * 150 || ms < 0 || ms > 3_600_000) return null;
  return { score: Math.round(score), correct, total, ms: Math.round(ms), grade: lessonGradeFor(grade), at: Date.now() };
}


/* ---------- Tiền vàng & Cửa hàng quà ---------- */

const PARENT_PIN_REGEX = /^\d{4,6}$/;
const PARENT_FAIL_ID = "__parent__";
const MAX_PENDING_PER_CHILD = 5;

async function loadRewards(kv: NonNullable<ReturnType<typeof getKv>>, code: string): Promise<FamilyRewards> {
  const r = await kv.get<FamilyRewards>(rewardsKey(code));
  if (!r) return emptyFamilyRewards();
  return {
    parentPinHash: r.parentPinHash,
    items: Array.isArray(r.items) ? r.items : [],
    redemptions: Array.isArray(r.redemptions) ? r.redemptions : [],
    limits: r.limits ?? {},
    goals: r.goals ?? {},
    deeds: Array.isArray(r.deeds) ? r.deeds : [],
    treeLeaves: r.treeLeaves ?? 0,
    surprisesOff: r.surprisesOff === true,
  };
}

async function loadWallet(kv: NonNullable<ReturnType<typeof getKv>>, code: string, memberId: string): Promise<Wallet> {
  const w = await kv.get<Wallet>(walletKey(code, memberId));
  return w && Array.isArray(w.entries) ? w : emptyWallet();
}

/** Cộng Ngọc 💠 kèm một dòng lịch sử */
function addGems(wallet: Wallet, gems: number, note: string, today: string): number {
  if (gems <= 0) return 0;
  wallet.gems = (wallet.gems ?? 0) + gems;
  wallet.gemLog = [...(wallet.gemLog ?? []), { date: today, gems, note }].slice(-30);
  return gems;
}

function walletBalance(wallet: Wallet, rewards: FamilyRewards, memberId: string): number {
  return Math.max(0, wallet.earned - spentCoins(rewards.redemptions, memberId));
}

/** Cây Yêu Thương + việc tốt gần đây của cả nhà */
function treeInfo(rewards: FamilyRewards, family: { members: Array<{ id: string; name: string; avatar: string }> }) {
  const names = new Map(family.members.map((m) => [m.id, { name: m.name, avatar: m.avatar }]));
  return {
    treeLeaves: rewards.treeLeaves ?? 0,
    recentLeaves: (rewards.deeds ?? [])
      .filter((d) => d.status === "approved")
      .slice(-12)
      .reverse()
      .map((d) => ({ deedId: d.deedId, date: d.date, ...(names.get(d.memberId) ?? { name: "?", avatar: "🙂" }) })),
  };
}

/* ---------- Bạn đồng hành ---------- */
function petsOf(wallet: Wallet): PetState {
  const p = wallet.pets ?? emptyPetState();
  p.eggs = Array.isArray(p.eggs) ? p.eggs : [];
  p.companions = Array.isArray(p.companions) ? p.companions : [];
  p.crystals = p.crystals ?? {};
  // Trứng đầu tiên: học đủ 10 ngày thì nở
  if (p.eggs.length === 0 && p.companions.length === 0) {
    p.eggs.push({ id: randomUUID(), source: "first", startDays: chestDayCount(wallet), needDays: FIRST_EGG_DAYS, createdAt: Date.now() });
  }
  wallet.pets = p;
  return p;
}

/** Cộng năng lượng cho bạn đồng hành đang đi cùng bé */
function feedPets(wallet: Wallet, amount: number): void {
  if (!wallet.pets?.activeId) return;
  const c = wallet.pets.companions.find((x) => x.id === wallet.pets?.activeId);
  if (!c) return;
  c.energy = Math.min(energyCap(c.stage), c.energy + amount);
}

function petView(wallet: Wallet) {
  const pets = petsOf(wallet);
  const today = todayVn();
  // Buổi bảo dưỡng hôm nay và câu đố (không kèm đáp án) của từng bạn rô-bốt hệ Kim
  const robots: Record<string, { care: ReturnType<typeof careForToday>; puzzle: ReturnType<typeof publicPuzzle> }> = {};
  for (const c of pets.companions) {
    if (findPetLine(c.line)?.element !== "metal") continue;
    robots[c.id] = { care: careForToday(pets.robotCare?.[c.id], today), puzzle: publicPuzzle(dailyPuzzle(puzzleSeed(c.id, today))) };
  }
  return { pets, robots, studyDays: chestDayCount(wallet), stardust: wallet.stardust ?? 0, gems: wallet.gems ?? 0, gemLog: (wallet.gemLog ?? []).slice(-12) };
}

/** Tiến độ Rương Tuần + Mốc chăm chỉ để hiện cho bé */
function rhythmInfo(wallet: Wallet, today: string) {
  return {
    chestDays: chestDayCount(wallet),
    milestonesClaimed: wallet.milestones ?? [],
    weekDays: chestDaysThisWeek(wallet.entries, today),
    weeklyClaimed: (wallet.weeklyClaimed ?? []).includes(weekStartOf(today)),
    collection: {
      cards: wallet.cards ?? {},
      glowing: wallet.glowing ?? [],
      stardust: wallet.stardust ?? 0,
      albumsDone: wallet.albumsDone ?? [],
    },
  };
}

/** Tiến độ Rương Gia Đình tuần này của cả nhà (chỉ tên, ảnh đại diện và số ngày — không lộ gì khác) */
async function familyWeekInfo(kv: KvLike, family: FamilyRecord, myWallet: Wallet, myId: string, today: string) {
  const week = weekStartOf(today);
  const members = await Promise.all(
    family.members.map(async (m) => {
      const w = m.id === myId ? myWallet : await loadWallet(kv, family.code, m.id);
      return { id: m.id, name: m.name, avatar: m.avatar, days: chestDaysThisWeek(w.entries, today) };
    })
  );
  const enough = members.length >= FAMILY_CHEST_MIN_MEMBERS;
  return {
    week,
    members,
    need: FAMILY_CHEST_DAYS,
    coins: FAMILY_CHEST_COINS,
    enoughMembers: enough,
    ready: enough && members.every((m) => m.days >= FAMILY_CHEST_DAYS),
    claimed: (myWallet.familyClaimed ?? []).includes(week),
  };
}

function cleanShopItems(raw: unknown): ShopItem[] | null {
  if (!Array.isArray(raw) || raw.length > MAX_SHOP_ITEMS) return null;
  const items: ShopItem[] = [];
  for (const it of raw as Record<string, unknown>[]) {
    const name = cleanName(it?.name);
    const price = Math.round(Number(it?.price));
    if (!name || !Number.isFinite(price) || price < 1 || price > 9999) return null;
    const emoji = typeof it.emoji === "string" && it.emoji.trim() ? [...it.emoji.trim()].slice(0, 2).join("") : "🎁";
    items.push({
      id: typeof it.id === "string" && /^[\w-]{1,24}$/.test(it.id) ? it.id : randomUUID().slice(0, 8),
      emoji,
      name: String(it.name).trim().replace(/\s+/g, " ").slice(0, 48),
      price,
      kind: it.kind === "gift" ? "gift" : "spirit",
      active: it.active !== false,
    });
  }
  return items;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const kv = getKv();
  if (!kv) return bad(NOT_CONFIGURED_MESSAGE, 503);

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return bad("Dữ liệu quá lớn.", 413);
  let body: Body;
  try {
    body = JSON.parse(raw) as Body;
  } catch {
    return bad("Yêu cầu không hợp lệ.");
  }

  const action = body.action;

  try {
    /* ---------- Tạo gia đình mới + hồ sơ bé đầu tiên ---------- */
    if (action === "create") {
      const member = newMember(body);
      if (typeof member === "string") return bad(member);
      let code = generateFamilyCode();
      while (await loadFamily(kv, code)) code = generateFamilyCode();
      await saveFamily(kv, { code, createdAt: Date.now(), members: [member] });
      const token = await createSession(kv, code, member.id);
      return NextResponse.json({
        code,
        token,
        member: publicMember(member),
        members: [publicMember(member)],
      });
    }

    const code = normalizeFamilyCode(String(body.code ?? ""));

    /* ---------- Xem danh sách bé + Bảng Thi Đua ---------- */
    if (action === "info") {
      const family = await loadFamily(kv, code);
      if (!family) return bad("Không tìm thấy mã gia đình này. Bố mẹ kiểm tra lại nhé!", 404);
      const board = await Promise.all(
        family.members.map(async (m) => ({
          ...publicMember(m),
          ...summarize(await kv.get<MemberData>(memberDataKey(code, m.id))),
        }))
      );
      return NextResponse.json({ code, members: family.members.map(publicMember), board });
    }

    /* ---------- Thêm bé mới vào gia đình ---------- */
    if (action === "addMember") {
      const family = await loadFamily(kv, code);
      if (!family) return bad("Không tìm thấy mã gia đình này.", 404);
      if (family.members.length >= MAX_MEMBERS) return bad("Gia đình đã đủ 8 bạn rồi.");
      const member = newMember(body);
      if (typeof member === "string") return bad(member);
      if (family.members.some((m) => m.name.toLowerCase() === member.name.toLowerCase())) {
        return bad("Tên này đã có trong gia đình, bé chọn tên khác nhé!");
      }
      family.members.push(member);
      await saveFamily(kv, family);
      const token = await createSession(kv, code, member.id);
      return NextResponse.json({
        code,
        token,
        member: publicMember(member),
        members: family.members.map(publicMember),
      });
    }

    /* ---------- Đăng nhập bằng PIN ---------- */
    if (action === "login") {
      const family = await loadFamily(kv, code);
      if (!family) return bad("Không tìm thấy mã gia đình này.", 404);
      const member = family.members.find((m) => m.id === body.memberId);
      if (!member) return bad("Không tìm thấy hồ sơ của bé.", 404);
      if ((await getPinFailures(kv, code, member.id)) >= MAX_FAILS) {
        return bad("Nhập sai PIN nhiều lần quá. Bé đợi 10 phút rồi thử lại nhé!", 429);
      }
      if (!verifyPin(String(body.pin ?? ""), member.pinHash)) {
        const fails = await registerPinFailure(kv, code, member.id);
        return bad(`Mã PIN chưa đúng (còn ${Math.max(0, MAX_FAILS - fails)} lần thử).`, 401);
      }
      await clearPinFailures(kv, code, member.id);
      const token = await createSession(kv, code, member.id);
      const data = await kv.get<MemberData>(memberDataKey(code, member.id));
      return NextResponse.json({ token, member: publicMember(member), data });
    }

    /* ---------- Các thao tác cần đã đăng nhập ---------- */
    const session = await readSession(kv, String(body.token ?? ""));
    if (!session) return bad("Phiên đăng nhập đã hết hạn, bé đăng nhập lại nhé!", 401);

    if (action === "load") {
      const data = await kv.get<MemberData>(memberDataKey(session.code, session.memberId));
      return NextResponse.json({ data });
    }

    if (action === "save") {
      if (typeof body.progress !== "object" || body.progress === null) {
        return bad("Thiếu dữ liệu tiến độ.");
      }
      const data: MemberData = {
        progress: body.progress,
        savedWords: Array.isArray(body.savedWords) ? body.savedWords : [],
        updatedAt: Date.now(),
      };
      await kv.set(memberDataKey(session.code, session.memberId), data);
      return NextResponse.json({ ok: true, updatedAt: data.updatedAt });
    }

    if (action === "changePin") {
      const pin = String(body.pin ?? "");
      if (!PIN_REGEX.test(pin)) return bad("Mã PIN phải gồm đúng 4 chữ số.");
      const family = await loadFamily(kv, session.code);
      const member = family?.members.find((m) => m.id === session.memberId);
      if (!family || !member) return bad("Không tìm thấy hồ sơ.", 404);
      member.pinHash = hashPin(pin);
      await saveFamily(kv, family);
      return NextResponse.json({ ok: true });
    }

    /* ---------- Chuyển hồ sơ của bé sang gia đình khác (về chung nhà với anh chị em) ---------- */
    if (action === "moveToFamily") {
      const target = normalizeFamilyCode(String(body.targetCode ?? ""));
      if (target.length !== 8) return bad("Mã gia đình gồm 8 ký tự, bé kiểm tra lại nhé!");
      if (target === session.code) return bad("Em đang ở trong gia đình này rồi!");
      const [from, to] = await Promise.all([loadFamily(kv, session.code), loadFamily(kv, target)]);
      if (!to) return bad("Không tìm thấy mã gia đình này. Bố mẹ kiểm tra lại nhé!", 404);
      const member = from?.members.find((m) => m.id === session.memberId);
      if (!from || !member) return bad("Không tìm thấy hồ sơ của em.", 404);
      if (to.members.length >= MAX_MEMBERS) return bad("Gia đình kia đã đủ 8 bạn rồi.");
      if (to.members.some((m) => m.name.toLowerCase() === member.name.toLowerCase())) {
        return bad(`Gia đình kia đã có bạn tên "${member.name}". Hãy đổi tên một bạn rồi thử lại nhé!`);
      }
      if (to.members.some((m) => m.id === member.id)) member.id = randomUUID().slice(0, 8);

      const oldDataKey = memberDataKey(session.code, session.memberId);
      const data = await kv.get<MemberData>(oldDataKey);
      if (data) await kv.set(memberDataKey(target, member.id), data);
      const oldWallet = await kv.get<Wallet>(walletKey(session.code, session.memberId));
      if (oldWallet) {
        // Quà đã đổi ở nhà cũ vẫn tính là đã tiêu
        const oldRewards = await loadRewards(kv, session.code);
        const spent = spentCoins(oldRewards.redemptions, session.memberId);
        await kv.set(walletKey(target, member.id), { ...oldWallet, earned: Math.max(0, oldWallet.earned - spent) });
        await kv.del(walletKey(session.code, session.memberId));
      }
      to.members.push(member);
      await saveFamily(kv, to);

      from.members = from.members.filter((m) => m.id !== session.memberId);
      if (from.members.length === 0) await kv.del(familyKey(from.code));
      else await saveFamily(kv, from);
      await kv.del(oldDataKey);
      await deleteSession(kv, String(body.token));

      const token = await createSession(kv, target, member.id);
      return NextResponse.json({
        code: target,
        token,
        member: publicMember(member),
        members: to.members.map(publicMember),
      });
    }

    /* ---------- Đấu trường: thử thách hằng ngày + thách đấu anh chị em ---------- */
    if (action === "arenaState") {
      const family = await loadFamily(kv, session.code);
      if (!family) return bad("Không tìm thấy gia đình.", 404);
      const today = todayVn();
      const days = lastDays(today, 7);
      const daily: Record<string, Record<string, ArenaResult>> = {};
      await Promise.all(
        days.flatMap((d) =>
          family.members.map(async (m) => {
            const r = await kv.get<ArenaResult>(dailyKey(session.code, d, m.id));
            if (r) (daily[d] ??= {})[m.id] = r;
          })
        )
      );
      const ids = (await kv.get<string[]>(duelIndexKey(session.code))) ?? [];
      const duels = (
        await Promise.all(
          ids.map(async (id) => {
            const duel = await kv.get<Duel>(duelKey(session.code, id));
            if (!duel) return null;
            const [a, b] = await Promise.all([
              kv.get<ArenaResult>(duelResultKey(session.code, id, duel.from)),
              kv.get<ArenaResult>(duelResultKey(session.code, id, duel.to)),
            ]);
            return { ...duel, results: { [duel.from]: a, [duel.to]: b } };
          })
        )
      ).filter(Boolean);
      // Bạn đồng hành đang đi cùng của từng bé (để vào thế thi đấu trên sân)
      const companions: Record<string, { line: string; stage: number; nickname?: string } | null> = {};
      await Promise.all(
        family.members.map(async (m) => {
          const w = await kv.get<Wallet>(walletKey(session.code, m.id));
          const list = w?.pets?.companions ?? [];
          const c = list.find((x) => x.id === w?.pets?.activeId) ?? list[0];
          companions[m.id] = c ? { line: c.line, stage: shownStage(c), ...(c.nickname ? { nickname: c.nickname } : {}) } : null;
        })
      );
      return NextResponse.json({
        today,
        members: family.members.map(publicMember),
        daily,
        duels,
        companions,
      });
    }

    /* ---------- Góc Phụ huynh: tóm tắt việc học của từng bé ---------- */
    if (action === "familyReport") {
      const family = await loadFamily(kv, session.code);
      if (!family) return bad("Không tìm thấy gia đình.", 404);
      const today = todayVn();
      const week = lastDays(today, 7);
      const children = await Promise.all(
        family.members.map(async (m) => {
          const data = await kv.get<MemberData>(memberDataKey(session.code, m.id));
          const wallet = await loadWallet(kv, session.code, m.id);
          const rests7 = week.reduce((sum, d) => sum + (wallet.restDays?.[d] ?? 0), 0);
          const arenaDays = (
            await Promise.all(week.map((d) => kv.get<ArenaResult>(dailyKey(session.code, d, m.id))))
          ).filter((r) => r && !r.pending).length;
          return {
            ...publicMember(m),
            ...summarize(data),
            lastStudyDate:
              typeof (data?.progress as Record<string, unknown> | undefined)?.lastStudyDate === "string"
                ? ((data?.progress as Record<string, unknown>).lastStudyDate as string)
                : "",
            updatedAt: data?.updatedAt ?? 0,
            arenaDays7: arenaDays,
            rests7,
            report: buildChildReport(data?.progress, today),
          };
        })
      );
      return NextResponse.json({ today, children });
    }

    /* Bắt đầu lượt thi: ghi nhận ngay để không thoát ra làm lại cùng đề */
    if (action === "arenaStart") {
      const family = await loadFamily(kv, session.code);
      const me = family?.members.find((m) => m.id === session.memberId);
      if (!me) return bad("Không tìm thấy hồ sơ.", 404);
      let key: string;
      let ttl = ARENA_TTL;
      if (body.kind === "duel") {
        const id = String(body.duelId ?? "").slice(0, 20);
        const duel = await kv.get<Duel>(duelKey(session.code, id));
        if (!duel) return bad("Trận thách đấu đã hết hạn.", 404);
        if (duel.from !== me.id && duel.to !== me.id) return bad("Đây không phải trận của em.", 403);
        key = duelResultKey(session.code, id, me.id);
        ttl = ARENA_TTL * 2;
      } else {
        key = dailyKey(session.code, todayVn(), me.id);
      }
      if (await kv.get(key)) return bad("Em đã dùng lượt này rồi!", 409);
      const placeholder: ArenaResult = {
        pending: true,
        score: 0,
        correct: 0,
        total: 10,
        ms: 0,
        grade: lessonGradeFor(me.grade),
        at: Date.now(),
      };
      await kv.set(key, placeholder, ttl);
      return NextResponse.json({ ok: true, today: todayVn() });
    }

    if (action === "arenaSubmitDaily") {
      const result = cleanArenaResult(body);
      if (!result) return bad("Kết quả không hợp lệ.");
      const today = todayVn();
      const key = dailyKey(session.code, today, session.memberId);
      const prevDaily = await kv.get<ArenaResult>(key);
      if (!prevDaily) return bad("Em cần bấm Vào thi trước đã.", 409);
      if (!prevDaily.pending) return bad("Hôm nay em đã thi rồi, mai quay lại nhé!", 409);
      const family = await loadFamily(kv, session.code);
      const me = family?.members.find((m) => m.id === session.memberId);
      if (me) result.grade = lessonGradeFor(me.grade);
      await kv.set(key, result, ARENA_TTL);
      return NextResponse.json({ ok: true, today });
    }

    if (action === "duelCreate") {
      const family = await loadFamily(kv, session.code);
      const me = family?.members.find((m) => m.id === session.memberId);
      const rival = family?.members.find((m) => m.id === body.opponentId);
      if (!family || !me) return bad("Không tìm thấy hồ sơ.", 404);
      if (!rival || rival.id === me.id) return bad("Hãy chọn một bạn khác trong gia đình để thách đấu nhé!");
      const ids = (await kv.get<string[]>(duelIndexKey(session.code))) ?? [];
      const duel: Duel = {
        id: randomUUID().slice(0, 10),
        seed: randomUUID(),
        grade: Math.min(lessonGradeFor(me.grade), lessonGradeFor(rival.grade)),
        from: me.id,
        to: rival.id,
        createdAt: Date.now(),
      };
      await kv.set(duelKey(session.code, duel.id), duel, ARENA_TTL * 2);
      await kv.set(duelIndexKey(session.code), [duel.id, ...ids].slice(0, MAX_DUELS), ARENA_TTL * 2);
      return NextResponse.json({ duel });
    }

    if (action === "duelSubmit") {
      const id = String(body.duelId ?? "").slice(0, 20);
      const duel = await kv.get<Duel>(duelKey(session.code, id));
      if (!duel) return bad("Trận thách đấu đã hết hạn.", 404);
      if (duel.from !== session.memberId && duel.to !== session.memberId) {
        return bad("Đây không phải trận của em.", 403);
      }
      const result = cleanArenaResult(body);
      if (!result) return bad("Kết quả không hợp lệ.");
      const key = duelResultKey(session.code, id, session.memberId);
      const prevDuel = await kv.get<ArenaResult>(key);
      if (!prevDuel) return bad("Em cần bấm vào đấu trước đã.", 409);
      if (!prevDuel.pending) return bad("Em đã đấu trận này rồi!", 409);
      await kv.set(key, result, ARENA_TTL * 2);
      return NextResponse.json({ ok: true });
    }

    /* ---------- Ví tiền vàng của bé + Cửa hàng quà ---------- */
    if (action === "walletState") {
      const family = await loadFamily(kv, session.code);
      const me = family?.members.find((m) => m.id === session.memberId);
      if (!family || !me) return bad("Không tìm thấy hồ sơ.", 404);
      const [wallet, rewards] = await Promise.all([
        loadWallet(kv, session.code, me.id),
        loadRewards(kv, session.code),
      ]);
      const today = todayVn();
      const todayChest = wallet.entries.find((e) => e.kind === "chest" && e.date === today);
      return NextResponse.json({
        today,
        balance: walletBalance(wallet, rewards, me.id),
        earned: wallet.earned,
        gems: wallet.gems ?? 0,
        gemLog: (wallet.gemLog ?? []).slice(-12),
        entries: wallet.entries.slice(-30),
        todayChest: todayChest?.coins ?? null,
        items: rewards.items.filter((i) => i.active),
        redemptions: rewards.redemptions.filter((r) => r.memberId === me.id).slice(-20),
        limits: rewards.limits[me.id] ?? defaultLimits(me.grade),
        goal: rewards.goals[me.id] ?? null,
        hasParentPin: Boolean(rewards.parentPinHash),
        ...rhythmInfo(wallet, today),
        familyWeek: await familyWeekInfo(kv, family, wallet, me.id, today),
      });
    }

    /* Rương Gia Đình: cả nhà cùng học đủ trong tuần thì mỗi bé tự mở phần của mình */
    if (action === "openFamilyChest") {
      const family = await loadFamily(kv, session.code);
      if (!family || !family.members.some((m) => m.id === session.memberId)) return bad("Không tìm thấy hồ sơ.", 404);
      const today = todayVn();
      const wallet = await loadWallet(kv, session.code, session.memberId);
      const info = await familyWeekInfo(kv, family, wallet, session.memberId, today);
      if (info.claimed) return bad("Em đã mở Rương Gia Đình tuần này rồi!", 409);
      if (!info.enoughMembers) return bad("Rương Gia Đình dành cho nhà có từ 2 bé trở lên.", 409);
      if (!info.ready) {
        const left = info.members.filter((m) => m.days < FAMILY_CHEST_DAYS).map((m) => m.name);
        return bad(`Cả nhà cần mỗi bạn học ${FAMILY_CHEST_DAYS} ngày trong tuần. Còn chờ: ${left.join(", ")}.`, 409);
      }
      wallet.familyClaimed = [...(wallet.familyClaimed ?? []), info.week].slice(-60);
      wallet.entries.push({ date: today, coins: FAMILY_CHEST_COINS, kind: "family", note: "Rương Gia Đình", at: Date.now() });
      wallet.entries = wallet.entries.slice(-MAX_WALLET_ENTRIES);
      wallet.earned += FAMILY_CHEST_COINS;
      addGems(wallet, GEMS.familyChest, "Rương Gia Đình", today);
      await kv.set(walletKey(session.code, session.memberId), wallet);
      const rewards = await loadRewards(kv, session.code);
      return NextResponse.json({
        ok: true,
        coins: FAMILY_CHEST_COINS,
        balance: walletBalance(wallet, rewards, session.memberId),
        familyWeek: { ...info, claimed: true },
      });
    }

    /* Mở rương: máy chủ tung số tiền vàng, mỗi ngày đúng 1 lần (mở lại vẫn ra kết quả cũ) */
    if (action === "openChest") {
      const today = todayVn();
      const wallet = await loadWallet(kv, session.code, session.memberId);
      const existing = wallet.entries.find((e) => e.kind === "chest" && e.date === today);
      const rewards = await loadRewards(kv, session.code);
      if (existing) {
        const last = wallet.lastCard;
        return NextResponse.json({
          coins: existing.coins,
          already: true,
          balance: walletBalance(wallet, rewards, session.memberId),
          card: last && last.date === today && last.source === "daily" ? last : null,
          ...rhythmInfo(wallet, today),
        });
      }
      const recent = wallet.entries.filter((e) => e.kind === "chest").map((e) => e.coins);
      const coins = rollChestCoins(`${session.code}:${session.memberId}:${today}`, recent);
      const now = Date.now();
      // Trứng đầu tiên bắt đầu đếm từ ngày học này, kể cả khi bé chưa mở tab Bạn Đồng Hành
      petsOf(wallet);
      wallet.chestDays = chestDayCount(wallet) + 1;
      wallet.entries.push({ date: today, coins, kind: "chest", at: now });
      wallet.earned += coins;
      // Chạm mốc chăm chỉ: thưởng thêm ngay trong lần mở rương này
      const claimed = new Set(wallet.milestones ?? []);
      const reached = MILESTONES.filter((m) => wallet.chestDays! >= m.days && !claimed.has(m.days));
      for (const m of reached) {
        claimed.add(m.days);
        wallet.entries.push({ date: today, coins: m.coins, kind: "milestone", note: `Mốc ${m.days} ngày học`, at: now + m.days });
        wallet.earned += m.coins;
      }
      wallet.milestones = [...claimed].sort((a, b) => a - b);
      // Ngọc: 2 mỗi rương + 1 cho mỗi thử thách làm thêm ngoài 3 cái (tối đa 3) + 5 mỗi mốc chăm chỉ
      const extra = Math.max(0, Math.min(GEMS.extraQuestMax, Math.floor(Number(body.questsDone) || 0) - 3));
      let gems = addGems(wallet, GEMS.dailyChest + extra * GEMS.extraQuest, extra > 0 ? `Rương Kho Báu (+${extra} thử thách làm thêm)` : "Rương Kho Báu", today);
      for (const m of reached) gems += addGems(wallet, GEMS.milestone, `Mốc ${m.days} ngày học`, today);
      wallet.entries = wallet.entries.slice(-MAX_WALLET_ENTRIES);
      // Mỗi rương ngày có 1 thẻ sưu tầm
      const drop = addCardToWallet(
        wallet,
        rollCard(`${session.code}:${session.memberId}:${today}:card`, wallet.cards ?? {}, "common", today),
        dustMultiplier(today)
      );
      wallet.lastCard = { ...drop, date: today, source: "daily" };
      feedPets(wallet, 1);
      await kv.set(walletKey(session.code, session.memberId), wallet);
      return NextResponse.json({
        coins,
        already: false,
        balance: walletBalance(wallet, rewards, session.memberId),
        milestones: reached,
        card: drop,
        gems,
        gemBalance: wallet.gems ?? 0,
        ...rhythmInfo(wallet, today),
      });
    }

    /* Rương Tuần: đủ 5 ngày mở rương trong tuần thì được mở 1 lần */
    if (action === "openWeeklyChest") {
      const today = todayVn();
      const week = weekStartOf(today);
      const wallet = await loadWallet(kv, session.code, session.memberId);
      const rewards = await loadRewards(kv, session.code);
      if ((wallet.weeklyClaimed ?? []).includes(week)) {
        return bad("Tuần này em đã mở Rương Tuần rồi, tuần sau gặp lại nhé!", 409);
      }
      const days = chestDaysThisWeek(wallet.entries, today);
      if (days < WEEKLY_DAYS_NEEDED) {
        return bad(`Em cần mở rương ngày ${WEEKLY_DAYS_NEEDED} ngày trong tuần (mới được ${days} ngày).`, 409);
      }
      wallet.weeklyClaimed = [...(wallet.weeklyClaimed ?? []), week].slice(-60);
      wallet.entries.push({ date: today, coins: WEEKLY_COINS, kind: "weekly", note: "Rương Tuần", at: Date.now() });
      wallet.entries = wallet.entries.slice(-MAX_WALLET_ENTRIES);
      wallet.earned += WEEKLY_COINS;
      const weeklyDrop = addCardToWallet(
        wallet,
        rollCard(`${session.code}:${session.memberId}:${week}:weekly`, wallet.cards ?? {}, "rare", today),
        dustMultiplier(today)
      );
      wallet.lastCard = { ...weeklyDrop, date: today, source: "weekly" };
      feedPets(wallet, 2);
      // Pha lê Cầu Vồng: bé tự chọn tặng cho bạn đồng hành nào (dùng ngay hoặc cất lại)
      if (wallet.pets) wallet.pets.giftCrystals = (wallet.pets.giftCrystals ?? 0) + 1;
      addGems(wallet, GEMS.weeklyChest, "Rương Tuần", today);
      await kv.set(walletKey(session.code, session.memberId), wallet);
      return NextResponse.json({
        coins: WEEKLY_COINS,
        card: weeklyDrop,
        gems: GEMS.weeklyChest,
        gemBalance: wallet.gems ?? 0,
        balance: walletBalance(wallet, rewards, session.memberId),
        ...rhythmInfo(wallet, today),
      });
    }

    /* Album thẻ: trả lời đúng câu đố thì thẻ phát sáng */
    if (action === "cardQuiz") {
      const card = findCard(String(body.cardId ?? ""));
      if (!card) return bad("Không tìm thấy thẻ.", 404);
      const today = todayVn();
      const wallet = await loadWallet(kv, session.code, session.memberId);
      if (!wallet.cards?.[card.id]) return bad("Em chưa có thẻ này.");
      if ((wallet.glowing ?? []).includes(card.id)) {
        return NextResponse.json({ correct: true, already: true, ...rhythmInfo(wallet, today) });
      }
      if (String(body.answer ?? "") !== card.answer) {
        return NextResponse.json({ correct: false, ...rhythmInfo(wallet, today) });
      }
      wallet.glowing = [...(wallet.glowing ?? []), card.id];
      wallet.stardust = (wallet.stardust ?? 0) + QUIZ_DUST * dustMultiplier(today);
      const completed = newlyCompletedAlbums(wallet);
      for (const albumId of completed) {
        wallet.albumsDone = [...(wallet.albumsDone ?? []), albumId];
        wallet.entries.push({
          date: today,
          coins: ALBUM_COMPLETE_COINS,
          kind: "milestone",
          note: "Hoàn thành album thẻ",
          at: Date.now(),
        });
        wallet.earned += ALBUM_COMPLETE_COINS;
      }
      wallet.entries = wallet.entries.slice(-MAX_WALLET_ENTRIES);
      await kv.set(walletKey(session.code, session.memberId), wallet);
      const rewards = await loadRewards(kv, session.code);
      return NextResponse.json({
        correct: true,
        completedAlbums: completed,
        balance: walletBalance(wallet, rewards, session.memberId),
        ...rhythmInfo(wallet, today),
      });
    }

    /* Đổi bụi sao lấy một thẻ Thường/Hiếm em chưa có */
    if (action === "craftCard") {
      const card = findCard(String(body.cardId ?? ""));
      if (!card) return bad("Không tìm thấy thẻ.", 404);
      if (isDeedOnly(card)) return bad("Thẻ Trái tim vàng chỉ ghép được từ việc tốt thôi!");
      const season = seasonOfCard(card);
      if (season && !activeSeasons(todayVn()).includes(season)) return bad("Thẻ mùa lễ chỉ đổi được trong đúng mùa đó thôi!");
      const cost = RARITY_INFO[card.rarity].craftCost;
      const wallet = await loadWallet(kv, session.code, session.memberId);
      if (wallet.cards?.[card.id]) return bad("Em đã có thẻ này rồi.");
      if ((wallet.stardust ?? 0) < cost) return bad(`Em cần ${cost} bụi sao (đang có ${wallet.stardust ?? 0}).`);
      wallet.stardust = (wallet.stardust ?? 0) - cost;
      wallet.cards = { ...(wallet.cards ?? {}), [card.id]: 1 };
      await kv.set(walletKey(session.code, session.memberId), wallet);
      return NextResponse.json({ ok: true, ...rhythmInfo(wallet, todayVn()) });
    }

    /* ---------- Việc tốt & Cây Yêu Thương ---------- */
    if (action === "heartState") {
      const family = await loadFamily(kv, session.code);
      if (!family) return bad("Không tìm thấy gia đình.", 404);
      const [wallet, rewards] = await Promise.all([
        loadWallet(kv, session.code, session.memberId),
        loadRewards(kv, session.code),
      ]);
      const today = todayVn();
      const mine = (rewards.deeds ?? []).filter((d) => d.memberId === session.memberId);
      return NextResponse.json({
        today,
        myDeeds: mine.slice(-20).reverse(),
        todayCount: mine.filter((d) => d.date === today && d.status !== "cancelled" && d.status !== "rejected").length,
        heartPieces: wallet.heartPieces ?? 0,
        hasParentPin: Boolean(rewards.parentPinHash),
        ...treeInfo(rewards, family),
      });
    }

    if (action === "deedDone") {
      const deed = findDeed(String(body.deedId ?? ""));
      if (!deed) return bad("Không tìm thấy việc tốt này.", 404);
      const rewards = await loadRewards(kv, session.code);
      const today = todayVn();
      const deeds = rewards.deeds ?? [];
      const mineToday = deeds.filter(
        (d) => d.memberId === session.memberId && d.date === today && (d.status === "pending" || d.status === "approved")
      );
      if (mineToday.length >= MAX_DEEDS_PER_DAY) {
        return bad(`Hôm nay em đã báo ${MAX_DEEDS_PER_DAY} việc tốt rồi. Mai làm tiếp nhé!`);
      }
      if (mineToday.some((d) => d.deedId === deed.id)) return bad("Em đã báo việc này hôm nay rồi.");
      const record: DeedRecord = {
        id: randomUUID(),
        memberId: session.memberId,
        deedId: deed.id,
        date: today,
        status: "pending",
        createdAt: Date.now(),
      };
      rewards.deeds = [...deeds, record].slice(-MAX_DEED_RECORDS);
      await kv.set(rewardsKey(session.code), rewards);
      return NextResponse.json({ deed: record });
    }

    if (action === "deedCancel") {
      const rewards = await loadRewards(kv, session.code);
      const d = (rewards.deeds ?? []).find((x) => x.id === body.id && x.memberId === session.memberId);
      if (!d || d.status !== "pending") return bad("Việc này đã được bố mẹ xem rồi.");
      d.status = "cancelled";
      d.resolvedAt = Date.now();
      await kv.set(rewardsKey(session.code), rewards);
      return NextResponse.json({ ok: true });
    }

    /* Vị khách lạ: +1 bụi sao, mỗi ngày tối đa 1 lần */
    /* Nghỉ giải lao đủ giờ: +1 bụi sao, tối đa 3 lần/ngày */
    if (action === "restReward") {
      const today = todayVn();
      const wallet = await loadWallet(kv, session.code, session.memberId);
      const days = { ...(wallet.restDays ?? {}) };
      if ((days[today] ?? 0) >= MAX_REST_REWARDS) return bad("Hôm nay em đã nhận đủ thưởng nghỉ ngơi rồi.", 409);
      days[today] = (days[today] ?? 0) + 1;
      wallet.restDays = Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b)).slice(-30));
      wallet.stardust = (wallet.stardust ?? 0) + 1;
      await kv.set(walletKey(session.code, session.memberId), wallet);
      return NextResponse.json({ ok: true, gained: 1, stardust: wallet.stardust });
    }

    if (action === "visitorClaim") {
      const today = todayVn();
      if (!visitorFor(session.code, session.memberId, today)) return bad("Hôm nay chưa có vị khách nào ghé.");
      if ((await loadRewards(kv, session.code)).surprisesOff) return bad("Bố mẹ đã tắt vị khách lạ.");
      const wallet = await loadWallet(kv, session.code, session.memberId);
      if ((wallet.visitorDays ?? []).includes(today)) return NextResponse.json({ already: true, stardust: wallet.stardust ?? 0 });
      wallet.visitorDays = [...(wallet.visitorDays ?? []), today].slice(-40);
      wallet.stardust = (wallet.stardust ?? 0) + dustMultiplier(today);
      await kv.set(walletKey(session.code, session.memberId), wallet);
      return NextResponse.json({ ok: true, stardust: wallet.stardust, gained: dustMultiplier(today) });
    }

    /* Ngọc từ việc học: lượt Học Bài, huy hiệu mới, lên cấp */
    if (action === "claimGems") {
      const today = todayVn();
      const wallet = await loadWallet(kv, session.code, session.memberId);
      const kind = String(body.kind ?? "");
      let gained = 0;
      if (kind === "study") {
        const pct = Number(body.pct);
        const day = wallet.gemStudy?.date === today ? wallet.gemStudy : { date: today, count: 0 };
        if (Number.isFinite(pct) && pct >= 70 && day.count < GEMS.studyMaxPerDay) {
          gained = addGems(wallet, pct >= 100 ? GEMS.studyPerfect : GEMS.study, pct >= 100 ? "Học Bài đúng hết" : "Học Bài từ 70%", today);
          wallet.gemStudy = { date: today, count: day.count + 1 };
        }
      } else if (kind === "badge" || kind === "level") {
        const id = String(body.id ?? "").slice(0, 60);
        const key = `${kind}:${id}`;
        if (id && !(wallet.gemClaims ?? []).includes(key)) {
          wallet.gemClaims = [...(wallet.gemClaims ?? []), key].slice(-300);
          gained = addGems(wallet, kind === "badge" ? GEMS.badge : GEMS.levelUp, kind === "badge" ? "Huy hiệu mới" : `Lên cấp ${id}`, today);
        }
      } else {
        return bad("Loại phần thưởng không hợp lệ.");
      }
      if (gained > 0) await kv.set(walletKey(session.code, session.memberId), wallet);
      return NextResponse.json({ gained, gems: wallet.gems ?? 0 });
    }

    /* ---------- Bạn đồng hành ---------- */
    if (typeof action === "string" && action.startsWith("pet") && !action.startsWith("parent")) {
      const family = await loadFamily(kv, session.code);
      const me = family?.members.find((m) => m.id === session.memberId);
      if (!family || !me) return bad("Không tìm thấy hồ sơ.", 404);
      const wallet = await loadWallet(kv, session.code, me.id);
      const pets = petsOf(wallet);
      const save = async (extra: Record<string, unknown> = {}) => {
        await kv.set(walletKey(session.code, me.id), wallet);
        const coins = walletBalance(wallet, await loadRewards(kv, session.code), me.id);
        return NextResponse.json({ ...petView(wallet), coins, ...extra });
      };

      if (action === "petState") return save({ surprisesOff: (await loadRewards(kv, session.code)).surprisesOff === true });

      if (action === "petHatch") {
        const egg = pets.eggs.find((e) => e.id === body.eggId);
        if (!egg) return bad("Không tìm thấy quả trứng.", 404);
        const days = chestDayCount(wallet) - egg.startDays;
        if (days < egg.needDays) return bad(`Trứng cần thêm ${egg.needDays - days} ngày học nữa mới nở.`);
        if (pets.companions.length >= MAX_COMPANIONS) return bad("Nhà em đã đủ chỗ cho bạn đồng hành rồi!");
        const line = pickHatchLine(`${session.code}:${me.id}:${egg.id}`, pets.companions.map((c) => c.line));
        const companion = { id: randomUUID(), line: line.id, stage: 0 as const, energy: 0, hatchedDate: todayVn() };
        pets.companions.push(companion);
        pets.eggs = pets.eggs.filter((e) => e.id !== egg.id);
        if (!pets.activeId) pets.activeId = companion.id;
        return save({ hatched: companion });
      }

      const target = pets.companions.find((c) => c.id === body.id);

      if (action === "petSetActive") {
        if (!target) return bad("Không tìm thấy bạn đồng hành.", 404);
        pets.activeId = target.id;
        return save();
      }

      if (action === "petRename") {
        if (!target) return bad("Không tìm thấy bạn đồng hành.", 404);
        const name = typeof body.nickname === "string" ? body.nickname.trim().slice(0, 16) : "";
        target.nickname = name || undefined;
        return save();
      }

      if (action === "petEvolve") {
        if (!target) return bad("Không tìm thấy bạn đồng hành.", 404);
        const need = evolveNeed(target.stage);
        const line = findPetLine(target.line);
        if (!need || !line) return bad("Bạn này đã trưởng thành rồi!");
        if (target.energy < need.energy) return bad(`Cần thêm ${need.energy - target.energy} năng lượng nữa.`);
        const have = pets.crystals[line.element] ?? 0;
        if (have < need.crystals) {
          return bad(`Cần ${need.crystals} ${ELEMENT_INFO[line.element].crystalVi} (đang có ${have}).`);
        }
        pets.crystals[line.element] = have - need.crystals;
        target.stage = (target.stage + 1) as 1 | 2;
        target.energy = 0;
        target.shownStage = undefined;
        return save({ evolved: target });
      }

      /* Tặng Pha lê Cầu Vồng cho một bạn: thành pha lê đúng hệ của bạn ấy, cất trong túi */
      if (action === "petGiveCrystal") {
        if (!target) return bad("Không tìm thấy bạn đồng hành.", 404);
        const line = findPetLine(target.line);
        if (!line) return bad("Không tìm thấy bạn đồng hành.", 404);
        if ((pets.giftCrystals ?? 0) < 1) return bad("Em chưa có Pha lê Cầu Vồng nào.");
        pets.giftCrystals = (pets.giftCrystals ?? 0) - 1;
        pets.crystals[line.element] = (pets.crystals[line.element] ?? 0) + 1;
        return save({ given: { id: target.id, element: line.element } });
      }

      /* Chọn dạng hiển thị: bé thích dạng nhỏ thì giữ, vẫn không mất tiến hoá */
      if (action === "petShowStage") {
        if (!target) return bad("Không tìm thấy bạn đồng hành.", 404);
        const st = Number(body.stage);
        if (!Number.isInteger(st) || st < 0 || st > target.stage) return bad("Bạn ấy chưa đạt dạng này.");
        target.shownStage = st === target.stage ? undefined : (st as 0 | 1 | 2);
        return save();
      }

      if (action === "petRobotCare" || action === "petRobotPuzzle") {
        if (!target) return bad("Không tìm thấy bạn đồng hành.", 404);
        if (findPetLine(target.line)?.element !== "metal") return bad("Chỉ các bạn rô-bốt hệ Kim mới cần bảo dưỡng.");
        const today = todayVn();
        const care = careForToday(pets.robotCare?.[target.id], today);
        if (careDone(care)) return bad("Hôm nay bạn rô-bốt đã được bảo dưỡng xong rồi. Mai gặp lại nhé!");
        let correct: boolean | undefined;
        if (action === "petRobotCare") {
          const step = String(body.step ?? "") as CareStep;
          if (!CARE_STEPS.some((s) => s.id === step)) return bad("Bước bảo dưỡng không hợp lệ.");
          if (!care.steps.includes(step)) care.steps.push(step);
        } else {
          const choice = Number(body.choice);
          correct = choice === dailyPuzzle(puzzleSeed(target.id, today)).answer;
          if (correct) care.solved = true;
        }
        let reward: { energy: number; gear: boolean } | undefined;
        if (careDone(care)) {
          care.sessions += 1;
          const before = target.energy;
          target.energy = Math.min(energyCap(target.stage), target.energy + ROBOT_CARE_ENERGY);
          const gear = care.sessions % GEAR_EVERY === 0;
          if (gear) pets.crystals.metal = (pets.crystals.metal ?? 0) + 1;
          reward = { energy: target.energy - before, gear };
        }
        pets.robotCare = { ...(pets.robotCare ?? {}), [target.id]: care };
        return save({ correct, reward });
      }

      /* Cửa hàng Bạn Đồng Hành: mua bằng Ngọc */
      if (action === "petShopBuy") {
        const item = findShopItem(String(body.item ?? ""));
        if (!item) return bad("Không tìm thấy món đồ này.");
        const today = todayVn();
        const gems = wallet.gems ?? 0;
        if (gems < item.price) return bad(`Cần ${item.price} 💠 (em đang có ${gems}). Học thêm để nhận Ngọc nhé!`);
        if (item.kind === "treat") {
          if (!target) return bad("Em chọn bạn đồng hành để cho ăn nhé.");
          const day = pets.treats?.date === today ? pets.treats : { date: today, count: 0 };
          if (day.count >= TREATS_PER_DAY) return bad(`Hôm nay các bạn đã ăn ${TREATS_PER_DAY} cái bánh rồi, no căng bụng! Mai nhé.`);
          const cap = energyCap(target.stage);
          if (cap === 0 || target.energy >= cap) return bad("Bạn ấy đã đầy năng lượng rồi!");
          target.energy = Math.min(cap, target.energy + (item.energy ?? 0));
          pets.treats = { date: today, count: day.count + 1 };
        } else if (item.kind === "crystal") {
          const week = weekStartOf(today);
          const wk = pets.crystalBuys?.week === week ? pets.crystalBuys : { week, count: 0 };
          if (wk.count >= CRYSTALS_PER_WEEK) return bad(`Mỗi tuần chỉ đổi được ${CRYSTALS_PER_WEEK} Pha lê Cầu Vồng thôi.`);
          pets.giftCrystals = (pets.giftCrystals ?? 0) + 1;
          pets.crystalBuys = { week, count: wk.count + 1 };
        } else {
          if ((pets.owned ?? []).includes(item.id)) return bad("Em đã có món này rồi!");
          pets.owned = [...(pets.owned ?? []), item.id];
        }
        wallet.gems = gems - item.price;
        wallet.gemLog = [...(wallet.gemLog ?? []), { date: today, gems: -item.price, note: `Mua ${item.vi}` }].slice(-30);
        return save({ bought: item.id });
      }

      /* Đeo / tháo đồ cho một bạn */
      if (action === "petEquip") {
        if (!target) return bad("Không tìm thấy bạn đồng hành.", 404);
        const slot = body.slot === "held" ? "held" : body.slot === "hat" ? "hat" : null;
        if (!slot) return bad("Chỗ đeo không hợp lệ.");
        const itemId = body.item == null ? null : String(body.item);
        if (itemId) {
          const item = findShopItem(itemId);
          if (!item || item.kind !== slot || !(pets.owned ?? []).includes(itemId)) return bad("Em chưa có món đồ này.");
        }
        const gear = { ...(pets.gear?.[target.id] ?? {}) };
        if (itemId) gear[slot] = itemId;
        else delete gear[slot];
        pets.gear = { ...(pets.gear ?? {}), [target.id]: gear };
        return save();
      }

      if (action === "petSetBackground") {
        const itemId = body.item == null ? null : String(body.item);
        if (itemId) {
          const item = findShopItem(itemId);
          if (!item || item.kind !== "background" || !(pets.owned ?? []).includes(itemId)) return bad("Em chưa có phông nền này.");
        }
        pets.background = itemId ?? undefined;
        return save();
      }

      if (action === "petBuyCrystal") {
        const el = String(body.element ?? "") as PetElement;
        if (!(el in ELEMENT_INFO)) return bad("Loại pha lê không hợp lệ.");
        if ((wallet.stardust ?? 0) < CRYSTAL_DUST_COST) return bad(`Cần ${CRYSTAL_DUST_COST} bụi sao (đang có ${wallet.stardust ?? 0}).`);
        wallet.stardust = (wallet.stardust ?? 0) - CRYSTAL_DUST_COST;
        pets.crystals[el] = (pets.crystals[el] ?? 0) + 1;
        return save();
      }

      const readMetrics = (): ChallengeMetrics => {
        const raw = (body.metrics ?? {}) as Record<string, unknown>;
        const m = {} as ChallengeMetrics;
        for (const k of ["lookups", "flashcards", "games", "lessonParts", "explore", "gratitude", "xp", "stars", "bosses", "wordOfDay"] as const) {
          m[k] = Math.max(0, Math.floor(Number(raw[k]) || 0));
        }
        m.studyDays = chestDayCount(wallet);
        return m;
      };

      if (action === "petStartChallenge") {
        if (pets.companions.length === 0) return bad("Em cần nở bạn đồng hành đầu tiên trước đã.");
        if (pets.eggs.length > 0) return bad("Em đang có trứng chờ nở rồi.");
        if (pets.challenge) return bad("Em đang làm thử thách rồi.");
        pets.challenge = {
          id: randomUUID(),
          startedAt: Date.now(),
          tasks: buildChallenge(`${session.code}:${me.id}:${pets.companions.length}`, me.grade, readMetrics()),
        };
        return save();
      }

      if (action === "petClaimChallenge") {
        if (!pets.challenge) return bad("Em chưa bắt đầu thử thách.");
        const m = readMetrics();
        const left = pets.challenge.tasks.filter((t) => taskProgress(t, m) < t.target).length;
        if (left > 0) return bad(`Còn ${left} thử thách chưa xong.`);
        pets.challenge = undefined;
        pets.eggs.push({ id: randomUUID(), source: "challenge", startDays: chestDayCount(wallet), needDays: NEXT_EGG_DAYS, createdAt: Date.now() });
        return save({ egg: true });
      }

      return bad("Thao tác không hợp lệ.");
    }

    if (action === "redeem") {
      const rewards = await loadRewards(kv, session.code);
      const item = rewards.items.find((i) => i.id === body.itemId && i.active);
      if (!item) return bad("Món quà này không còn trong cửa hàng.", 404);
      const pending = rewards.redemptions.filter(
        (r) => r.memberId === session.memberId && r.status === "pending"
      ).length;
      if (pending >= MAX_PENDING_PER_CHILD) {
        return bad("Em đang chờ bố mẹ duyệt 5 món rồi, đợi bố mẹ trao quà đã nhé!");
      }
      const wallet = await loadWallet(kv, session.code, session.memberId);
      const balance = walletBalance(wallet, rewards, session.memberId);
      if (balance < item.price) return bad(`Em cần thêm ${item.price - balance} tiền vàng nữa.`);
      const redemption: Redemption = {
        id: randomUUID().slice(0, 10),
        memberId: session.memberId,
        itemId: item.id,
        emoji: item.emoji,
        name: item.name,
        price: item.price,
        status: "pending",
        createdAt: Date.now(),
      };
      rewards.redemptions = [...rewards.redemptions, redemption].slice(-MAX_REDEMPTIONS);
      if (rewards.goals[session.memberId] === item.id) delete rewards.goals[session.memberId];
      await kv.set(rewardsKey(session.code), rewards);
      return NextResponse.json({ redemption, balance: balance - item.price });
    }

    if (action === "cancelRedeem") {
      const rewards = await loadRewards(kv, session.code);
      const r = rewards.redemptions.find((x) => x.id === body.id && x.memberId === session.memberId);
      if (!r || r.status !== "pending") return bad("Không huỷ được yêu cầu này.");
      r.status = "cancelled";
      r.resolvedAt = Date.now();
      await kv.set(rewardsKey(session.code), rewards);
      return NextResponse.json({ ok: true });
    }

    if (action === "setGoal") {
      const rewards = await loadRewards(kv, session.code);
      const itemId = String(body.itemId ?? "");
      if (itemId && !rewards.items.some((i) => i.id === itemId && i.active)) return bad("Không tìm thấy món quà.");
      if (itemId) rewards.goals[session.memberId] = itemId;
      else delete rewards.goals[session.memberId];
      await kv.set(rewardsKey(session.code), rewards);
      return NextResponse.json({ ok: true });
    }

    /* ---------- Phụ huynh (cần Mã phụ huynh) ---------- */
    if (action === "parentSetPin") {
      const pin = String(body.pin ?? "");
      if (!PARENT_PIN_REGEX.test(pin)) return bad("Mã phụ huynh gồm 4–6 chữ số.");
      const rewards = await loadRewards(kv, session.code);
      if (rewards.parentPinHash) {
        if ((await getPinFailures(kv, session.code, PARENT_FAIL_ID)) >= MAX_FAILS) {
          return bad("Nhập sai nhiều lần, thử lại sau 10 phút.", 429);
        }
        if (!verifyPin(String(body.oldPin ?? ""), rewards.parentPinHash)) {
          await registerPinFailure(kv, session.code, PARENT_FAIL_ID);
          return bad("Mã phụ huynh cũ chưa đúng.", 401);
        }
      }
      rewards.parentPinHash = hashPin(pin);
      await kv.set(rewardsKey(session.code), rewards);
      return NextResponse.json({ ok: true });
    }

    if (typeof action === "string" && action.startsWith("parent")) {
      const rewards = await loadRewards(kv, session.code);
      if (!rewards.parentPinHash) return bad("Bố mẹ cần tạo Mã phụ huynh trước.", 403);
      if ((await getPinFailures(kv, session.code, PARENT_FAIL_ID)) >= MAX_FAILS) {
        return bad("Nhập sai Mã phụ huynh nhiều lần, thử lại sau 10 phút.", 429);
      }
      if (!verifyPin(String(body.parentPin ?? ""), rewards.parentPinHash)) {
        const fails = await registerPinFailure(kv, session.code, PARENT_FAIL_ID);
        return bad(`Mã phụ huynh chưa đúng (còn ${Math.max(0, MAX_FAILS - fails)} lần thử).`, 401);
      }
      await clearPinFailures(kv, session.code, PARENT_FAIL_ID);
      const family = await loadFamily(kv, session.code);
      if (!family) return bad("Không tìm thấy gia đình.", 404);

      if (action === "parentVerify") return NextResponse.json({ ok: true });

      if (action === "parentState") {
        const children = await Promise.all(
          family.members.map(async (m) => {
            const wallet = await loadWallet(kv, session.code, m.id);
            return {
              ...publicMember(m),
              balance: walletBalance(wallet, rewards, m.id),
              earned: wallet.earned,
              entries: wallet.entries.slice(-15),
              limits: rewards.limits[m.id] ?? defaultLimits(m.grade),
            };
          })
        );
        return NextResponse.json({
          items: rewards.items,
          redemptions: rewards.redemptions.slice(-100),
          deeds: (rewards.deeds ?? []).slice(-60),
          treeLeaves: rewards.treeLeaves ?? 0,
          surprisesOff: rewards.surprisesOff === true,
          children,
        });
      }

      if (action === "parentSetSurprises") {
        rewards.surprisesOff = body.on === false;
        await kv.set(rewardsKey(session.code), rewards);
        return NextResponse.json({ surprisesOff: rewards.surprisesOff });
      }

      if (action === "parentSaveItems") {
        const items = cleanShopItems(body.items);
        if (!items) return bad("Danh sách quà chưa hợp lệ (mỗi món cần tên và giá từ 1 đến 9999).");
        rewards.items = items;
        await kv.set(rewardsKey(session.code), rewards);
        return NextResponse.json({ items });
      }

      if (action === "parentResolve") {
        const r = rewards.redemptions.find((x) => x.id === body.id);
        if (!r || r.status !== "pending") return bad("Yêu cầu này đã được xử lý.");
        r.status = body.approve ? "approved" : "rejected";
        r.resolvedAt = Date.now();
        await kv.set(rewardsKey(session.code), rewards);
        return NextResponse.json({ ok: true });
      }

      if (action === "parentResolveDeed") {
        const d = (rewards.deeds ?? []).find((x) => x.id === body.id);
        if (!d || d.status !== "pending") return bad("Việc tốt này đã được xử lý.");
        d.resolvedAt = Date.now();
        if (!body.approve) {
          d.status = "rejected";
          await kv.set(rewardsKey(session.code), rewards);
          return NextResponse.json({ ok: true });
        }
        d.status = "approved";
        rewards.treeLeaves = (rewards.treeLeaves ?? 0) + 1;
        const wallet = await loadWallet(kv, session.code, d.memberId);
        const deed = findDeed(d.deedId);
        wallet.entries.push({
          date: todayVn(),
          coins: DEED_COINS,
          kind: "deed",
          note: deed ? `Việc tốt: ${deed.vi}`.slice(0, 60) : "Việc tốt",
          at: Date.now(),
        });
        wallet.entries = wallet.entries.slice(-MAX_WALLET_ENTRIES);
        wallet.earned += DEED_COINS;
        wallet.heartPieces = (wallet.heartPieces ?? 0) + 1;
        feedPets(wallet, 1);
        let card: string | null = null;
        if (wallet.heartPieces >= HEART_PIECES_PER_CARD) {
          const picked = pickHeartCard(`${session.code}:${d.memberId}:${d.id}`, wallet.cards ?? {});
          wallet.heartPieces -= HEART_PIECES_PER_CARD;
          if (picked) {
            addCardToWallet(wallet, picked);
            d.cardId = picked.id;
            card = picked.id;
          } else {
            // Đã đủ cả bộ: đổi thành bụi sao
            wallet.stardust = (wallet.stardust ?? 0) + 10;
          }
        }
        await kv.set(walletKey(session.code, d.memberId), wallet);
        await kv.set(rewardsKey(session.code), rewards);
        return NextResponse.json({ ok: true, card, treeLeaves: rewards.treeLeaves });
      }

      if (action === "parentSaveLimits") {
        const member = family.members.find((m) => m.id === body.memberId);
        if (!member) return bad("Không tìm thấy bé.", 404);
        rewards.limits[member.id] = cleanLimits(body.limits, member.grade);
        await kv.set(rewardsKey(session.code), rewards);
        return NextResponse.json({ limits: rewards.limits[member.id] });
      }

      if (action === "parentBonus") {
        const member = family.members.find((m) => m.id === body.memberId);
        if (!member) return bad("Không tìm thấy bé.", 404);
        const coins = Math.round(Number(body.coins));
        if (!Number.isFinite(coins) || coins === 0 || Math.abs(coins) > 100) {
          return bad("Số tiền vàng từ -100 đến 100 (khác 0).");
        }
        const wallet = await loadWallet(kv, session.code, member.id);
        const balance = walletBalance(wallet, rewards, member.id);
        const applied = Math.max(coins, -balance);
        if (applied === 0) return bad("Ví của bé đang hết tiền vàng.");
        const note = typeof body.note === "string" ? body.note.trim().slice(0, 60) : "";
        wallet.entries.push({ date: todayVn(), coins: applied, kind: "bonus", note: note || undefined, at: Date.now() });
        wallet.entries = wallet.entries.slice(-MAX_WALLET_ENTRIES);
        wallet.earned += applied;
        await kv.set(walletKey(session.code, member.id), wallet);
        return NextResponse.json({ balance: balance + applied });
      }

      return bad("Thao tác không hợp lệ.");
    }

    if (action === "logout") {
      await deleteSession(kv, String(body.token));
      return NextResponse.json({ ok: true });
    }

    return bad("Thao tác không hợp lệ.");
  } catch (err) {
    console.error("family api error", err);
    return bad("Máy chủ đang bận, bé thử lại sau chút nhé!", 500);
  }
}
