"use client";

import React, { useState } from "react";
import { Loader2, Send } from "lucide-react";
import type { GratitudeEntry } from "@/types/app";

export const GRATITUDE_XP = 15;
const STARTER = "Today I am thankful for ";

const IDEAS = [
  "my mum because she cooks for me.",
  "my friend because she helped me with maths.",
  "the sunny weather.",
  "my teacher because he is kind.",
  "my grandparents' stories.",
];

/** Nhật ký biết ơn: bé viết 1–3 câu tiếng Anh, Cáo Sao sửa nhẹ nhàng, không chấm điểm */
export const GratitudeJournal: React.FC<{
  today: string;
  entries: GratitudeEntry[];
  customApiKey: string;
  grade?: number;
  onSave: (entry: GratitudeEntry) => void;
}> = ({ today, entries, customApiKey, grade, onSave }) => {
  const todayEntry = entries.find((e) => e.date === today);
  const [text, setText] = useState(todayEntry?.text ?? STARTER);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const submit = async () => {
    const clean = text.trim();
    if (clean.length < STARTER.trim().length + 3) {
      setNote("Em viết thêm điều mình biết ơn nhé, ví dụ: Today I am thankful for my mum.");
      return;
    }
    setBusy(true);
    setNote(null);
    let entry: GratitudeEntry = { date: today, text: clean };
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "gratitude", text: clean, apiKey: customApiKey, grade }),
      });
      const data = (await res.json()) as {
        result?: { correctedText: string; hasMistakes: boolean; praiseVi: string; tipVi: string } | null;
      };
      if (res.ok && data.result) {
        entry = {
          ...entry,
          corrected: data.result.hasMistakes ? data.result.correctedText : undefined,
          praise: data.result.praiseVi,
          tip: data.result.tipVi,
        };
      } else {
        setNote("Cáo Sao đang bận nên chưa xem được câu của em, nhưng trang nhật ký vẫn được lưu nhé!");
      }
    } catch {
      setNote("Chưa kết nối được Cáo Sao, trang nhật ký vẫn được lưu trên máy.");
    }
    onSave(entry);
    setBusy(false);
  };

  const past = entries.filter((e) => e.date !== today).slice(-10).reverse();

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6">
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">🙏 Nhật ký biết ơn</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Mỗi ngày viết 1–3 câu tiếng Anh về điều em biết ơn. Cáo Sao sẽ sửa câu giúp em thật nhẹ nhàng — không chấm điểm đâu!
          Lần đầu mỗi ngày +{GRATITUDE_XP} XP.
        </p>
        <label htmlFor="gratitude-text" className="sr-only">
          Điều em biết ơn hôm nay
        </label>
        <textarea
          id="gratitude-text"
          value={text}
          maxLength={400}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="mt-3 w-full rounded-2xl border-2 border-slate-300 bg-white p-3 text-base font-semibold text-slate-900 focus:border-sky-400 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white"
        />
        <div className="mt-1 flex flex-wrap gap-1.5">
          <span className="text-xs font-bold text-slate-500">Gợi ý:</span>
          {IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => setText(STARTER + idea)}
              className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:bg-slate-800 dark:text-sky-200"
            >
              …{idea}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void submit()}
          className="clay-btn-primary mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-sm"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {todayEntry ? "Lưu lại trang hôm nay" : "Lưu trang nhật ký"}
        </button>
        {note ? <p className="mt-2 text-sm font-semibold text-amber-700">{note}</p> : null}

        {todayEntry ? <EntryView entry={todayEntry} highlight /> : null}
      </div>

      {past.length > 0 ? (
        <div className="clay-card p-5">
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">Những trang trước</h4>
          <div className="mt-2 space-y-2">
            {past.map((e) => (
              <EntryView key={e.date} entry={e} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

const EntryView: React.FC<{ entry: GratitudeEntry; highlight?: boolean }> = ({ entry, highlight }) => (
  <div className={`mt-3 rounded-2xl p-3 text-sm ${highlight ? "bg-amber-50 dark:bg-amber-950/30" : "bg-slate-50 dark:bg-slate-800/60"}`}>
    <p className="text-xs font-bold text-slate-400">
      📅 {entry.date.slice(8, 10)}/{entry.date.slice(5, 7)}/{entry.date.slice(0, 4)}
    </p>
    <p className="mt-1 font-semibold text-slate-800 dark:text-slate-100">{entry.text}</p>
    {entry.corrected ? (
      <p className="mt-1 text-emerald-800 dark:text-emerald-300">
        ✏️ <strong>Cáo Sao viết lại:</strong> {entry.corrected}
      </p>
    ) : null}
    {entry.praise ? <p className="mt-1 text-slate-700 dark:text-slate-200">🦊 {entry.praise}</p> : null}
    {entry.tip ? <p className="mt-1 text-xs text-slate-500">💡 {entry.tip}</p> : null}
  </div>
);

export default GratitudeJournal;
