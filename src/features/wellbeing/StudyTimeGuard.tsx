"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Clock, Loader2, Moon } from "lucide-react";
import { familyApi, type FamilySession } from "@/lib/familyClient";
import { MAX_DAILY_MINUTES, isBedtime, type StudyLimits } from "@/lib/rewards";
import { getTodayIso } from "@/lib/storage";
import { playBreakChime } from "@/lib/sound";

/**
 * Đồng hồ học lành mạnh:
 * - chỉ tính giờ khi tab đang mở và bé có thao tác trong 2 phút gần nhất;
 * - học liên tục đủ `sessionMinutes` thì nghỉ bắt buộc `breakMinutes`;
 * - đủ `dailyMinutes` trong ngày hoặc tới giờ ngủ thì tạm khoá, bố mẹ mở thêm được.
 */

interface TimeState {
  date: string;
  activeSec: number;
  sinceBreakSec: number;
  /** Đang nghỉ tới thời điểm này (ms) */
  breakUntil: number | null;
  /** Phút bố mẹ cho thêm hôm nay */
  extraMinutes: number;
  /** Bố mẹ cho thức thêm tới thời điểm này (ms) */
  bedtimeOverrideUntil: number | null;
  /** Đã nhắc "còn 5 phút" cho lượt học này chưa */
  warned: boolean;
}

const TICK_SEC = 15;
const IDLE_MS = 120_000;
const WARN_BEFORE_SEC = 5 * 60;
const SYNC_EVERY_SEC = 5 * 60;

const storageKey = (who: string) => `edict_study_time_v1:${who}`;

function freshState(date: string): TimeState {
  return {
    date,
    activeSec: 0,
    sinceBreakSec: 0,
    breakUntil: null,
    extraMinutes: 0,
    bedtimeOverrideUntil: null,
    warned: false,
  };
}

function readState(who: string, knownMinutesToday: number): TimeState {
  const today = getTodayIso();
  let state = freshState(today);
  try {
    const raw = window.localStorage.getItem(storageKey(who));
    if (raw) {
      const parsed = JSON.parse(raw) as TimeState;
      if (parsed.date === today) state = { ...state, ...parsed };
      // Sang ngày mới mà đang nghỉ dở thì vẫn giữ giờ nghỉ
      else if (parsed.breakUntil && parsed.breakUntil > Date.now()) state.breakUntil = parsed.breakUntil;
    }
  } catch {
    // dữ liệu hỏng thì bắt đầu lại
  }
  // Học ở máy khác cùng ngày: lấy số phút lớn hơn
  state.activeSec = Math.max(state.activeSec, knownMinutesToday * 60);
  return state;
}

const EXERCISES = [
  { icon: "👀", title: "Mắt nghỉ 20-20-20", text: "Nhìn một vật ở xa (khoảng 6 mét, như cái cây ngoài cửa sổ) trong 20 giây. Chớp mắt thật chậm 10 lần." },
  { icon: "🙆", title: "Vươn vai thật cao", text: "Đứng dậy, giơ hai tay lên trời, kiễng chân, hít vào thật sâu… rồi thở ra từ từ. Làm 5 lần nhé!" },
  { icon: "💧", title: "Uống một cốc nước", text: "Não cần nước để nhớ từ mới. Uống vài ngụm nước mát nào!" },
  { icon: "🔄", title: "Xoay cổ, xoay tay", text: "Xoay cổ nhẹ nhàng 5 vòng mỗi bên, rồi xoay cổ tay, cổ chân." },
  { icon: "🚶", title: "Đi lại một chút", text: "Đi một vòng quanh nhà, hỏi thăm ông bà, bố mẹ hay giúp ai đó một việc nhỏ." },
];

function mmss(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function makeGate(): { q: string; a: number } {
  const x = 12 + Math.floor(Math.random() * 8);
  const y = 6 + Math.floor(Math.random() * 4);
  return { q: `${x} × ${y}`, a: x * y };
}

export const StudyTimeGuard: React.FC<{
  /** Mã người học (mỗi bé đếm giờ riêng) */
  who: string;
  limits: StudyLimits;
  session: FamilySession | null;
  hasParentPin: boolean;
  soundEnabled: boolean;
  /** Số phút đã học hôm nay theo dữ liệu đồng bộ (từ máy khác) */
  syncedMinutesToday: number;
  onMinutes: (date: string, minutes: number) => void;
}> = ({ who, limits, session, hasParentPin, soundEnabled, syncedMinutesToday, onMinutes }) => {
  const [state, setState] = useState<TimeState | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const lastActivity = useRef(Date.now());
  const lastSynced = useRef(0);
  const stateRef = useRef<TimeState | null>(null);
  const syncedRef = useRef(syncedMinutesToday);
  syncedRef.current = syncedMinutesToday;
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const [restToast, setRestToast] = useState<string | null>(null);

  /** Nghỉ đủ giờ (không nhờ bố mẹ mở sớm) thì được +1 bụi sao "Biết nghỉ ngơi" */
  const claimRest = useCallback(async () => {
    const s = sessionRef.current;
    if (!s) return;
    try {
      const res = await familyApi<{ ok?: boolean; gained?: number }>("restReward", { token: s.token });
      if (res.ok) {
        setRestToast(`🌿 Biết nghỉ ngơi! +${res.gained ?? 1} ✨ bụi sao`);
        window.setTimeout(() => setRestToast(null), 6000);
      }
    } catch {
      // đủ lượt hôm nay hoặc mất mạng thì thôi
    }
  }, []);

  const commit = useCallback(
    (next: TimeState) => {
      stateRef.current = next;
      setState(next);
      try {
        window.localStorage.setItem(storageKey(who), JSON.stringify(next));
      } catch {
        // bộ nhớ đầy thì thôi
      }
    },
    [who]
  );

  useEffect(() => {
    commit(readState(who, syncedRef.current));
    lastSynced.current = 0;
  }, [who, commit]);

  // Bản đồng bộ về sau (máy khác học nhiều hơn) thì cập nhật lại
  useEffect(() => {
    const cur = stateRef.current;
    if (cur && syncedMinutesToday * 60 > cur.activeSec) {
      commit({ ...cur, activeSec: syncedMinutesToday * 60 });
    }
  }, [syncedMinutesToday, commit]);

  useEffect(() => {
    const mark = () => {
      const idleMs = Date.now() - lastActivity.current;
      lastActivity.current = Date.now();
      // Bé tự nghỉ đủ lâu (rời máy) thì tính là đã nghỉ giải lao
      const cur = stateRef.current;
      if (cur && idleMs >= limits.breakMinutes * 60_000 && cur.sinceBreakSec > 0) {
        commit({ ...cur, sinceBreakSec: 0, warned: false });
      }
    };
    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, mark));
  }, [commit, limits.breakMinutes]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      let cur = stateRef.current;
      if (!cur) return;
      const today = getTodayIso();
      if (cur.date !== today) {
        cur = { ...freshState(today), breakUntil: cur.breakUntil };
      }
      const onBreak = cur.breakUntil !== null && cur.breakUntil > t;
      if (cur.breakUntil !== null && !onBreak) {
        cur = { ...cur, breakUntil: null, sinceBreakSec: 0, warned: false };
        void claimRest();
      }
      const dailyCap = Math.min(MAX_DAILY_MINUTES, limits.dailyMinutes + cur.extraMinutes) * 60;
      const bedtime = isBedtime(limits, new Date(t)) && !(cur.bedtimeOverrideUntil && cur.bedtimeOverrideUntil > t);
      const active =
        document.visibilityState === "visible" && t - lastActivity.current < IDLE_MS && !onBreak && !bedtime && cur.activeSec < dailyCap;
      if (active) {
        cur = { ...cur, activeSec: cur.activeSec + TICK_SEC, sinceBreakSec: cur.sinceBreakSec + TICK_SEC };
        if (cur.sinceBreakSec >= limits.sessionMinutes * 60) {
          cur = { ...cur, breakUntil: t + limits.breakMinutes * 60_000, sinceBreakSec: 0, warned: false };
          playBreakChime(soundEnabled);
        } else if (!cur.warned && cur.sinceBreakSec >= limits.sessionMinutes * 60 - WARN_BEFORE_SEC) {
          cur = { ...cur, warned: true };
        }
        if (cur.activeSec - lastSynced.current >= SYNC_EVERY_SEC) {
          lastSynced.current = cur.activeSec;
          onMinutes(cur.date, Math.floor(cur.activeSec / 60));
        }
      }
      if (cur !== stateRef.current) commit(cur);
    }, TICK_SEC * 1000);
    return () => window.clearInterval(id);
  }, [commit, limits, onMinutes, soundEnabled, claimRest]);

  // Đang nghỉ thì đồng hồ đếm ngược chạy từng giây
  const breakUntil = state?.breakUntil ?? null;
  useEffect(() => {
    if (!breakUntil) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [breakUntil]);

  if (!state) return null;

  const onBreak = state.breakUntil !== null && state.breakUntil > now;
  const dailyCapMin = Math.min(MAX_DAILY_MINUTES, limits.dailyMinutes + state.extraMinutes);
  const overDaily = state.activeSec >= dailyCapMin * 60;
  const bedtime = isBedtime(limits, new Date(now)) && !(state.bedtimeOverrideUntil && state.bedtimeOverrideUntil > now);
  const showWarn = state.warned && !onBreak && !overDaily && !bedtime;

  const unlock = (kind: "break" | "daily" | "bedtime") => {
    const cur = stateRef.current ?? state;
    if (kind === "break") commit({ ...cur, breakUntil: null, sinceBreakSec: 0, warned: false });
    else if (kind === "daily") {
      const used = Math.ceil(cur.activeSec / 60);
      const extra = Math.min(MAX_DAILY_MINUTES - limits.dailyMinutes, Math.max(cur.extraMinutes, used - limits.dailyMinutes) + 30);
      commit({ ...cur, extraMinutes: Math.max(0, extra) });
    } else commit({ ...cur, bedtimeOverrideUntil: Date.now() + 30 * 60_000 });
  };

  return (
    <>
      {restToast ? (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-extrabold text-emerald-900 shadow-lg dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100"
        >
          {restToast}
        </div>
      ) : null}
      {showWarn ? (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-2xl border-2 border-sky-300 bg-sky-50 px-4 py-2.5 text-sm font-extrabold text-sky-900 shadow-lg dark:border-sky-700 dark:bg-sky-950 dark:text-sky-100"
        >
          ⏰ Còn khoảng 5 phút nữa là tới giờ nghỉ giải lao nhé!
        </div>
      ) : null}

      {onBreak ? (
        <BreakScreen
          secondsLeft={((state.breakUntil ?? now) - now) / 1000}
          breakMinutes={limits.breakMinutes}
          session={session}
          hasParentPin={hasParentPin}
          onUnlock={() => unlock("break")}
        />
      ) : overDaily || bedtime ? (
        <LockScreen
          kind={bedtime ? "bedtime" : "daily"}
          limits={limits}
          minutesToday={Math.floor(state.activeSec / 60)}
          session={session}
          hasParentPin={hasParentPin}
          canExtend={bedtime || dailyCapMin < MAX_DAILY_MINUTES}
          onUnlock={() => unlock(bedtime ? "bedtime" : "daily")}
        />
      ) : null}
    </>
  );
};

const Overlay: React.FC<{ children: React.ReactNode; label: string }> = ({ children, label }) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label={label}
    className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-50 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-sky-950"
  >
    <div className="clay-card w-full max-w-lg p-6 text-center sm:p-8">{children}</div>
  </div>
);

const BreakScreen: React.FC<{
  secondsLeft: number;
  breakMinutes: number;
  session: FamilySession | null;
  hasParentPin: boolean;
  onUnlock: () => void;
}> = ({ secondsLeft, breakMinutes, session, hasParentPin, onUnlock }) => {
  const [idx, setIdx] = useState(0);
  const ex = EXERCISES[idx % EXERCISES.length];
  const pct = Math.min(100, Math.max(0, 100 - (secondsLeft / (breakMinutes * 60)) * 100));
  return (
    <Overlay label="Giờ nghỉ giải lao">
      <div className="animate-breathe mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-sky-200 text-5xl dark:bg-sky-900">
        🦊
      </div>
      <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">Giờ nghỉ giải lao!</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Em đã học rất chăm rồi. Cáo Sao và em cùng nghỉ {breakMinutes} phút cho mắt và đầu óc thư giãn nhé.
      </p>
      <p className="mt-3 text-4xl font-extrabold tabular-nums text-sky-700 dark:text-sky-300">{mmss(secondsLeft)}</p>
      <div className="mx-auto mt-2 h-2.5 max-w-xs overflow-hidden rounded-full bg-sky-100 dark:bg-slate-800">
        <div className="h-full rounded-full bg-sky-500 transition-all" style={{ width: `${pct}%` }} />
      </div>

      <div className="mt-5 rounded-3xl bg-white/70 p-4 text-left dark:bg-slate-800/60">
        <p className="text-lg font-extrabold text-slate-900 dark:text-white">
          {ex.icon} {ex.title}
        </p>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{ex.text}</p>
        <button
          type="button"
          onClick={() => setIdx((i) => i + 1)}
          className="clay-btn-ghost mt-3 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
        >
          Bài tập khác →
        </button>
      </div>

      <ParentUnlock
        session={session}
        hasParentPin={hasParentPin}
        label="Bố mẹ cho học tiếp ngay"
        onUnlock={onUnlock}
      />
    </Overlay>
  );
};

const LockScreen: React.FC<{
  kind: "daily" | "bedtime";
  limits: StudyLimits;
  minutesToday: number;
  session: FamilySession | null;
  hasParentPin: boolean;
  canExtend: boolean;
  onUnlock: () => void;
}> = ({ kind, limits, minutesToday, session, hasParentPin, canExtend, onUnlock }) => (
  <Overlay label={kind === "bedtime" ? "Đến giờ đi ngủ" : "Đã học đủ hôm nay"}>
    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100 text-5xl dark:bg-indigo-950">
      {kind === "bedtime" ? <Moon className="h-12 w-12 text-indigo-500" /> : <Clock className="h-12 w-12 text-emerald-600" />}
    </div>
    {kind === "bedtime" ? (
      <>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">Đến giờ đi ngủ rồi! 🌙</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Ngủ đủ giấc giúp não cất từ mới vào trí nhớ. Hẹn em sau {limits.bedtimeEnd} sáng mai nhé. Good night!
        </p>
      </>
    ) : (
      <>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">Hôm nay em học đủ rồi! 🌟</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Em đã học {minutesToday} phút — thật đáng khen! Giờ là lúc chơi ngoài trời, đọc sách, giúp bố mẹ việc nhà. Ngày
          mai Cáo Sao chờ em quay lại nhé.
        </p>
      </>
    )}
    {canExtend ? (
      <ParentUnlock session={session} hasParentPin={hasParentPin} label="Bố mẹ cho thêm 30 phút" onUnlock={onUnlock} />
    ) : (
      <p className="mt-5 text-xs font-semibold text-slate-500">Đã đạt mức tối đa 4 giờ/ngày.</p>
    )}
  </Overlay>
);

/** Bố mẹ nhập Mã phụ huynh (hoặc trả lời phép nhân nếu chưa tạo mã) để mở khoá */
const ParentUnlock: React.FC<{
  session: FamilySession | null;
  hasParentPin: boolean;
  label: string;
  onUnlock: () => void;
}> = ({ session, hasParentPin, label, onUnlock }) => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [gate, setGate] = useState(makeGate);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const usePin = Boolean(session) && hasParentPin;

  const submit = async () => {
    setError(null);
    if (!usePin) {
      if (Number(value) === gate.a) onUnlock();
      else {
        setError("Chưa đúng. Phần này dành cho bố mẹ nhé!");
        setGate(makeGate());
        setValue("");
      }
      return;
    }
    setBusy(true);
    try {
      await familyApi("parentVerify", { token: session?.token, parentPin: value });
      onUnlock();
    } catch (e) {
      setError((e as Error).message);
      setValue("");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-6 text-xs font-bold text-slate-500 underline hover:text-slate-700 dark:hover:text-slate-300"
      >
        {label}
      </button>
    );
  }
  return (
    <form
      className="mt-6 flex flex-wrap items-center justify-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <label htmlFor="parent-unlock" className="text-sm font-bold text-slate-700 dark:text-slate-200">
        {usePin ? "Mã phụ huynh:" : `Bố mẹ trả lời: ${gate.q} =`}
      </label>
      <input
        id="parent-unlock"
        type={usePin ? "password" : "text"}
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="w-28 rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-center font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
      />
      <button type="submit" disabled={busy || !value} className="clay-btn-primary px-4 py-2 text-sm">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Mở"}
      </button>
      {error ? <p className="w-full text-sm font-bold text-rose-600">{error}</p> : null}
    </form>
  );
};

export default StudyTimeGuard;
