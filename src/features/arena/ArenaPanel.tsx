"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, RefreshCw, Swords, Trophy, Zap } from "lucide-react";
import { familyApi, type FamilyMemberPublic, type FamilySession } from "@/lib/familyClient";
import { buildArenaQuestions, arenaPoints, type ChoiceQuestion } from "@/features/lessons/exercises";
import { QuizRunner, type QuizAnswerLog, type QuizResult } from "@/features/lessons/QuizRunner";
import { lessonGradeFor } from "@/data/lessons";
import { scrollToSectionSoon } from "@/lib/scroll";
import { emitBattle } from "@/lib/pets";
import { findPetLine } from "@/data/companions";
import { CompanionSprite } from "@/features/pets/CompanionSprite";
import { BattleStage, sparringPartner, type ArenaCompanion, type BattleHit } from "./BattleStage";

interface ArenaResult {
  pending?: boolean;
  score: number;
  correct: number;
  total: number;
  ms: number;
  grade: number;
  at: number;
}

interface DuelView {
  id: string;
  seed: string;
  grade: number;
  from: string;
  to: string;
  createdAt: number;
  results: Record<string, ArenaResult | null>;
}

interface ArenaState {
  today: string;
  members: FamilyMemberPublic[];
  daily: Record<string, Record<string, ArenaResult>>;
  duels: DuelView[];
  companions?: Record<string, ArenaCompanion | null>;
}

/** Hình nhỏ bạn đồng hành của một bé (thế thủ) cạnh tên trên bảng */
const MiniCompanion: React.FC<{ c: ArenaCompanion | null | undefined }> = ({ c }) => {
  const line = c ? findPetLine(c.line) : undefined;
  if (!c || !line) return null;
  const stage = (c.stage >= 2 ? 2 : c.stage <= 0 ? 0 : 1) as 0 | 1 | 2;
  return (
    <span className="shrink-0" title={c.nickname || line.stages[stage][0]}>
      <CompanionSprite line={line} stage={stage} mood="fierce" size={40} animate={false} />
    </span>
  );
};

interface ArenaPanelProps {
  session: FamilySession;
  soundEnabled: boolean;
  /** Lịch sử nhận XP (để không thưởng thắng trận 2 lần) */
  xpHistory: Record<string, [number, string]> | undefined;
  onEarnXp: (amount: number, reason: string, activityKey: string) => void;
}

const QUESTION_COUNT = 10;

type Playing = { mode: "daily"; questions: ChoiceQuestion[]; grade: number } | { mode: "duel"; duel: DuelView; questions: ChoiceQuestion[] };

const scoreOf = (answers: QuizAnswerLog[]) => answers.reduce((s, a) => s + arenaPoints(a.correct, a.ms), 0);

function fmtSec(ms: number): string {
  return `${Math.round(ms / 1000)} giây`;
}

const PLAYING_WINDOW = 15 * 60_000;

/** Đang thi dở (mới bắt đầu < 15 phút) → coi như chưa có kết quả; bỏ dở lâu rồi → 0 điểm */
function settle(r: ArenaResult | null | undefined): ArenaResult | null {
  if (!r) return null;
  if (!r.pending) return r;
  if (Date.now() - r.at < PLAYING_WINDOW) return null;
  return { ...r, score: 0, correct: 0 };
}

const isPlayingNow = (r: ArenaResult | null | undefined) => !!r?.pending && Date.now() - r.at < PLAYING_WINDOW;

/** Ai thắng: điểm cao hơn; bằng điểm thì nhanh hơn */
function beats(a: ArenaResult, b: ArenaResult): number {
  return a.score - b.score || b.ms - a.ms;
}

export const ArenaPanel: React.FC<ArenaPanelProps> = ({ session, soundEnabled, xpHistory, onEarnXp }) => {
  const [state, setState] = useState<ArenaState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [hit, setHit] = useState<BattleHit | null>(null);
  const rewardedRef = useRef(new Set<string>());
  const playRef = useRef<HTMLDivElement>(null);

  const me = session.member.id;
  const myGrade = lessonGradeFor(session.member.grade);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setState(await familyApi<ArenaState>("arenaState", { token: session.token }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Vào sân thì bạn đồng hành ở góc màn hình cũng thủ thế; rời sân thì thôi
  useEffect(() => {
    emitBattle(playing !== null);
    if (playing === null) setHit(null);
  }, [playing]);
  useEffect(() => () => emitBattle(false), []);

  const nameOf = useCallback(
    (id: string) => {
      const m = state?.members.find((x) => x.id === id);
      return m ? `${m.avatar} ${m.name}` : "Bạn cũ";
    },
    [state]
  );

  /* Thưởng XP thắng trận khi cả hai đã đấu xong */
  useEffect(() => {
    if (!state) return;
    for (const d of state.duels) {
      if (d.from !== me && d.to !== me) continue;
      const mine = settle(d.results[me]);
      const other = settle(d.results[d.from === me ? d.to : d.from]);
      if (!mine || !other) continue;
      const key = `duelwin:${d.id}`;
      if (beats(mine, other) > 0 && !xpHistory?.[key] && !rewardedRef.current.has(key)) {
        rewardedRef.current.add(key);
        onEarnXp(20, `Thắng thách đấu với ${nameOf(d.from === me ? d.to : d.from)}`, key);
      }
    }
  }, [state, me, xpHistory, onEarnXp, nameOf]);

  const todayBoard = useMemo(() => {
    if (!state) return [];
    const day = state.daily[state.today] ?? {};
    return state.members
      .map((m) => ({ member: m, result: settle(day[m.id]), playing: isPlayingNow(day[m.id]) }))
      .sort((a, b) => {
        if (a.result && b.result) return -beats(a.result, b.result);
        return a.result ? -1 : b.result ? 1 : 0;
      });
  }, [state]);

  /** Số cúp vô địch thử thách ngày trong 7 ngày qua */
  const trophies = useMemo(() => {
    const count: Record<string, number> = {};
    if (!state) return count;
    for (const day of Object.values(state.daily)) {
      const entries = Object.entries(day)
        .map(([id, r]) => [id, settle(r)] as const)
        .filter((e): e is readonly [string, ArenaResult] => e[1] !== null);
      if (entries.length < 2) continue; // cần ít nhất 2 bạn cùng thi
      const best = entries.reduce((a, b) => (beats(b[1], a[1]) > 0 ? b : a));
      for (const [id, r] of entries) if (beats(r, best[1]) === 0) count[id] = (count[id] ?? 0) + 1;
    }
    return count;
  }, [state]);

  const myDaily = state?.daily[state.today]?.[me] ?? null;
  const resultText = (r: ArenaResult) =>
    r.pending ? "Bỏ dở (0 điểm)" : `${r.score}`;

  /** Báo máy chủ là đã vào thi (thoát giữa chừng thì lượt đó tính 0 điểm) */
  const claimTurn = async (payload: Record<string, unknown>): Promise<boolean> => {
    if (!window.confirm("Mỗi lượt chỉ được thi 1 lần, thoát giữa chừng sẽ tính 0 điểm. Em sẵn sàng chưa?")) return false;
    setBusy(true);
    setError(null);
    try {
      await familyApi("arenaStart", { token: session.token, ...payload });
      return true;
    } catch (e) {
      setError((e as Error).message);
      void refresh();
      return false;
    } finally {
      setBusy(false);
    }
  };

  const startDaily = async () => {
    if (!state) return;
    if (!(await claimTurn({ kind: "daily" }))) return;
    const questions = buildArenaQuestions(`daily:${session.code}:${state.today}:g${myGrade}`, myGrade, QUESTION_COUNT);
    setLastResult(null);
    setPlaying({ mode: "daily", questions, grade: myGrade });
    scrollToSectionSoon(() => playRef.current);
  };

  const startDuel = async (duel: DuelView) => {
    if (!(await claimTurn({ kind: "duel", duelId: duel.id }))) return;
    setLastResult(null);
    setPlaying({ mode: "duel", duel, questions: buildArenaQuestions(duel.seed, duel.grade, QUESTION_COUNT) });
    scrollToSectionSoon(() => playRef.current);
  };

  const challenge = async (opponentId: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await familyApi<{ duel: Omit<DuelView, "results"> }>("duelCreate", {
        token: session.token,
        opponentId,
      });
      setBusy(false);
      await startDuel({ ...res.duel, results: {} });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const finish = async (r: QuizResult) => {
    if (!playing) return;
    const score = scoreOf(r.answers);
    const payload = { token: session.token, score, correct: r.correct, total: r.total, ms: r.totalMs };
    setBusy(true);
    try {
      if (playing.mode === "daily") {
        await familyApi("arenaSubmitDaily", { ...payload, grade: playing.grade });
        onEarnXp(10 + r.correct * 2, "Thử thách hôm nay", `arena:${state?.today ?? ""}`);
      } else {
        await familyApi("duelSubmit", { ...payload, grade: playing.duel.grade, duelId: playing.duel.id });
        onEarnXp(10, "Tham gia thách đấu", `duel:${playing.duel.id}`);
      }
      setLastResult(`Em được ${score} điểm · đúng ${r.correct}/${r.total} câu · ${fmtSec(r.totalMs)}`);
    } catch (e) {
      setLastResult((e as Error).message);
    } finally {
      setBusy(false);
      setPlaying(null);
      void refresh();
    }
  };

  const others = state?.members.filter((m) => m.id !== me) ?? [];

  return (
    <div className="space-y-6">
      {/* Đang thi */}
      {playing ? (
        <div ref={playRef} className="clay-card border-4 border-violet-400 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {playing.mode === "daily"
                ? "⚡ Thử Thách Hôm Nay"
                : `🤺 Thách đấu: ${nameOf(playing.duel.from)} vs ${nameOf(playing.duel.to)}`}
            </h3>
            <span className="text-xs font-bold text-slate-500">Trả lời đúng: 100 điểm · nhanh dưới 3 giây: +50</span>
          </div>
          <BattleStage
            me={{ label: `${session.member.avatar} ${session.member.name}`, companion: state?.companions?.[me] ?? null }}
            foe={
              playing.mode === "duel"
                ? (() => {
                    const otherId = playing.duel.from === me ? playing.duel.to : playing.duel.from;
                    return { label: nameOf(otherId), companion: state?.companions?.[otherId] ?? null };
                  })()
                : { label: "🥋 Bạn tập hôm nay", companion: sparringPartner(`${state?.today ?? ""}:${me}`) }
            }
            hit={hit}
          />
          <QuizRunner
            questions={playing.questions}
            soundEnabled={soundEnabled}
            timed
            onFinish={finish}
            scoreOf={scoreOf}
            onAnswer={(_q, correct) => setHit((h) => ({ n: (h?.n ?? 0) + 1, correct }))}
          />
        </div>
      ) : null}

      {lastResult ? (
        <div className="clay-card flex flex-wrap items-center justify-center gap-3 bg-emerald-50 p-4 text-center font-extrabold text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-100">
          {(() => {
            const c = state?.companions?.[me];
            const line = c ? findPetLine(c.line) : undefined;
            return c && line ? (
              <CompanionSprite line={line} stage={(c.stage >= 2 ? 2 : c.stage <= 0 ? 0 : 1) as 0 | 1 | 2} mood="victory" size={72} />
            ) : null;
          })()}
          <span>🎯 {lastResult}</span>
        </div>
      ) : null}

      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              <Swords className="h-7 w-7 text-violet-500" /> Đấu Trường Gia Đình
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Mỗi ngày 1 lượt Thử thách 10 câu. Bé nào nhiều điểm nhất được cúp 🏆. Muốn so tài trực tiếp thì gửi Thách đấu! Bạn đồng hành của em sẽ cùng ra sân: trả lời đúng là bạn ấy tung chiêu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="clay-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Cập nhật
          </button>
        </div>

        {error ? <p className="mt-3 rounded-2xl bg-rose-100 p-3 text-sm font-bold text-rose-900">{error}</p> : null}

        {/* Thử thách hôm nay */}
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border-2 border-amber-300 bg-amber-50/70 p-4 dark:border-amber-700 dark:bg-amber-900/20">
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-amber-950 dark:text-amber-100">
              <Zap className="h-5 w-5" /> Thử thách hôm nay
            </h3>
            <p className="text-xs font-semibold text-amber-900/80 dark:text-amber-200/80">
              10 câu theo bài học lớp {myGrade}: từ vựng, mẫu câu, phát âm. Mỗi ngày chỉ 1 lượt!
            </p>
            {myDaily ? (
              <p className="mt-3 rounded-2xl bg-white/70 p-3 text-sm font-extrabold text-slate-800 dark:bg-slate-900/40 dark:text-slate-100">
                ✅ Em đã thi: {myDaily.pending ? 0 : myDaily.score} điểm ({myDaily.correct}/{myDaily.total} câu, {fmtSec(myDaily.ms)}). Mai quay lại nhé!
              </p>
            ) : (
              <button
                type="button"
                disabled={!state || busy || playing !== null}
                onClick={() => void startDaily()}
                className="clay-btn-gold mt-3 w-full py-3 text-base"
              >
                ⚡ Vào thi ngay
              </button>
            )}
            <ol className="mt-4 space-y-2">
              {todayBoard.map(({ member, result, playing: nowPlaying }, i) => (
                <li
                  key={member.id}
                  className={`flex items-center gap-3 rounded-2xl p-2.5 ${
                    member.id === me ? "bg-sky-100 dark:bg-sky-900/40" : "bg-white/70 dark:bg-slate-900/40"
                  }`}
                >
                  <span className="w-6 text-center text-lg">{result ? ["🥇", "🥈", "🥉"][i] ?? i + 1 : "·"}</span>
                  <span className="text-2xl">{member.avatar}</span>
                  <MiniCompanion c={state?.companions?.[member.id]} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold text-slate-900 dark:text-white">
                      {member.name}
                      {trophies[member.id] ? (
                        <span className="ml-1.5 text-xs font-bold text-amber-600">🏆×{trophies[member.id]} tuần này</span>
                      ) : null}
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      {result
                        ? `Đề lớp ${result.grade} · đúng ${result.correct}/${result.total} · ${fmtSec(result.ms)}`
                        : nowPlaying
                          ? "⏳ Đang thi…"
                          : "Chưa thi hôm nay"}
                    </p>
                  </div>
                  <span className="text-lg font-extrabold text-violet-700 dark:text-violet-300">{result ? (result.pending ? 0 : result.score) : "–"}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Thách đấu */}
          <div className="rounded-3xl border-2 border-violet-300 bg-violet-50/70 p-4 dark:border-violet-700 dark:bg-violet-900/20">
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-violet-950 dark:text-violet-100">
              <Swords className="h-5 w-5" /> Thách đấu anh chị em
            </h3>
            <p className="text-xs font-semibold text-violet-900/80 dark:text-violet-200/80">
              Hai bạn làm cùng một đề (theo lớp nhỏ hơn). Ai nhiều điểm hơn thắng, bằng điểm thì ai nhanh hơn thắng. Thắng được +20 XP!
            </p>
            {others.length === 0 ? (
              <p className="mt-3 text-sm font-bold text-slate-600 dark:text-slate-300">
                Gia đình mới có mình em. Mời anh chị em vào chung nhà bằng mã gia đình ở bên dưới nhé!
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {others.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={busy || playing !== null}
                    onClick={() => void challenge(m.id)}
                    className="clay-btn-ghost px-3 py-2 text-sm font-extrabold text-slate-800 dark:text-slate-100"
                  >
                    <span className="inline-flex items-center gap-1">
                      {m.avatar} Thách {m.name}
                      <MiniCompanion c={state?.companions?.[m.id]} />
                    </span>
                  </button>
                ))}
              </div>
            )}

            <ul className="mt-4 space-y-2">
              {(state?.duels ?? []).slice(0, 8).map((d) => {
                const mineIn = d.from === me || d.to === me;
                const a = settle(d.results[d.from]);
                const b = settle(d.results[d.to]);
                const myRes = d.results[me];
                const done = a && b;
                const winner = done ? (beats(a, b) > 0 ? d.from : beats(a, b) < 0 ? d.to : null) : undefined;
                return (
                  <li key={d.id} className="rounded-2xl bg-white/70 p-3 text-sm dark:bg-slate-900/40">
                    <p className="font-extrabold text-slate-900 dark:text-white">
                      {nameOf(d.from)} <span className="text-violet-600">vs</span> {nameOf(d.to)}
                      <span className="ml-1 text-xs font-semibold text-slate-500">· đề lớp {d.grade}</span>
                    </p>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {a ? resultText(a) : "…"} – {b ? resultText(b) : "…"} điểm
                    </p>
                    {done ? (
                      <p className="mt-1 font-extrabold text-emerald-700 dark:text-emerald-300">
                        {winner ? `🏆 ${nameOf(winner)} thắng!` : "🤝 Hòa!"}
                      </p>
                    ) : mineIn && !myRes && !isPlayingNow(d.results[me]) ? (
                      <button
                        type="button"
                        disabled={busy || playing !== null}
                        onClick={() => void startDuel(d)}
                        className="clay-btn-primary mt-2 px-4 py-1.5 text-xs"
                      >
                        {d.to === me ? `⚔️ ${nameOf(d.from)} thách em — Nhận lời!` : "⚔️ Đấu ngay"}
                      </button>
                    ) : (
                      <p className="mt-1 text-xs font-bold text-slate-500">
                        ⏳ {isPlayingNow(d.results[!a ? d.from : d.to]) ? `${nameOf(!a ? d.from : d.to)} đang đấu…` : `Đang chờ ${nameOf(!a ? d.from : d.to)} vào đấu…`}
                      </p>
                    )}
                  </li>
                );
              })}
              {state && state.duels.length === 0 ? (
                <li className="text-xs font-semibold text-slate-500">Chưa có trận nào. Gửi lời thách đấu đầu tiên đi!</li>
              ) : null}
            </ul>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Trophy className="h-4 w-4 text-amber-500" /> Cúp tuần: bé có điểm Thử thách cao nhất mỗi ngày (khi có từ 2 bạn cùng thi) được 1 cúp.
        </p>
      </div>
    </div>
  );
};

export default ArenaPanel;
