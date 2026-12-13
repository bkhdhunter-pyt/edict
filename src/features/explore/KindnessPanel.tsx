"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, RefreshCw, Volume2 } from "lucide-react";
import { familyApi, type FamilySession } from "@/lib/familyClient";
import {
  DEED_CATEGORY_VI,
  DEED_COINS,
  GOOD_DEEDS,
  HEART_PIECES_PER_CARD,
  MAX_DEEDS_PER_DAY,
  deedSuggestions,
  findDeed,
  type DeedCategory,
  type GoodDeed,
} from "@/data/kindness";
import { findCard } from "@/data/cards";
import type { DeedRecord } from "@/lib/rewards";
import { playUiTone, speakEnglishText } from "@/lib/sound";
import { LoveTree } from "./LoveTree";

interface HeartState {
  today: string;
  myDeeds: DeedRecord[];
  todayCount: number;
  heartPieces: number;
  hasParentPin: boolean;
  treeLeaves: number;
  recentLeaves: Array<{ deedId: string; date: string; name: string; avatar: string }>;
}

const STATUS_VI: Record<DeedRecord["status"], string> = {
  pending: "⏳ Chờ bố mẹ xác nhận",
  approved: "✅ Bố mẹ đã xác nhận",
  rejected: "Bố mẹ chưa xác nhận",
  cancelled: "Em đã huỷ",
};

export const KindnessPanel: React.FC<{
  session: FamilySession | null;
  today: string;
  soundEnabled: boolean;
  onRequireLogin: () => void;
}> = ({ session, today, soundEnabled, onRequireLogin }) => {
  const [state, setState] = useState<HeartState | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [shift, setShift] = useState(0);

  const who = session?.member.id ?? "guest";
  const suggestions = useMemo(() => deedSuggestions(`${today}:${shift}`, who), [today, shift, who]);

  const load = useCallback(async () => {
    if (!session) return;
    try {
      setState(await familyApi<HeartState>("heartState", { token: session.token }));
    } catch (e) {
      setMsg({ text: (e as Error).message, ok: false });
    }
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  const report = async (deed: GoodDeed) => {
    if (!session) {
      onRequireLogin();
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      await familyApi("deedDone", { token: session.token, deedId: deed.id });
      playUiTone("xp", soundEnabled);
      setMsg({ text: `Giỏi quá! Đã báo "${deed.vi}". Nhờ bố mẹ xác nhận trong Góc Phụ huynh nhé 💛`, ok: true });
      await load();
    } catch (e) {
      setMsg({ text: (e as Error).message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  const cancel = async (id: string) => {
    if (!session) return;
    setBusy(true);
    try {
      await familyApi("deedCancel", { token: session.token, id });
      await load();
    } catch (e) {
      setMsg({ text: (e as Error).message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  const reportedToday = new Set(
    (state?.myDeeds ?? []).filter((d) => d.date === today && (d.status === "pending" || d.status === "approved")).map((d) => d.deedId)
  );
  const full = (state?.todayCount ?? 0) >= MAX_DEEDS_PER_DAY;

  const deedButton = (deed: GoodDeed, compact = false) => {
    const doneAlready = reportedToday.has(deed.id);
    return (
      <button
        type="button"
        disabled={busy || doneAlready || full}
        onClick={() => void report(deed)}
        className={`${compact ? "px-2.5 py-1 text-xs" : "px-3 py-2 text-sm"} ${doneAlready ? "clay-btn-ghost text-emerald-700" : full ? "clay-btn-ghost cursor-not-allowed text-slate-400" : "clay-btn-primary"} shrink-0`}
      >
        {doneAlready ? "✓ Đã báo" : full ? "Mai nhé" : "Con đã làm"}
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {!session ? (
        <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
          Em cần đăng nhập gia đình để báo việc tốt cho bố mẹ xác nhận và chăm Cây Yêu Thương.{" "}
          <button type="button" onClick={onRequireLogin} className="underline">
            Đăng nhập
          </button>
        </p>
      ) : null}
      {session && state && !state.hasParentPin ? (
        <p className="rounded-2xl bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-900">
          Bố mẹ cần tạo Mã phụ huynh (tab Thi Đấu → Góc Phụ huynh) để xác nhận việc tốt của em.
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        {/* Gợi ý việc tốt hôm nay */}
        <div className="clay-card p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">💛 Việc tốt hôm nay</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Làm việc tốt ngoài đời thật, rồi bấm &quot;Con đã làm&quot;. Bố mẹ xác nhận: +{DEED_COINS} 🪙 và 1 mảnh Trái tim vàng.
                Tối đa {MAX_DEEDS_PER_DAY} việc mỗi ngày.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShift((s) => s + 1)}
              aria-label="Gợi ý việc khác"
              title="Gợi ý việc khác"
              className="clay-btn-ghost shrink-0 p-2 text-slate-600 dark:text-slate-200"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
          {full ? (
            <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900">
              🌟 Hôm nay em đã báo đủ {MAX_DEEDS_PER_DAY} việc tốt rồi. Cảm ơn em! Mai mình làm tiếp nhé.
            </p>
          ) : null}
          <ul className="mt-3 space-y-2">
            {suggestions.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-2xl bg-amber-50/70 p-3 dark:bg-amber-950/20">
                <span className="text-3xl" aria-hidden="true">{d.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 font-extrabold text-slate-900 dark:text-white">
                    {d.en}
                    <button
                      type="button"
                      aria-label="Nghe câu tiếng Anh"
                      onClick={() => speakEnglishText(d.en, "en-US", 0.85)}
                      className="rounded p-0.5 text-sky-600 hover:bg-sky-100"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{d.vi}</p>
                </div>
                {deedButton(d)}
              </li>
            ))}
          </ul>
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-bold text-sky-700 dark:text-sky-300">
              Em đã làm việc tốt khác? Chọn trong danh sách
            </summary>
            {(Object.keys(DEED_CATEGORY_VI) as DeedCategory[]).map((cat) => (
              <div key={cat} className="mt-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">{DEED_CATEGORY_VI[cat]}</p>
                <ul className="mt-1 space-y-1">
                  {GOOD_DEEDS.filter((d) => d.category === cat).map((d) => (
                    <li key={d.id} className="flex items-center gap-2 text-sm">
                      <span aria-hidden="true">{d.emoji}</span>
                      <span className="flex-1 text-slate-700 dark:text-slate-200">{d.vi}</span>
                      {deedButton(d, true)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </details>
          {msg ? (
            <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-sm font-bold ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
              {msg.text}
            </p>
          ) : null}
        </div>

        {/* Cây Yêu Thương */}
        <div className="clay-card p-5">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">🌳 Cây Yêu Thương của cả nhà</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">Mỗi việc tốt được xác nhận của bất kỳ ai trong nhà là một chiếc lá.</p>
          <div className="mt-3">
            {state ? <LoveTree leaves={state.treeLeaves} today={today} /> : session ? <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" /> : <LoveTree leaves={0} today={today} />}
          </div>
          {state && state.recentLeaves.length > 0 ? (
            <ul className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {state.recentLeaves.slice(0, 6).map((l, i) => {
                const d = findDeed(l.deedId);
                return (
                  <li key={i}>
                    🍃 {l.avatar} <strong>{l.name}</strong>: {d?.vi ?? "một việc tốt"} <span className="text-slate-400">({l.date.slice(8, 10)}/{l.date.slice(5, 7)})</span>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>

      {session && state ? (
        <div className="clay-card p-5">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">🧩 Mảnh Trái tim vàng</h3>
          <div className="mt-2 flex items-center gap-2" aria-label={`${state.heartPieces}/${HEART_PIECES_PER_CARD} mảnh`}>
            {Array.from({ length: HEART_PIECES_PER_CARD }).map((_, i) => (
              <span key={i} className={`text-3xl ${i < state.heartPieces ? "" : "opacity-20 grayscale"}`} aria-hidden="true">
                💛
              </span>
            ))}
            <span className="ml-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
              Đủ {HEART_PIECES_PER_CARD} mảnh sẽ ghép thành 1 thẻ trong album 💛 Trái tim vàng (Kho Báu → Album thẻ).
            </span>
          </div>

          <h4 className="mt-4 text-sm font-extrabold uppercase tracking-wider text-slate-500">Việc tốt em đã báo</h4>
          {state.myDeeds.length === 0 ? (
            <p className="mt-1 text-sm text-slate-500">Chưa có việc nào. Bắt đầu từ một việc nhỏ thôi nhé!</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm">
              {state.myDeeds.map((r) => {
                const d = findDeed(r.deedId);
                const card = r.cardId ? findCard(r.cardId) : undefined;
                return (
                  <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                    <span aria-hidden="true">{d?.emoji ?? "💛"}</span>
                    <span className="flex-1 text-slate-800 dark:text-slate-100">
                      {d?.vi ?? r.deedId} <span className="text-xs text-slate-400">· {r.date.slice(8, 10)}/{r.date.slice(5, 7)}</span>
                    </span>
                    <span className="text-xs font-bold text-slate-500">{STATUS_VI[r.status]}</span>
                    {card ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-900">
                        🃏 Ghép được thẻ {card.emoji} {card.nameVi}!
                      </span>
                    ) : null}
                    {r.status === "pending" ? (
                      <button type="button" disabled={busy} onClick={() => void cancel(r.id)} className="text-xs font-bold text-slate-400 underline">
                        Huỷ
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default KindnessPanel;
