"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Crown, Flame, KeyRound, Loader2, RefreshCw, Trophy, Users } from "lucide-react";
import type { LearnerProgress } from "@/types/app";
import {
  type BoardRow,
  type FamilySession,
  familyApi,
  formatFamilyCode,
} from "@/lib/familyClient";
import { getWeekKey } from "@/lib/storage";
import { calculateLevelInfo } from "@/features/progression/xpEngine";
import { getEvolutionStage } from "@/components/evolution";
import StarFoxMascot from "@/components/StarFoxMascot";

interface LeaderboardPanelProps {
  session: FamilySession | null;
  progress: LearnerProgress;
  onRequireLogin: () => void;
  /** Hồ sơ đã chuyển sang gia đình khác → cập nhật phiên đăng nhập */
  onFamilyChanged: (session: FamilySession) => void;
}

const MEDALS = ["🥇", "🥈", "🥉"];

export const LeaderboardPanel: React.FC<LeaderboardPanelProps> = ({
  session,
  progress,
  onRequireLogin,
  onFamilyChanged,
}) => {
  const [joinCode, setJoinCode] = useState("");
  const [joinBusy, setJoinBusy] = useState(false);
  const [joinMsg, setJoinMsg] = useState<string | null>(null);
  const [rows, setRows] = useState<BoardRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"week" | "total">("week");
  const [pinInput, setPinInput] = useState("");
  const [pinMsg, setPinMsg] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError(null);
    try {
      const res = await familyApi<{ board: BoardRow[] }>("info", { code: session.code });
      setRows(res.board);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!session) {
    return (
      <div className="clay-card p-8 text-center">
        <Trophy className="mx-auto h-14 w-14 text-amber-500" />
        <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">Bảng Thi Đua Gia Đình</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Đăng nhập hồ sơ của em để thi đua cùng anh chị em nhé!
        </p>
        <button type="button" onClick={onRequireLogin} className="clay-btn-primary mt-4 px-6 py-3">
          Đăng nhập / Tạo gia đình
        </button>
      </div>
    );
  }

  const thisWeek = getWeekKey();
  // Dùng số liệu mới nhất của chính mình (chưa kịp đồng bộ)
  const merged = rows.map((r) =>
    r.id === session.member.id
      ? {
          ...r,
          xp: progress.xp,
          level: calculateLevelInfo(progress.xp).level,
          weeklyXp: progress.weeklyXp,
          weekKey: progress.weekKey,
          streakDays: progress.streakDays,
          outfit: progress.outfit,
          bossCount: progress.bossDefeated.length,
        }
      : r
  );
  const scored = merged
    .map((r) => ({ ...r, week: r.weekKey === thisWeek ? r.weeklyXp : 0 }))
    .sort((a, b) => (mode === "week" ? b.week - a.week || b.xp - a.xp : b.xp - a.xp));
  const top = mode === "week" ? scored[0]?.week ?? 0 : scored[0]?.xp ?? 0;

  const moveToFamily = async () => {
    const target = joinCode.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (target.length !== 8) {
      setJoinMsg("Mã gia đình gồm 8 ký tự (ví dụ ABCD-2345).");
      return;
    }
    if (
      !window.confirm(
        `Chuyển hồ sơ của ${session.member.name} sang gia đình ${formatFamilyCode(target)}?
XP, Level và Sổ tay của em vẫn giữ nguyên.`
      )
    ) {
      return;
    }
    setJoinBusy(true);
    setJoinMsg(null);
    try {
      const res = await familyApi<{ code: string; token: string; member: FamilySession["member"] }>(
        "moveToFamily",
        { token: session.token, targetCode: target }
      );
      setJoinCode("");
      setJoinMsg("Đã về chung nhà! Giờ em thấy được thành tích của anh chị em rồi 🎉");
      onFamilyChanged({ code: res.code, token: res.token, member: res.member });
    } catch (e) {
      setJoinMsg((e as Error).message);
    } finally {
      setJoinBusy(false);
    }
  };

  const changePin = async () => {
    if (!/^\d{4}$/.test(pinInput)) {
      setPinMsg("PIN mới phải gồm 4 chữ số.");
      return;
    }
    try {
      await familyApi("changePin", { token: session.token, pin: pinInput });
      setPinInput("");
      setPinMsg("Đã đổi mã PIN!");
    } catch (e) {
      setPinMsg((e as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">🏆 Bảng Thi Đua Gia Đình</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {mode === "week"
                ? "Xếp hạng theo XP trong tuần này — sáng thứ Hai mọi người bắt đầu lại từ 0, ai cũng có cơ hội vô địch!"
                : "Xếp hạng theo tổng XP từ trước tới nay."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("week")}
              className={mode === "week" ? "clay-btn-gold px-4 py-2 text-sm" : "clay-btn-ghost px-4 py-2 text-sm text-slate-700 dark:text-slate-200"}
            >
              Tuần này
            </button>
            <button
              type="button"
              onClick={() => setMode("total")}
              className={mode === "total" ? "clay-btn-gold px-4 py-2 text-sm" : "clay-btn-ghost px-4 py-2 text-sm text-slate-700 dark:text-slate-200"}
            >
              Tổng XP
            </button>
            <button
              type="button"
              onClick={() => void refresh()}
              aria-label="Làm mới bảng xếp hạng"
              className="clay-btn-ghost flex h-10 w-10 items-center justify-center text-slate-700 dark:text-slate-200"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error ? <p className="mt-3 text-sm font-bold text-rose-600">{error}</p> : null}

        <ol className="mt-5 space-y-3">
          {scored.map((r, idx) => {
            const value = mode === "week" ? r.week : r.xp;
            const pct = top > 0 ? Math.max(4, Math.round((value / top) * 100)) : 4;
            const isMe = r.id === session.member.id;
            const stage = getEvolutionStage(r.level);
            return (
              <li
                key={r.id}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${
                  isMe ? "border-amber-400 bg-amber-50/70 dark:bg-amber-950/25" : "border-sky-100 dark:border-slate-800"
                }`}
              >
                <span className="w-8 text-center text-2xl font-extrabold text-slate-500">
                  {MEDALS[idx] ?? idx + 1}
                </span>
                <StarFoxMascot size={56} outfit={r.outfit} level={r.level} className="!animate-none" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2">
                    <span className="text-lg">{r.avatar}</span>
                    <span className="truncate text-base font-extrabold text-slate-900 dark:text-white">
                      {r.name} {isMe ? "(em)" : ""}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Lớp {r.grade} · Lv.{r.level} · {stage.nameVi}
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full ${idx === 0 && value > 0 ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-sky-500"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                    <span>{mode === "week" ? `${r.week} XP tuần này` : `${r.xp} XP`}</span>
                    <span className="inline-flex items-center gap-0.5"><Flame className="h-3.5 w-3.5 text-orange-500" />{r.streakDays} ngày</span>
                    <span className="inline-flex items-center gap-0.5"><Crown className="h-3.5 w-3.5 text-amber-500" />{r.bossCount} Boss</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="clay-card grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">🔑 Mã gia đình</h3>
          <p className="mt-1 text-3xl font-extrabold tracking-widest text-sky-700 dark:text-sky-300">
            {formatFamilyCode(session.code)}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Trên máy khác, chọn “Nhà mình đã có mã gia đình” và nhập mã này, rồi bấm “Thêm bé”. Chỉ chia sẻ mã trong nhà mình thôi nhé!
          </p>
        </div>
        <div>
          <h3 className="inline-flex items-center gap-1.5 text-base font-extrabold text-slate-900 dark:text-white">
            <KeyRound className="h-4 w-4" /> Đổi mã PIN của em
          </h3>
          <div className="mt-2 flex gap-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
              placeholder="4 số mới"
              className="h-11 w-32 rounded-xl border-2 border-sky-200 bg-white px-3 text-base font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button type="button" onClick={() => void changePin()} className="clay-btn-primary px-4 text-sm">
              Lưu PIN
            </button>
          </div>
          {pinMsg ? <p className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">{pinMsg}</p> : null}
        </div>
      </div>

      <div
        className={`clay-card p-5 sm:p-6 ${scored.length <= 1 ? "border-amber-400 ring-4 ring-amber-300/50" : ""}`}
      >
        <h3 className="inline-flex items-center gap-1.5 text-base font-extrabold text-slate-900 dark:text-white">
          <Users className="h-4 w-4" /> Về chung nhà với anh chị em
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {scored.length <= 1
            ? "Nhà này mới chỉ có mình em nên chưa thi đua được. "
            : ""}
          Nếu mỗi bé lỡ tạo một gia đình riêng, hãy nhập <strong>mã gia đình của anh/chị/em</strong> (xem ở tab Thi Đua trên máy của bạn ấy) để chuyển hồ sơ của em về chung một nhà. XP, Level và Sổ tay vẫn giữ nguyên.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="VD: ABCD-2345"
            maxLength={9}
            aria-label="Mã gia đình muốn chuyển sang"
            className="h-11 w-44 rounded-xl border-2 border-sky-200 bg-white px-3 text-center text-base font-extrabold tracking-widest dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="button"
            disabled={joinBusy}
            onClick={() => void moveToFamily()}
            className="clay-btn-gold inline-flex items-center gap-1.5 px-4 text-sm"
          >
            {joinBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Chuyển về nhà này
          </button>
        </div>
        {joinMsg ? <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">{joinMsg}</p> : null}
      </div>

      <div className="clay-card p-5 text-sm text-slate-700 dark:text-slate-200 sm:p-6">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">📏 Luật tính XP công bằng</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Mỗi thẻ từ, mỗi bài trò chơi, mỗi Boss: <strong>lần đầu được nhiều XP nhất</strong> (thẻ Flashcard 15 XP), các lần ôn sau giảm dần 15 → 10 → 6 → 3, từ lần thứ 5 chỉ còn 1 XP.</li>
          <li>Mỗi phần chỉ được tính điểm <strong>1 lần mỗi ngày</strong> — học bài mới sẽ lên level nhanh hơn ôn mãi một bài.</li>
          <li>Mỗi ngày nhận điểm tối đa 20 từ tra mới, 15 lần phát âm, 10 câu tự đặt, 5 câu hỏi ngữ pháp.</li>
          <li>Bài Học: mỗi phần làm đúng từ 60% được XP (Từ vựng 20, Mẫu câu 20, Phát âm 15, Nghe 15, Đọc hiểu 20, Luyện nói 20, Kiểm tra Unit 30). Ôn Sổ lỗi sai: 7–20 XP mỗi ngày tuỳ số lỗi sửa được.</li>
          <li>Đấu Trường: Thử thách hôm nay 10–30 XP (1 lượt/ngày), tham gia thách đấu 10 XP, thắng thêm 20 XP.</li>
          <li>Nghỉ học quá 2 ngày liền: từ ngày thứ 3, mỗi ngày bị trừ 2% tổng XP.</li>
        </ul>
      </div>
    </div>
  );
};
