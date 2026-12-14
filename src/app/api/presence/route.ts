import { NextResponse, type NextRequest } from "next/server";
import { getKv, readSession } from "@/lib/familyStore";
import {
  DAU_TTL_SECONDS,
  PRESENCE_KEY,
  VISITOR_ID_REGEX,
  dauKey,
  presenceField,
  todayVn,
  type PresenceEntry,
} from "@/lib/presence";

/** Nhịp tim "đang dùng web": không cần đăng nhập, không trả dữ liệu gì ngoài ok */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const kv = getKv();
  if (!kv) return NextResponse.json({ ok: false });
  const raw = await req.text();
  if (raw.length > 2000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const visitorId = String(body.visitorId ?? "");
  if (!VISITOR_ID_REGEX.test(visitorId)) return NextResponse.json({ ok: false }, { status: 400 });
  const tab = typeof body.tab === "string" && /^[a-z-]{1,20}$/.test(body.tab) ? body.tab : undefined;

  const session = typeof body.token === "string" && body.token ? await readSession(kv, body.token) : null;
  const entry: PresenceEntry = session
    ? { t: Date.now(), kind: "kid", code: session.code, memberId: session.memberId, tab }
    : { t: Date.now(), kind: "guest", tab };
  const field = presenceField(entry, visitorId);
  const day = dauKey(todayVn());
  await Promise.all([
    kv.hset(PRESENCE_KEY, field, JSON.stringify(entry)),
    kv.hset(day, field, entry.kind),
  ]);
  await kv.expire(day, DAU_TTL_SECONDS);
  // Trình duyệt này vừa đăng nhập: bỏ lượt "khách" cũ để không đếm 2 lần
  if (session) {
    const guestField = `g:${visitorId}`;
    await Promise.all([kv.hdel(PRESENCE_KEY, [guestField]), kv.hdel(day, [guestField])]);
  }
  return NextResponse.json({ ok: true });
}
