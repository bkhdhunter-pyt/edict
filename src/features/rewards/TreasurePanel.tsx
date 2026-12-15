"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Pin, PinOff, RefreshCw } from "lucide-react";
import { familyApi, type FamilySession } from "@/lib/familyClient";
import { StarFoxMascot } from "@/components/StarFoxMascot";
import { OUTFITS } from "@/components/outfits";
import { CHEST_ODDS, MILESTONES, WEEKLY_COINS, WEEKLY_DAYS_NEEDED, type CoinEntry, type Redemption, type ShopItem } from "@/lib/rewards";
import { playUiTone } from "@/lib/sound";
import confetti from "@/lib/effects";
import { AlbumPanel, type CollectionState } from "@/features/cards/AlbumPanel";

interface WalletState {
  today: string;
  balance: number;
  earned: number;
  gems?: number;
  entries: CoinEntry[];
  todayChest: number | null;
  items: ShopItem[];
  redemptions: Redemption[];
  goal: string | null;
  hasParentPin: boolean;
  chestDays: number;
  milestonesClaimed: number[];
  weekDays: number;
  weeklyClaimed: boolean;
  collection: CollectionState;
  familyWeek?: FamilyWeek;
}

interface FamilyWeek {
  members: { id: string; name: string; avatar: string; days: number }[];
  need: number;
  coins: number;
  enoughMembers: boolean;
  ready: boolean;
  claimed: boolean;
}

const STATUS: Record<Redemption["status"], { label: string; cls: string }> = {
  pending: { label: "Chờ bố mẹ trao", cls: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100" },
  approved: { label: "Đã nhận quà 🎉", cls: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100" },
  rejected: { label: "Bố mẹ chưa đồng ý", cls: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200" },
  cancelled: { label: "Em đã huỷ", cls: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200" },
};

function shortDate(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

export const TreasurePanel: React.FC<{
  session: FamilySession | null;
  soundEnabled: boolean;
  onBalance: (balance: number) => void;
  onRequireLogin: () => void;
}> = ({ session, soundEnabled, onBalance, onRequireLogin }) => {
  const [state, setState] = useState<WalletState | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [view, setView] = useState<"wallet" | "album">("wallet");

  const load = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    try {
      const res = await familyApi<WalletState>("walletState", { token: session.token });
      setState(res);
      onBalance(res.balance);
    } catch (e) {
      setMessage({ text: (e as Error).message, ok: false });
    } finally {
      setLoading(false);
    }
  }, [onBalance, session]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (id: string, action: string, payload: Record<string, unknown>, okText: string) => {
    if (!session) return;
    setBusyId(id);
    setMessage(null);
    try {
      await familyApi(action, { token: session.token, ...payload });
      setMessage({ text: okText, ok: true });
      if (action === "redeem") playUiTone("correct", soundEnabled);
      await load();
    } catch (e) {
      setMessage({ text: (e as Error).message, ok: false });
      playUiTone("wrong", soundEnabled);
    } finally {
      setBusyId(null);
    }
  };

  if (!session) {
    return (
      <div className="clay-card p-6 text-center">
        <p className="text-5xl">🪙</p>
        <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">Kho Báu Tiền Vàng</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
          Mỗi ngày làm xong nhiệm vụ, Rương Kho Báu cho em 1–5 tiền vàng để đổi quà thật cùng bố mẹ. Em cần
          có hồ sơ gia đình để cất giữ tiền vàng nhé!
        </p>
        <button type="button" onClick={onRequireLogin} className="clay-btn-primary mt-4 px-5 py-2.5 text-sm">
          Tạo / đăng nhập hồ sơ gia đình
        </button>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="clay-card flex items-center justify-center gap-2 p-8 text-sm font-semibold text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" /> Đang mở kho báu…
        {message && !message.ok ? <span className="text-rose-600">{message.text}</span> : null}
      </div>
    );
  }

  const goalItem = state.items.find((i) => i.id === state.goal) ?? null;
  const pendingCount = state.redemptions.filter((r) => r.status === "pending").length;
  const sortedItems = [...state.items].sort((a, b) => a.price - b.price);

  const tabs = (
    <div className="flex gap-2">
      {(
        [
          ["wallet", "🪙 Ví & Quà"],
          ["album", `🃏 Album thẻ (${Object.keys(state.collection?.cards ?? {}).length})`],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setView(id)}
          className={`px-4 py-2 text-sm ${view === id ? "clay-btn-primary" : "clay-btn-ghost text-slate-700 dark:text-slate-200"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  if (view === "album") {
    return (
      <div className="space-y-4">
        {tabs}
        <AlbumPanel
          session={session}
          collection={state.collection ?? { cards: {}, glowing: [], stardust: 0, albumsDone: [] }}
          soundEnabled={soundEnabled}
          onUpdate={({ collection, balance }) => {
            setState((prev) => (prev ? { ...prev, collection, balance: balance ?? prev.balance } : prev));
            if (typeof balance === "number") onBalance(balance);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {tabs}
      {/* Ví + hũ tiết kiệm */}
      <div className="clay-card grid gap-4 p-5 sm:grid-cols-[1fr_1.3fr] sm:p-6">
        <div className="flex items-center gap-4">
          <div className="animate-float-slow text-6xl" aria-hidden="true">
            🪙
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">Ví tiền vàng</p>
            <p className="text-4xl font-extrabold text-slate-900 dark:text-white">{state.balance}</p>
            <p className="text-xs font-semibold text-slate-500">
              Đã tích luỹ {state.earned} đồng
              {pendingCount > 0 ? ` · ${pendingCount} quà chờ bố mẹ trao` : ""}
            </p>
            <p className="mt-1 inline-flex rounded-full bg-cyan-100 px-2.5 py-0.5 text-xs font-extrabold text-cyan-900 dark:bg-cyan-900/40 dark:text-cyan-100" title="Ngọc dùng mua đồ cho bạn đồng hành ở Cửa hàng">
              💠 {state.gems ?? 0} Ngọc · mua đồ ở Cửa hàng Bạn Đồng Hành
            </p>
            <p className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
              {state.todayChest !== null
                ? `Hôm nay rương cho em ${state.todayChest} 🪙`
                : "Hôm nay em chưa mở rương — làm xong nhiệm vụ nhé!"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            aria-label="Làm mới"
            className="ml-auto self-start rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-sky-50 p-4 dark:from-slate-900 dark:to-sky-950">
          <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">🏺 Hũ để dành</p>
          {goalItem ? (
            <>
              <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                {goalItem.emoji} {goalItem.name}
              </p>
              <div className="mt-2 h-4 overflow-hidden rounded-full bg-amber-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all"
                  style={{ width: `${Math.min(100, Math.round((state.balance / goalItem.price) * 100))}%` }}
                />
              </div>
              <p className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-200">
                {state.balance >= goalItem.price
                  ? "Đủ rồi! Em đổi quà được rồi đó 🎉"
                  : `${state.balance}/${goalItem.price} 🪙 — còn ${goalItem.price - state.balance} đồng nữa`}
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Bấm 📌 ở một món quà em mơ ước để để dành dần nhé. Kiên nhẫn là một siêu năng lực!
            </p>
          )}
        </div>
      </div>

      {/* Rương Gia Đình — chỉ hiện khi nhà có từ 2 bé */}
      {state.familyWeek?.enoughMembers ? (
        <FamilyChestCard
          info={state.familyWeek}
          myId={session?.member.id}
          busy={busyId === "family-chest"}
          onOpen={async () => {
            if (!session) return;
            setBusyId("family-chest");
            setMessage(null);
            try {
              const res = await familyApi<{ coins: number }>("openFamilyChest", { token: session.token });
              playUiTone("correct", soundEnabled);
              void confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
              setMessage({ text: `👨‍👩‍👧 Rương Gia Đình: +${res.coins} 🪙! Cả nhà mình giỏi quá!`, ok: true });
              await load();
            } catch (e) {
              setMessage({ text: (e as Error).message, ok: false });
            } finally {
              setBusyId(null);
            }
          }}
        />
      ) : null}

      {/* Mốc chăm chỉ */}
      <div className="clay-card p-5 sm:p-6">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">🏅 Mốc chăm chỉ</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Em đã mở Rương Kho Báu <strong>{state.chestDays} ngày</strong>. Ngày học được cộng dồn mãi mãi, lỡ nghỉ
          cũng không bị mất! Rương Tuần tuần này: {Math.min(state.weekDays, WEEKLY_DAYS_NEEDED)}/{WEEKLY_DAYS_NEEDED} ngày
          {state.weeklyClaimed ? " (đã mở)" : ` (+${WEEKLY_COINS} 🪙)`}.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {MILESTONES.map((m) => {
            const done = state.chestDays >= m.days;
            const pct = Math.min(100, Math.round((state.chestDays / m.days) * 100));
            return (
              <div
                key={m.days}
                className={`flex flex-col items-center rounded-3xl border-2 p-3 text-center ${done ? "border-violet-300 bg-violet-50 dark:border-violet-700 dark:bg-violet-950/30" : "border-slate-200 bg-white/60 dark:border-slate-700 dark:bg-slate-900/30"}`}
              >
                <div className={done ? "" : "opacity-40 grayscale"}>
                  <StarFoxMascot mood={done ? "celebrating" : "happy"} size={64} outfit={m.outfit} className="!animate-none" />
                </div>
                <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">{m.days} ngày</p>
                <p className="text-[11px] font-bold text-slate-500">{OUTFITS.find((o) => o.id === m.outfit)?.nameVi}</p>
                <p className="text-xs font-extrabold text-amber-600 dark:text-amber-300">+{m.coins} 🪙</p>
                {done ? (
                  <span className="mt-1 text-[11px] font-extrabold text-violet-700 dark:text-violet-300">Đã đạt ✓</span>
                ) : (
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div className="h-full rounded-full bg-violet-400" style={{ width: `${pct}%` }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {message ? (
        <p
          role="status"
          className={`rounded-2xl px-4 py-2.5 text-sm font-bold ${message.ok ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200" : "bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200"}`}
        >
          {message.text}
        </p>
      ) : null}

      {/* Cửa hàng quà */}
      <div className="clay-card p-5 sm:p-6">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">🎁 Cửa hàng đổi quà</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Quà do bố mẹ chọn. Em bấm đổi, bố mẹ trao quà rồi bấm xác nhận là xong!
        </p>
        {sortedItems.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Bố mẹ chưa thêm món quà nào. Em nhắc bố mẹ vào Góc Phụ huynh nhé!</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sortedItems.map((item) => {
              const enough = state.balance >= item.price;
              const isGoal = state.goal === item.id;
              return (
                <div
                  key={item.id}
                  className={`relative flex flex-col rounded-3xl border-2 p-4 ${isGoal ? "border-amber-400 bg-amber-50/70 dark:bg-amber-950/20" : "border-slate-200 bg-white/60 dark:border-slate-700 dark:bg-slate-900/30"}`}
                >
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() =>
                      void act(item.id, "setGoal", { itemId: isGoal ? "" : item.id }, isGoal ? "Đã bỏ ghim." : `Đã ghim "${item.name}" vào hũ để dành!`)
                    }
                    aria-label={isGoal ? "Bỏ ghim khỏi hũ để dành" : "Ghim vào hũ để dành"}
                    className="absolute right-3 top-3 rounded-full p-1.5 text-slate-400 hover:bg-amber-100 hover:text-amber-700 dark:hover:bg-slate-800"
                  >
                    {isGoal ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                  </button>
                  <span className="text-4xl" aria-hidden="true">
                    {item.emoji}
                  </span>
                  <p className="mt-1 pr-6 text-base font-extrabold text-slate-900 dark:text-white">{item.name}</p>
                  <p className="text-xs font-bold text-slate-500">{item.kind === "spirit" ? "Quà tinh thần" : "Quà vật chất"}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <span className="text-lg font-extrabold text-amber-600 dark:text-amber-300">{item.price} 🪙</span>
                    <button
                      type="button"
                      disabled={!enough || busyId !== null}
                      onClick={() => {
                        if (window.confirm(`Đổi ${item.price} tiền vàng lấy "${item.name}"?`)) {
                          void act(item.id, "redeem", { itemId: item.id }, `Đã gửi yêu cầu "${item.name}" cho bố mẹ! 🎉`);
                        }
                      }}
                      className={`px-3 py-1.5 text-sm ${enough ? "clay-btn-gold" : "clay-btn-ghost cursor-not-allowed text-slate-400"}`}
                    >
                      {busyId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : enough ? "Đổi quà" : `Thiếu ${item.price - state.balance}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Quà đã đổi */}
        <div className="clay-card p-5">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">📦 Quà em đã đổi</h3>
          {state.redemptions.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Chưa có. Món quà đầu tiên đang chờ em!</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {[...state.redemptions].reverse().map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-xl">{r.emoji}</span>
                  <span className="flex-1 font-bold text-slate-800 dark:text-slate-100">
                    {r.name} <span className="text-xs text-slate-500">· {r.price} 🪙</span>
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${STATUS[r.status].cls}`}>
                    {STATUS[r.status].label}
                  </span>
                  {r.status === "pending" ? (
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => void act(r.id, "cancelRedeem", { id: r.id }, "Đã huỷ, tiền vàng đã về ví.")}
                      className="text-xs font-bold text-slate-500 underline hover:text-rose-600"
                    >
                      Huỷ
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Lịch sử tiền vàng + tỉ lệ */}
        <div className="clay-card p-5">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">📜 Nhật ký tiền vàng</h3>
          {state.entries.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Chưa có đồng vàng nào. Mở rương đầu tiên thôi!</p>
          ) : (
            <ul className="mt-2 max-h-56 space-y-1 overflow-y-auto text-sm">
              {[...state.entries].reverse().map((e) => (
                <li key={e.at} className="flex justify-between gap-2 text-slate-700 dark:text-slate-200">
                  <span>
                    {shortDate(e.date)} ·{" "}
                    {e.kind === "chest" ? "Rương Kho Báu" : e.kind === "bonus" ? e.note || "Bố mẹ thưởng" : e.note || "Thưởng"}
                  </span>
                  <span className={`font-extrabold ${e.coins >= 0 ? "text-amber-600 dark:text-amber-300" : "text-rose-600"}`}>
                    {e.coins > 0 ? "+" : ""}
                    {e.coins} 🪙
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[11px] font-semibold text-slate-500">
            Rương luôn có ít nhất 1 đồng. Tỉ lệ:{" "}
            {CHEST_ODDS.map(([c, p]) => `${c} đồng ${p}%`).join(" · ")}. Ba ngày liền chỉ được 1 đồng thì lần sau
            chắc chắn từ 3 đồng trở lên.
          </p>
        </div>
      </div>
    </div>
  );
};

/** Thẻ tiến độ Rương Gia Đình: mỗi bé một thanh, không xếp hạng — chỉ cùng nhau về đích */
const FamilyChestCard: React.FC<{ info: FamilyWeek; myId?: string; busy: boolean; onOpen: () => void }> = ({ info, myId, busy, onOpen }) => {
  const waiting = info.members.filter((m) => m.days < info.need);
  return (
    <div className="clay-card p-5 sm:p-6">
      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">👨‍👩‍👧 Rương Gia Đình</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Tuần này mỗi bạn trong nhà mở Rương Kho Báu ít nhất <strong>{info.need} ngày</strong> thì mỗi bạn nhận thêm{" "}
        <strong>+{info.coins} 🪙</strong>. Nhắc nhau cùng học nhé!
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {info.members.map((m) => {
          const done = m.days >= info.need;
          return (
            <li key={m.id} className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${done ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-slate-50 dark:bg-slate-800/60"}`}>
              <span className="text-2xl" aria-hidden="true">{m.avatar}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {m.name}
                  {m.id === myId ? " (em)" : ""}
                </p>
                <div className="mt-1 flex gap-1" aria-label={`${Math.min(m.days, info.need)} trên ${info.need} ngày`}>
                  {Array.from({ length: info.need }, (_, i) => (
                    <span key={i} className={`h-2.5 flex-1 rounded-full ${i < m.days ? "bg-emerald-400" : "bg-slate-200 dark:bg-slate-700"}`} />
                  ))}
                </div>
              </div>
              <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">{done ? "✅" : `${m.days}/${info.need}`}</span>
            </li>
          );
        })}
      </ul>
      {info.claimed ? (
        <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900">✅ Em đã nhận Rương Gia Đình tuần này. Tuần sau cả nhà cùng cố gắng tiếp nhé!</p>
      ) : info.ready ? (
        <button type="button" disabled={busy} onClick={onOpen} className="clay-btn-gold mt-3 px-5 py-2.5 text-sm">
          {busy ? "Đang mở…" : `Mở Rương Gia Đình (+${info.coins} 🪙)`}
        </button>
      ) : (
        <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
          Còn chờ: {waiting.map((m) => m.name).join(", ")}. Tuần mới bắt đầu từ thứ Hai.
        </p>
      )}
    </div>
  );
};

export default TreasurePanel;
