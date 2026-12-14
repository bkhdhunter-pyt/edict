"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LogOut, RefreshCw, Search, ShieldCheck, X } from "lucide-react";

/* ---------- Kiểu dữ liệu trả về từ /api/admin ---------- */

interface MemberRow {
  code: string;
  memberId: string;
  name: string;
  avatar: string;
  grade: number;
  createdAt: number;
  familySize: number;
  lastSeen: number;
  online: boolean;
  lastStudyDate: string;
  xp: number;
  level: number;
  streakDays: number;
  badges: number;
  bosses: number;
  xp7: number;
  minutes7: number;
  savedWords: number;
  chestDays: number;
  coins: number;
  cards: number;
  pets: number;
  topPetStage: number;
}

interface Dashboard {
  now: number;
  today: string;
  online: { total: number; kids: number; guests: number; tabs: Record<string, number> };
  daily: Array<{ date: string; kids: number; guests: number }>;
  totals: { families: number; members: number; active7: number; newMembers7: number; xp: number; minutes7: number };
  members: MemberRow[];
}

interface PartStat {
  passed: number;
  tried: number;
  avg: number;
}

interface MemberDetail {
  row: MemberRow;
  family: Array<{ id: string; name: string; avatar: string; grade: number }>;
  familyCreatedAt: number;
  updatedAt: number;
  report: {
    activeDays7: number;
    xp7: number;
    minutes7: number;
    minutesToday: number;
    unitsDone: number;
    unitsStarted: number;
    parts: Record<string, PartStat>;
    weakest: string | null;
    mistakes: { total: number };
  };
  studyLog: Record<string, number>;
  studyMinutes: Record<string, number>;
  badges: Array<{ id: string; name: string; description: string }>;
  counters: Record<string, number>;
  wallet: {
    earned: number;
    chestDays: number;
    milestones: number[];
    stardust: number;
    cardsOwned: number;
    cardsTotal: number;
    glowing: number;
    albumsDone: string[];
    redemptions: number;
  } | null;
  pets: Array<{ id: string; nickname: string; name: string; nameEn: string; stage: number; energy: number; active: boolean }>;
  eggs: number;
}

const TOKEN_KEY = "edict_admin_token_v1";

const TAB_VI: Record<string, string> = {
  dictionary: "Tra Từ",
  lessons: "Bài Học",
  islands: "Đảo Từ Vựng",
  flashcards: "Flashcard",
  games: "Mini-Game",
  tutor: "Gia Sư AI",
  notebook: "Sổ Tay",
  explore: "Khám Phá",
  pets: "Bạn Đồng Hành",
  treasure: "Kho Báu",
  family: "Thi Đấu",
};

const PART_VI: Record<string, string> = {
  vocab: "Từ vựng",
  grammar: "Ngữ pháp",
  sound: "Phát âm",
  listening: "Nghe",
  reading: "Đọc",
  speaking: "Nói",
  test: "Kiểm tra",
};

const COUNTER_VI: Record<string, string> = {
  wordsLookedUp: "Từ đã tra",
  flashcardsReviewed: "Thẻ flashcard đã ôn",
  gamesWon: "Mini-game thắng",
  sentencesChecked: "Câu đã nhờ AI sửa",
  islandStars: "Sao trên Đảo Từ Vựng",
  stories: "Truyện mở Kết thúc vàng",
  exploreDays: "Ngày đọc Khám Phá",
  gratitude: "Trang nhật ký biết ơn",
  deedsApproved: "Việc tốt được duyệt",
  deedsPending: "Việc tốt chờ duyệt",
};

const STAGE_VI = ["Bé con", "Thiếu niên", "Trưởng thành"];

type SortKey = "lastSeen" | "xp" | "streakDays" | "minutes7" | "createdAt" | "name";

const SORTS: Array<[SortKey, string]> = [
  ["lastSeen", "Vừa vào gần nhất"],
  ["xp", "XP cao nhất"],
  ["streakDays", "Chuỗi ngày dài nhất"],
  ["minutes7", "Học nhiều nhất 7 ngày"],
  ["createdAt", "Mới tham gia"],
  ["name", "Tên A → Z"],
];

async function adminApi<T>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch("/api/admin", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    const err = new Error(data.error ?? "Có lỗi xảy ra.") as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data;
}

function ago(ms: number, now: number): string {
  if (!ms) return "chưa thấy";
  const s = Math.max(0, Math.round((now - ms) / 1000));
  if (s < 60) return "vừa xong";
  if (s < 3600) return `${Math.round(s / 60)} phút trước`;
  if (s < 86400) return `${Math.round(s / 3600)} giờ trước`;
  return `${Math.round(s / 86400)} ngày trước`;
}

function dateVi(ms: number): string {
  return ms ? new Date(ms).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "—";
}

function formatCode(code: string): string {
  return code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

/* ---------- Trang ---------- */

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setToken(window.sessionStorage.getItem(TOKEN_KEY));
    setReady(true);
  }, []);

  const signOut = useCallback(async () => {
    const t = window.sessionStorage.getItem(TOKEN_KEY);
    window.sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    if (t) await adminApi("logout", { token: t }).catch(() => undefined);
  }, []);

  if (!ready) return null;
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-3 py-5 sm:px-6">
      {token ? (
        <AdminDashboard token={token} onSignOut={signOut} />
      ) : (
        <LoginForm
          onLogin={(t) => {
            window.sessionStorage.setItem(TOKEN_KEY, t);
            setToken(t);
          }}
        />
      )}
    </main>
  );
}

function LoginForm({ onLogin }: { onLogin: (token: string) => void }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await adminApi<{ token: string }>("login", { username, password });
      onLogin(res.token);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="clay-card mx-auto mt-16 max-w-sm space-y-4 p-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-sky-600" />
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">Quản trị eDict</h1>
      </div>
      <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
        Tên đăng nhập
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          className="mt-1 w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-slate-900 outline-none focus:border-sky-400"
        />
      </label>
      <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
        Mật khẩu
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          className="mt-1 w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-slate-900 outline-none focus:border-sky-400"
        />
      </label>
      {error ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700">{error}</p> : null}
      <button type="submit" disabled={busy || !password} className="clay-btn-primary w-full py-2.5 text-sm">
        {busy ? "Đang kiểm tra…" : "Đăng nhập"}
      </button>
      <p className="text-xs text-slate-500">Trang này chỉ dành cho chủ web. Sai 5 lần sẽ bị khoá 15 phút.</p>
    </form>
  );
}

function AdminDashboard({ token, onSignOut }: { token: string; onSignOut: () => void }) {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("lastSeen");
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [open, setOpen] = useState<MemberRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await adminApi<Dashboard>("dashboard", { token }));
      setError("");
    } catch (err) {
      if ((err as { status?: number }).status === 401) onSignOut();
      else setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [token, onSignOut]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const rows = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase().replace(/-/g, "");
    const list = data.members.filter(
      (m) => (!onlyOnline || m.online) && (!q || m.name.toLowerCase().includes(q) || m.code.toLowerCase().includes(q))
    );
    return list.sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name, "vi") : (b[sort] as number) - (a[sort] as number)));
  }, [data, query, sort, onlyOnline]);

  const onlineKids = data?.members.filter((m) => m.online) ?? [];
  const todayStat = data?.daily[data.daily.length - 1];

  return (
    <div className="space-y-4">
      <header className="clay-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-sky-600" />
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">Quản trị eDict</h1>
            <p className="text-xs text-slate-500">
              {data ? `Cập nhật lúc ${new Date(data.now).toLocaleTimeString("vi-VN")} · tự làm mới mỗi 30 giây` : "Đang tải…"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load()} className="clay-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-sm">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Làm mới
          </button>
          <button type="button" onClick={onSignOut} className="clay-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-sm">
            <LogOut className="h-4 w-4" /> Đăng xuất
          </button>
        </div>
      </header>

      {error ? <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">{error}</p> : null}

      {data ? (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Tile
              label="Đang dùng web"
              value={data.online.total}
              sub={`${data.online.kids} bé · ${data.online.guests} khách`}
              highlight
            />
            <Tile label="Hôm nay" value={(todayStat?.kids ?? 0) + (todayStat?.guests ?? 0)} sub={`${todayStat?.kids ?? 0} bé · ${todayStat?.guests ?? 0} khách`} />
            <Tile label="Gia đình" value={data.totals.families} sub={`${data.totals.members} bé`} />
            <Tile label="Bé học trong 7 ngày" value={data.totals.active7} sub={`${data.totals.newMembers7} bé mới`} />
            <Tile label="Phút học 7 ngày" value={data.totals.minutes7} sub="cộng tất cả các bé" />
            <Tile label="Tổng XP" value={data.totals.xp.toLocaleString("vi-VN")} sub="tất cả các bé" />
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <div className="clay-card p-4 lg:col-span-2">
              <h2 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">Người dùng mỗi ngày (30 ngày)</h2>
              <DailyChart daily={data.daily} />
            </div>
            <div className="clay-card p-4">
              <h2 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">Đang online ({onlineKids.length} bé)</h2>
              {onlineKids.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">Chưa có bé nào đăng nhập đang học.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {onlineKids.map((m) => (
                    <li key={`${m.code}:${m.memberId}`}>
                      <button
                        type="button"
                        onClick={() => setOpen(m)}
                        className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-sky-50 dark:hover:bg-slate-800"
                      >
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span>{m.avatar}</span>
                        <span className="font-bold text-slate-800 dark:text-slate-100">{m.name}</span>
                        <span className="text-xs text-slate-500">lớp {m.grade}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {Object.keys(data.online.tabs).length ? (
                <div className="mt-3 border-t border-slate-200 pt-2 dark:border-slate-700">
                  <p className="text-xs font-bold text-slate-500">Đang mở tab</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {Object.entries(data.online.tabs)
                      .sort((a, b) => b[1] - a[1])
                      .map(([tab, n]) => (
                        <span key={tab} className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">
                          {TAB_VI[tab] ?? tab}: {n}
                        </span>
                      ))}
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          <section className="clay-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-auto text-sm font-extrabold text-slate-800 dark:text-slate-100">Thành viên ({rows.length})</h2>
              <label className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm tên hoặc mã gia đình"
                  className="w-56 rounded-xl border-2 border-slate-200 py-1.5 pl-8 pr-3 text-sm text-slate-900 outline-none focus:border-sky-400"
                />
              </label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded-xl border-2 border-slate-200 px-2 py-1.5 text-sm text-slate-900"
              >
                {SORTS.map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={onlyOnline} onChange={(e) => setOnlyOnline(e.target.checked)} /> Chỉ đang online
              </label>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-2 py-2">Bé</th>
                    <th className="px-2 py-2">Gia đình</th>
                    <th className="px-2 py-2">Lần cuối vào</th>
                    <th className="px-2 py-2 text-right">Cấp / XP</th>
                    <th className="px-2 py-2 text-right">Chuỗi</th>
                    <th className="px-2 py-2 text-right">Phút 7 ngày</th>
                    <th className="px-2 py-2 text-right">Ngày học</th>
                    <th className="px-2 py-2 text-right">Huy hiệu</th>
                    <th className="px-2 py-2 text-right">Thẻ</th>
                    <th className="px-2 py-2 text-right">Bạn đồng hành</th>
                    <th className="px-2 py-2 text-right">Tiền vàng</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((m) => (
                    <tr
                      key={`${m.code}:${m.memberId}`}
                      onClick={() => setOpen(m)}
                      className="cursor-pointer border-t border-slate-100 hover:bg-sky-50 dark:border-slate-800 dark:hover:bg-slate-800"
                    >
                      <td className="px-2 py-2">
                        <span className="inline-flex items-center gap-1.5">
                          {m.online ? <span className="h-2 w-2 rounded-full bg-emerald-500" title="Đang online" /> : null}
                          <span>{m.avatar}</span>
                          <span className="font-bold text-slate-800 dark:text-slate-100">{m.name}</span>
                          <span className="text-xs text-slate-500">lớp {m.grade}</span>
                        </span>
                      </td>
                      <td className="px-2 py-2 font-mono text-xs text-slate-600">
                        {formatCode(m.code)} <span className="font-sans text-slate-400">({m.familySize} bé)</span>
                      </td>
                      <td className="px-2 py-2 text-xs text-slate-600">
                        {m.lastSeen ? ago(m.lastSeen, data.now) : m.lastStudyDate ? `học ngày ${m.lastStudyDate}` : "—"}
                      </td>
                      <td className="px-2 py-2 text-right font-bold">
                        {m.level} <span className="text-xs font-normal text-slate-500">/ {m.xp}</span>
                      </td>
                      <td className="px-2 py-2 text-right">{m.streakDays}</td>
                      <td className="px-2 py-2 text-right">{m.minutes7}</td>
                      <td className="px-2 py-2 text-right">{m.chestDays}</td>
                      <td className="px-2 py-2 text-right">{m.badges}</td>
                      <td className="px-2 py-2 text-right">{m.cards}</td>
                      <td className="px-2 py-2 text-right">
                        {m.pets}
                        {m.topPetStage >= 0 ? <span className="text-xs text-slate-500"> ({STAGE_VI[m.topPetStage]})</span> : null}
                      </td>
                      <td className="px-2 py-2 text-right">{m.coins}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Không có bé nào khớp.</p> : null}
            </div>
          </section>

          <p className="text-center text-xs text-slate-500">
            Trang chỉ đọc. Không hiển thị mã PIN, nội dung nhật ký hay câu bé viết. &quot;Đang dùng&quot; = có hoạt động trong 5 phút gần nhất.
          </p>
        </>
      ) : null}

      {open ? <MemberDrawer token={token} row={open} now={data?.now ?? Date.now()} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

function Tile({ label, value, sub, highlight }: { label: string; value: number | string; sub?: string; highlight?: boolean }) {
  return (
    <div className={`clay-card p-3 ${highlight ? "ring-2 ring-emerald-300" : ""}`}>
      <p className="text-xs font-bold text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-extrabold ${highlight ? "text-emerald-600" : "text-slate-900 dark:text-white"}`}>{value}</p>
      {sub ? <p className="text-xs text-slate-500">{sub}</p> : null}
    </div>
  );
}

function DailyChart({ daily }: { daily: Dashboard["daily"] }) {
  const max = Math.max(1, ...daily.map((d) => d.kids + d.guests));
  return (
    <div className="mt-3">
      <div className="flex h-40 items-end gap-1">
        {daily.map((d) => {
          const total = d.kids + d.guests;
          return (
            <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end" title={`${d.date}: ${d.kids} bé, ${d.guests} khách`}>
              <div className="rounded-t bg-amber-300" style={{ height: `${(d.guests / max) * 100}%` }} />
              <div className="bg-sky-500" style={{ height: `${(d.kids / max) * 100}%` }} />
              {total ? (
                <span className="pointer-events-none absolute -top-5 left-1/2 hidden -translate-x-1/2 rounded bg-slate-800 px-1 text-[10px] text-white group-hover:block">
                  {total}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-slate-500">
        <span>{daily[0]?.date.slice(5)}</span>
        <span>{daily[daily.length - 1]?.date.slice(5)}</span>
      </div>
      <div className="mt-2 flex gap-3 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> Bé đã đăng nhập</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-amber-300" /> Khách</span>
      </div>
    </div>
  );
}

function MemberDrawer({ token, row, now, onClose }: { token: string; row: MemberRow; now: number; onClose: () => void }) {
  const [detail, setDetail] = useState<MemberDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    adminApi<MemberDetail>("member", { token, code: row.code, memberId: row.memberId })
      .then((d) => alive && setDetail(d))
      .catch((err) => alive && setError((err as Error).message));
    return () => {
      alive = false;
    };
  }, [token, row.code, row.memberId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const days14 = useMemo(() => {
    const base = new Date(`${new Date(now + 7 * 3600_000).toISOString().slice(0, 10)}T00:00:00Z`).getTime();
    return Array.from({ length: 14 }, (_, i) => new Date(base - (13 - i) * 86_400_000).toISOString().slice(0, 10));
  }, [now]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`Thông tin ${row.name}`} className="fixed inset-0 z-50 flex justify-end bg-slate-950/50" onClick={onClose}>
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-5 shadow-2xl dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {row.avatar} {row.name} <span className="text-sm font-bold text-slate-500">lớp {row.grade}</span>
            </h2>
            <p className="text-xs text-slate-500">
              Gia đình {formatCode(row.code)} · tham gia {dateVi(row.createdAt)} · {row.online ? "đang online" : `lần cuối vào: ${ago(row.lastSeen, now)}`}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng" className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error ? <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700">{error}</p> : null}
        {!detail && !error ? <p className="mt-6 text-sm text-slate-500">Đang tải…</p> : null}

        {detail ? (
          <div className="mt-4 space-y-5 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <Mini label="Cấp" value={row.level} />
              <Mini label="XP" value={row.xp} />
              <Mini label="Chuỗi ngày" value={row.streakDays} />
              <Mini label="Phút hôm nay" value={detail.report.minutesToday} />
              <Mini label="Phút 7 ngày" value={detail.report.minutes7} />
              <Mini label="Ngày học 7 ngày" value={detail.report.activeDays7} />
            </div>

            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100">XP và phút học 14 ngày</h3>
              <div className="mt-2 flex h-24 items-end gap-1">
                {days14.map((d) => {
                  const xp = detail.studyLog[d] ?? 0;
                  const min = detail.studyMinutes[d] ?? 0;
                  const maxXp = Math.max(1, ...days14.map((x) => detail.studyLog[x] ?? 0));
                  return (
                    <div key={d} className="flex h-full flex-1 flex-col justify-end" title={`${d}: ${xp} XP, ${min} phút`}>
                      <div className="rounded-t bg-violet-400" style={{ height: `${(xp / maxXp) * 100}%` }} />
                    </div>
                  );
                })}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">Rê chuột lên cột để xem số XP và số phút từng ngày.</p>
            </div>

            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100">
                Bài học: {detail.report.unitsDone} Unit xong / {detail.report.unitsStarted} Unit đã bắt đầu
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {Object.entries(detail.report.parts).map(([part, s]) => (
                  <div key={part} className={`rounded-xl px-2 py-1.5 ${detail.report.weakest === part ? "bg-rose-50" : "bg-slate-50 dark:bg-slate-800"}`}>
                    <p className="text-xs font-bold text-slate-600">{PART_VI[part] ?? part}</p>
                    <p className="text-sm font-extrabold">{s.tried ? `${s.avg}%` : "—"}</p>
                    <p className="text-[11px] text-slate-500">{s.passed}/{s.tried} đạt</p>
                  </div>
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Sổ lỗi sai: {detail.report.mistakes.total} câu
                {detail.report.weakest ? ` · cần chú ý: ${PART_VI[detail.report.weakest] ?? detail.report.weakest}` : ""}
              </p>
            </div>

            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100">Hoạt động</h3>
              <ul className="mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5">
                {Object.entries(detail.counters).map(([k, v]) => (
                  <li key={k} className="flex justify-between border-b border-slate-100 py-0.5 dark:border-slate-800">
                    <span className="text-slate-600">{COUNTER_VI[k] ?? k}</span>
                    <span className="font-bold">{v}</span>
                  </li>
                ))}
                <li className="flex justify-between border-b border-slate-100 py-0.5 dark:border-slate-800">
                  <span className="text-slate-600">Từ trong sổ tay</span>
                  <span className="font-bold">{row.savedWords}</span>
                </li>
                <li className="flex justify-between border-b border-slate-100 py-0.5 dark:border-slate-800">
                  <span className="text-slate-600">Boss đã hạ</span>
                  <span className="font-bold">{row.bosses}</span>
                </li>
              </ul>
            </div>

            {detail.wallet ? (
              <div>
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100">Kho báu</h3>
                <p className="mt-1 text-slate-600">
                  🪙 {row.coins} tiền vàng (đã nhận {detail.wallet.earned}, đổi quà {detail.wallet.redemptions} lần) · 📅 {detail.wallet.chestDays} ngày mở rương ·
                  ✨ {detail.wallet.stardust} bụi sao · 🃏 {detail.wallet.cardsOwned}/{detail.wallet.cardsTotal} thẻ ({detail.wallet.glowing} phát sáng) · 🏆{" "}
                  {detail.wallet.albumsDone.length} album hoàn thành
                </p>
              </div>
            ) : null}

            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100">
                Bạn đồng hành ({detail.pets.length}){detail.eggs ? ` · ${detail.eggs} trứng đang ấp` : ""}
              </h3>
              {detail.pets.length ? (
                <ul className="mt-1 space-y-0.5">
                  {detail.pets.map((p) => (
                    <li key={p.id} className="text-slate-700 dark:text-slate-200">
                      {p.active ? "⭐ " : ""}
                      <b>{p.nickname || p.name}</b> {p.nickname ? `(${p.name})` : ""} · {p.nameEn} · {STAGE_VI[p.stage]} · năng lượng {p.energy}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-slate-500">Chưa nở bạn nào.</p>
              )}
            </div>

            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100">Huy hiệu ({detail.badges.length})</h3>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {detail.badges.map((b) => (
                  <span key={b.id} title={b.description} className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                    🏅 {b.name}
                  </span>
                ))}
                {detail.badges.length === 0 ? <span className="text-slate-500">Chưa có huy hiệu.</span> : null}
              </div>
            </div>

            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100">Cả nhà ({detail.family.length} bé)</h3>
              <p className="mt-1 text-slate-600">
                {detail.family.map((f) => `${f.avatar} ${f.name} (lớp ${f.grade})`).join(" · ")}
              </p>
              <p className="text-xs text-slate-500">
                Gia đình tạo ngày {dateVi(detail.familyCreatedAt)} · dữ liệu học đồng bộ lần cuối {detail.updatedAt ? ago(detail.updatedAt, now) : "—"}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800">
      <p className="text-[11px] font-bold text-slate-500">{label}</p>
      <p className="text-lg font-extrabold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}
