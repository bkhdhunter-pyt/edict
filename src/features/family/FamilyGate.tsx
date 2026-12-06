"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Delete, Loader2, Plus, Users } from "lucide-react";
import StarFoxMascot from "@/components/StarFoxMascot";
import {
  AVATARS,
  FamilyApiError,
  type FamilyMemberPublic,
  type FamilySession,
  type MemberDataPayload,
  familyApi,
  formatFamilyCode,
  loadFamilyCode,
  saveFamilyCode,
} from "@/lib/familyClient";
import { hasLocalProgress } from "@/lib/storage";

interface FamilyGateProps {
  onLoggedIn: (
    session: FamilySession,
    data: MemberDataPayload | null,
    migrateLocal: boolean
  ) => void;
  onGuest: () => void;
}

type Screen = "welcome" | "join" | "create" | "pick" | "pin" | "add";

/* ---------------- Bàn phím PIN to cho bé ---------------- */
function PinPad({
  onComplete,
  busy,
}: {
  onComplete: (pin: string) => void;
  busy: boolean;
}): React.JSX.Element {
  const [pin, setPin] = useState("");

  const press = useCallback(
    (d: string) => {
      if (busy || pin.length >= 4) return;
      const next = pin + d;
      setPin(next);
      if (next.length === 4) setTimeout(() => onComplete(next), 120);
    },
    [busy, onComplete, pin]
  );

  useEffect(() => {
    if (!busy) setPin("");
  }, [busy]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      if (e.key === "Backspace") setPin((p) => p.slice(0, -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  return (
    <div className="mx-auto w-full max-w-xs">
      <div className="flex justify-center gap-3">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-5 w-5 rounded-full border-2 border-sky-500 ${
              i < pin.length ? "bg-sky-500" : "bg-white dark:bg-slate-900"
            }`}
          />
        ))}
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => press(d)}
            className="clay-btn-ghost h-16 text-2xl font-extrabold text-slate-800 dark:text-white"
          >
            {d}
          </button>
        ))}
        <span />
        <button
          type="button"
          onClick={() => press("0")}
          className="clay-btn-ghost h-16 text-2xl font-extrabold text-slate-800 dark:text-white"
        >
          0
        </button>
        <button
          type="button"
          aria-label="Xoá số vừa nhập"
          onClick={() => setPin((p) => p.slice(0, -1))}
          className="clay-btn-ghost flex h-16 items-center justify-center text-slate-600 dark:text-slate-300"
        >
          {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <Delete className="h-6 w-6" />}
        </button>
      </div>
    </div>
  );
}

/* ---------------- Form tạo hồ sơ bé ---------------- */
function MemberForm({
  title,
  busy,
  showMigrate,
  onSubmit,
}: {
  title: string;
  busy: boolean;
  showMigrate: boolean;
  onSubmit: (v: { name: string; grade: number; avatar: string; pin: string; migrate: boolean }) => void;
}): React.JSX.Element {
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(3);
  const [avatar, setAvatar] = useState(AVATARS[1]);
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [migrate, setMigrate] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr("Bé nhập tên hoặc biệt danh nhé!");
    if (!/^\d{4}$/.test(pin)) return setErr("Mã PIN gồm đúng 4 chữ số.");
    if (pin !== pin2) return setErr("Hai lần nhập PIN chưa giống nhau.");
    setErr(null);
    onSubmit({ name: name.trim(), grade, avatar, pin, migrate: showMigrate && migrate });
  };

  const inputCls =
    "h-12 w-full rounded-xl border-2 border-sky-200 bg-white px-3 text-base font-bold text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white";

  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="text-center text-2xl font-extrabold text-slate-900 dark:text-white">{title}</h2>

      <label className="block">
        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Tên hoặc biệt danh</span>
        <input
          className={inputCls}
          value={name}
          maxLength={24}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ví dụ: Bông, Na, Minh Anh..."
        />
      </label>

      <div>
        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Chọn con vật đại diện</span>
        <div className="mt-1 grid grid-cols-6 gap-2">
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAvatar(a)}
              className={`h-12 rounded-xl border-2 text-2xl ${
                avatar === a ? "border-amber-400 bg-amber-100 dark:bg-amber-900/40" : "border-sky-100 dark:border-slate-700"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Đang học lớp</span>
        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {[3, 4, 5, 6, 7, 8, 9].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGrade(g)}
              className={grade === g ? "clay-btn-gold h-11 text-sm" : "clay-btn-ghost h-11 text-sm text-slate-700 dark:text-slate-200"}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Mã PIN (4 số)</span>
          <input
            className={inputCls}
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Nhập lại PIN</span>
          <input
            className={inputCls}
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin2}
            onChange={(e) => setPin2(e.target.value.replace(/\D/g, ""))}
          />
        </label>
      </div>

      {showMigrate ? (
        <label className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-950 dark:bg-amber-950/30 dark:text-amber-200">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4"
            checked={migrate}
            onChange={(e) => setMigrate(e.target.checked)}
          />
          <span>Chuyển tiến độ đang có trên máy này (XP, Level, Sổ tay) vào hồ sơ này</span>
        </label>
      ) : null}

      {err ? <p className="text-sm font-bold text-rose-600">{err}</p> : null}

      <button type="submit" disabled={busy} className="clay-btn-primary inline-flex h-12 w-full items-center justify-center gap-2 text-base">
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
        Tạo hồ sơ & vào học
      </button>
    </form>
  );
}

export const FamilyGate: React.FC<FamilyGateProps> = ({ onLoggedIn, onGuest }) => {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [code, setCode] = useState("");
  const [members, setMembers] = useState<FamilyMemberPublic[]>([]);
  const [selected, setSelected] = useState<FamilyMemberPublic | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [localProgress, setLocalProgress] = useState(false);

  const fetchFamily = useCallback(async (c: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await familyApi<{ code: string; members: FamilyMemberPublic[] }>("info", { code: c });
      setCode(res.code);
      setMembers(res.members);
      saveFamilyCode(res.code);
      setScreen("pick");
    } catch (e) {
      setError((e as Error).message);
      if (e instanceof FamilyApiError && e.status === 404) {
        saveFamilyCode("");
        setScreen("join");
      }
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    setLocalProgress(hasLocalProgress());
    const saved = loadFamilyCode();
    if (saved) void fetchFamily(saved);
  }, [fetchFamily]);

  const handleCreate = async (v: { name: string; grade: number; avatar: string; pin: string; migrate: boolean }, isAdd: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const res = await familyApi<{ code: string; token: string; member: FamilyMemberPublic }>(
        isAdd ? "addMember" : "create",
        { code, name: v.name, grade: v.grade, avatar: v.avatar, pin: v.pin }
      );
      saveFamilyCode(res.code);
      onLoggedIn({ code: res.code, token: res.token, member: res.member }, null, v.migrate);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handlePin = async (pin: string) => {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      const res = await familyApi<{ token: string; member: FamilyMemberPublic; data: MemberDataPayload | null }>(
        "login",
        { code, memberId: selected.id, pin }
      );
      onLoggedIn({ code, token: res.token, member: res.member }, res.data, false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const back = (to: Screen) => (
    <button
      type="button"
      onClick={() => {
        setError(null);
        setScreen(to);
      }}
      className="inline-flex items-center gap-1 text-sm font-bold text-sky-700 dark:text-sky-300"
    >
      <ArrowLeft className="h-4 w-4" /> Quay lại
    </button>
  );

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="clay-card w-full max-w-lg p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <StarFoxMascot mood="waving" size={96} />
          <h1 className="mt-1 text-2xl font-extrabold text-sky-700 dark:text-sky-300">
            eDict <span className="text-amber-500">Ánh Sao</span>
          </h1>
        </div>

        <div className="mt-5">
          {screen === "welcome" ? (
            <div className="space-y-3">
              <p className="text-center text-sm text-slate-600 dark:text-slate-300">
                Mỗi bé có hồ sơ riêng, học trên máy nào cũng giữ được Level và thi đua cùng anh chị em!
              </p>
              <button type="button" onClick={() => setScreen("create")} className="clay-btn-primary h-14 w-full text-base">
                🏠 Tạo gia đình mới (lần đầu dùng)
              </button>
              <button type="button" onClick={() => setScreen("join")} className="clay-btn-gold h-14 w-full text-base">
                🔑 Nhà mình đã có mã gia đình
              </button>
              <button type="button" onClick={onGuest} className="w-full pt-2 text-sm font-bold text-slate-500 underline dark:text-slate-400">
                Học thử không cần đăng nhập
              </button>
            </div>
          ) : null}

          {screen === "join" ? (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void fetchFamily(codeInput);
              }}
            >
              {back("welcome")}
              <h2 className="text-center text-xl font-extrabold text-slate-900 dark:text-white">Nhập mã gia đình</h2>
              <p className="text-center text-sm text-slate-600 dark:text-slate-300">
                Mã gồm 8 ký tự, xem trong tab <strong>Thi Đua</strong> trên máy đã đăng nhập.
              </p>
              <input
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="VD: ABCD-2345"
                maxLength={9}
                className="h-14 w-full rounded-xl border-2 border-sky-200 bg-white text-center text-2xl font-extrabold tracking-widest text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button type="submit" disabled={busy} className="clay-btn-primary inline-flex h-12 w-full items-center justify-center gap-2">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : null} Vào nhà
              </button>
            </form>
          ) : null}

          {screen === "create" || screen === "add" ? (
            <div className="space-y-2">
              {back(screen === "add" ? "pick" : "welcome")}
              <MemberForm
                title={screen === "add" ? "Thêm bạn nhỏ mới" : "Tạo hồ sơ đầu tiên"}
                busy={busy}
                showMigrate={localProgress}
                onSubmit={(v) => void handleCreate(v, screen === "add")}
              />
            </div>
          ) : null}

          {screen === "pick" ? (
            <div>
              <h2 className="text-center text-xl font-extrabold text-slate-900 dark:text-white">Ai đang học đấy?</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {members.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelected(m);
                      setError(null);
                      setScreen("pin");
                    }}
                    className="clay-card flex cursor-pointer flex-col items-center p-4 hover:border-amber-400"
                  >
                    <span className="text-5xl">{m.avatar}</span>
                    <span className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">{m.name}</span>
                    <span className="text-xs font-bold text-slate-500">Lớp {m.grade}</span>
                  </button>
                ))}
                {members.length < 8 ? (
                  <button
                    type="button"
                    onClick={() => setScreen("add")}
                    className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-sky-300 p-4 text-sky-700 hover:bg-sky-50 dark:border-slate-600 dark:text-sky-300 dark:hover:bg-slate-800"
                  >
                    <Plus className="h-8 w-8" />
                    <span className="mt-1 text-sm font-extrabold">Thêm bé</span>
                  </button>
                ) : null}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> Mã gia đình: {formatFamilyCode(code)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    saveFamilyCode("");
                    setScreen("welcome");
                  }}
                  className="underline"
                >
                  Đổi gia đình khác
                </button>
              </div>
            </div>
          ) : null}

          {screen === "pin" && selected ? (
            <div className="space-y-4">
              {back("pick")}
              <div className="text-center">
                <span className="text-6xl">{selected.avatar}</span>
                <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                  Chào {selected.name}! Nhập mã PIN nhé
                </p>
              </div>
              <PinPad busy={busy} onComplete={(p) => void handlePin(p)} />
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-center text-sm font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          ) : null}
          {busy && screen === "welcome" ? (
            <p className="mt-3 text-center text-sm text-slate-500">Đang mở nhà...</p>
          ) : null}
        </div>
      </div>
    </div>
  );
};
