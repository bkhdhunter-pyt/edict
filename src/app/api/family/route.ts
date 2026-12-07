import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "crypto";
import {
  AVATARS,
  NOT_CONFIGURED_MESSAGE,
  PIN_REGEX,
  type FamilyMember,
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
} from "@/lib/familyStore";
import { calculateLevelInfo } from "@/features/progression/xpEngine";
import { applyInactivityDecay } from "@/features/progression/xpRules";
import { buildChildReport } from "@/lib/familyReport";

const MAX_MEMBERS = 8;
const MAX_FAILS = 5;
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
      return NextResponse.json({
        today,
        members: family.members.map(publicMember),
        daily,
        duels,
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
