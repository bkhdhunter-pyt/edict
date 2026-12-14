"use client";

import React, { useCallback, useState } from "react";
import { Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { familyApi, type FamilyMemberPublic, type FamilySession } from "@/lib/familyClient";
import { findLessonUnit } from "@/data/lessons";
import type { ChildReport, ReportPart } from "@/lib/familyReport";
import { ParentRewardsSection } from "./ParentRewardsSection";

interface ChildRow extends FamilyMemberPublic {
  xp: number;
  level: number;
  streakDays: number;
  lastStudyDate: string;
  lastActiveDate: string;
  arenaDays7: number;
  /** Số lần nghỉ giải lao đủ giờ trong 7 ngày */
  rests7?: number;
  report: ChildReport;
}

const PART_LABEL: Record<ReportPart, string> = {
  vocab: "📖 Từ vựng",
  grammar: "💬 Mẫu câu",
  sound: "🔊 Phát âm",
  listening: "🎧 Nghe",
  reading: "📜 Đọc hiểu",
  speaking: "🎙️ Luyện nói",
  test: "🏆 Kiểm tra",
};

const TAG_LABEL: Record<string, string> = {
  vocab: "Từ vựng",
  grammar: "Mẫu câu",
  sound: "Phát âm",
  listening: "Nghe",
  reading: "Đọc hiểu",
};

const ADVICE: Record<ReportPart, string> = {
  vocab: "Cùng con ôn từ vựng bằng Thẻ từ hoặc phần Từ vựng của Unit, mỗi ngày 5–10 từ.",
  grammar: "Hỏi – đáp với con bằng các mẫu câu trong Unit, đổi vai người hỏi và người đáp.",
  sound: "Cho con bấm loa nghe từng nhóm âm, rồi đọc to theo trước khi làm bài.",
  listening: "Cho con đeo tai nghe, nghe lại nhiều lần trước khi chọn đáp án.",
  reading: "Đọc bài cùng con, bật “Xem nghĩa” khi con chưa hiểu câu nào.",
  speaking: "Khuyến khích con nói to, rõ từng từ; dùng Chrome hoặc Edge để chấm giọng nói.",
  test: "Cho con làm lại các phần chưa đạt trước khi làm bài Kiểm tra Unit.",
};

function shortDate(iso: string): string {
  if (!iso) return "chưa có";
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

function unitName(id: string): string {
  const u = findLessonUnit(id);
  return u ? `Lớp ${u.grade} · Unit ${u.unitNo} · ${u.deck.nameEn}` : id;
}

function makeGate(): { q: string; a: number } {
  const x = 12 + Math.floor(Math.random() * 8);
  const y = 6 + Math.floor(Math.random() * 4);
  return { q: `${x} × ${y}`, a: x * y };
}

export const ParentPanel: React.FC<{ session: FamilySession }> = ({ session }) => {
  const [open, setOpen] = useState(false);
  const [gate, setGate] = useState(makeGate);
  const [answer, setAnswer] = useState("");
  const [gateMsg, setGateMsg] = useState<string | null>(null);
  const [rows, setRows] = useState<ChildRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await familyApi<{ children: ChildRow[] }>("familyReport", { token: session.token });
      setRows(res.children);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  const unlock = () => {
    if (Number(answer) === gate.a) {
      setOpen(true);
      setGateMsg(null);
      void load();
    } else {
      setGateMsg("Chưa đúng. Phần này dành cho bố mẹ nhé!");
      setGate(makeGate());
      setAnswer("");
    }
  };

  return (
    <div className="clay-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <ShieldCheck className="h-6 w-6 text-emerald-600" /> Góc Phụ huynh
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Xem con học gì, học đều không và phần nào cần giúp thêm.
          </p>
        </div>
        {open ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void load()}
              className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Làm mới
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setRows(null);
                setGate(makeGate());
                setAnswer("");
              }}
              className="clay-btn-ghost px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
            >
              Đóng
            </button>
          </div>
        ) : null}
      </div>

      {!open ? (
        <form
          className="mt-4 flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            unlock();
          }}
        >
          <label htmlFor="parent-gate" className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Bố mẹ trả lời để mở: {gate.q} =
          </label>
          <input
            id="parent-gate"
            inputMode="numeric"
            value={answer}
            onChange={(e) => setAnswer(e.target.value.replace(/\D/g, "").slice(0, 4))}
            className="w-24 rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-center font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
          <button type="submit" className="clay-btn-primary px-4 py-2 text-sm">
            Mở
          </button>
          {gateMsg ? <p className="w-full text-sm font-bold text-rose-600">{gateMsg}</p> : null}
        </form>
      ) : null}

      {open && loading && !rows ? (
        <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Đang tải…
        </p>
      ) : null}
      {open && error ? <p className="mt-4 text-sm font-bold text-rose-600">{error}</p> : null}

      {open && rows ? (
        <div className="mt-5 space-y-5">
          <p className="text-xs font-semibold text-slate-500">
            Số liệu lấy từ lần đồng bộ gần nhất của mỗi bé. Biểu đồ ngày chỉ có từ khi có bản cập nhật này.
          </p>
          <ParentRewardsSection session={session} />
          {rows.map((c) => (
            <ChildCard key={c.id} child={c} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

const ChildCard: React.FC<{ child: ChildRow }> = ({ child }) => {
  const r = child.report;
  const maxXp = Math.max(10, ...r.studyDays.map(([, xp]) => xp));
  return (
    <div className="rounded-3xl border-2 border-slate-200 bg-white/60 p-4 dark:border-slate-700 dark:bg-slate-900/30">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-4xl">{child.avatar}</span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">
            {child.name} <span className="text-sm font-bold text-slate-500">· Lớp {child.grade}</span>
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Cấp {child.level} · {child.xp} XP · 🔥 {child.streakDays} ngày liên tiếp · Học gần nhất: {shortDate(child.lastStudyDate || child.lastActiveDate)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        <Tile label="Ngày học (7 ngày)" value={`${r.activeDays7}/7`} />
        <Tile label="XP 7 ngày" value={String(r.xp7)} />
        <Tile label="Unit hoàn thành" value={`${r.unitsDone}`} sub={`đã bắt đầu ${r.unitsStarted}`} />
        <Tile label="Thi đấu (7 ngày)" value={`${child.arenaDays7} ngày`} />
        <Tile
          label="Phút học hôm nay"
          value={`${r.minutesToday ?? 0}`}
          sub={`7 ngày: ${r.minutes7 ?? 0} phút · nghỉ đúng giờ ${child.rests7 ?? 0} lần`}
        />
      </div>

      <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-slate-500">XP mỗi ngày (14 ngày)</p>
      <div className="mt-1 flex h-24 items-end gap-1" role="img" aria-label="Biểu đồ XP 14 ngày">
        {r.studyDays.map(([day, xp]) => (
          <div key={day} className="flex flex-1 flex-col items-center gap-0.5" title={`${shortDate(day)}: ${xp} XP`}>
            <div
              className={`w-full rounded-t-md ${xp > 0 ? "bg-emerald-400" : "bg-slate-200 dark:bg-slate-700"}`}
              style={{ height: `${xp > 0 ? Math.max(8, (xp / maxXp) * 80) : 4}px` }}
            />
            <span className="text-[9px] font-semibold text-slate-400">{day.slice(8)}</span>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-slate-500">Kết quả theo phần học</p>
      <div className="mt-1 grid gap-1.5 sm:grid-cols-2">
        {(Object.keys(PART_LABEL) as ReportPart[]).map((k) => {
          const s = r.parts[k];
          return (
            <div key={k} className="flex items-center gap-2 text-sm">
              <span className="w-28 shrink-0 font-bold text-slate-700 dark:text-slate-200">{PART_LABEL[k]}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full ${s.avg >= 75 ? "bg-emerald-400" : s.avg >= 60 ? "bg-amber-400" : "bg-rose-400"}`}
                  style={{ width: `${s.tried ? s.avg : 0}%` }}
                />
              </div>
              <span className="w-28 shrink-0 text-right text-xs font-semibold text-slate-500">
                {s.tried ? `TB ${s.avg}% · đạt ${s.passed}/${s.tried}` : "chưa làm"}
              </span>
            </div>
          );
        })}
      </div>

      {r.weakest ? (
        <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-900/30 dark:text-amber-100">
          💡 <strong>Cần giúp thêm: {PART_LABEL[r.weakest]}</strong> (trung bình {r.parts[r.weakest].avg}%). {ADVICE[r.weakest]}
        </p>
      ) : null}

      {r.inProgress.length > 0 ? (
        <div className="mt-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Unit đang học dở</p>
          <ul className="mt-1 space-y-0.5 text-sm text-slate-700 dark:text-slate-200">
            {r.inProgress.map((u) => (
              <li key={u.unitId}>
                • {unitName(u.unitId)} — đạt {u.done}/6 phần
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-3">
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Sổ lỗi sai ({r.mistakes.total} câu)</p>
        {r.mistakes.total === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">Không còn câu sai nào cần ôn. 👍</p>
        ) : (
          <>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {Object.entries(r.mistakes.byTag).map(([tag, n]) => (
                <span key={tag} className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-900 dark:bg-rose-900/40 dark:text-rose-100">
                  {TAG_LABEL[tag] ?? tag}: {n}
                </span>
              ))}
            </div>
            <ul className="mt-2 space-y-0.5 text-sm text-slate-700 dark:text-slate-200">
              {r.mistakes.examples.map((m, i) => (
                <li key={i}>
                  • <span className="font-semibold">{m.prompt}</span> → <strong className="text-emerald-700 dark:text-emerald-300">{m.answer}</strong>
                  {m.wrong > 1 ? <span className="text-xs text-rose-600"> (sai {m.wrong} lần)</span> : null}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
};

const Tile: React.FC<{ label: string; value: string; sub?: string }> = ({ label, value, sub }) => (
  <div className="rounded-2xl bg-slate-50 p-3 text-center dark:bg-slate-800/60">
    <p className="text-xl font-extrabold text-slate-900 dark:text-white">{value}</p>
    <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{label}</p>
    {sub ? <p className="text-[10px] font-semibold text-slate-400">{sub}</p> : null}
  </div>
);

export default ParentPanel;
