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

/** Tóm tắt điểm số của một bé cho Bảng Thi Đua */
function summarize(data: MemberData | null) {
  const p = (data?.progress ?? {}) as Record<string, unknown>;
  return {
    xp: Number(p.xp ?? 0),
    level: Number(p.level ?? 1),
    weeklyXp: Number(p.weeklyXp ?? 0),
    weekKey: typeof p.weekKey === "string" ? p.weekKey : "",
    streakDays: Number(p.streakDays ?? 0),
    outfit: typeof p.outfit === "string" ? p.outfit : "captain",
    bossCount: Array.isArray(p.bossDefeated) ? p.bossDefeated.length : 0,
    lastActiveDate: typeof p.lastActiveDate === "string" ? p.lastActiveDate : "",
  };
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
