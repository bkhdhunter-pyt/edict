"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Loader2, Plus, Trash2, X } from "lucide-react";
import { findDeed } from "@/data/kindness";
import { findCard } from "@/data/cards";
import type { DeedRecord } from "@/lib/rewards";
import { familyApi, type FamilyMemberPublic, type FamilySession } from "@/lib/familyClient";
import {
  DEFAULT_SHOP_ITEMS,
  MAX_DAILY_MINUTES,
  type CoinEntry,
  type Redemption,
  type ShopItem,
  type StudyLimits,
} from "@/lib/rewards";

interface ChildWallet extends FamilyMemberPublic {
  balance: number;
  earned: number;
  entries: CoinEntry[];
  limits: StudyLimits;
}

interface ParentState {
  items: ShopItem[];
  redemptions: Redemption[];
  deeds?: DeedRecord[];
  treeLeaves?: number;
  surprisesOff?: boolean;
  children: ChildWallet[];
}

const input =
  "rounded-xl border-2 border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white";

function when(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Tiền vàng, cửa hàng quà và giờ học — cần Mã phụ huynh */
export const ParentRewardsSection: React.FC<{ session: FamilySession }> = ({ session }) => {
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [pin, setPin] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [pinInput2, setPinInput2] = useState("");
  const [state, setState] = useState<ParentState | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    familyApi<{ hasParentPin: boolean }>("walletState", { token: session.token })
      .then((r) => setHasPin(r.hasParentPin))
      .catch((e: unknown) => setMsg({ text: (e as Error).message, ok: false }));
  }, [session.token]);

  const call = useCallback(
    async <T,>(action: string, payload: Record<string, unknown> = {}, usePin = pin): Promise<T | null> => {
      setBusy(true);
      setMsg(null);
      try {
        return await familyApi<T>(action, { token: session.token, parentPin: usePin, ...payload });
      } catch (e) {
        setMsg({ text: (e as Error).message, ok: false });
        return null;
      } finally {
        setBusy(false);
      }
    },
    [pin, session.token]
  );

  const load = useCallback(
    async (usePin = pin) => {
      const res = await call<ParentState>("parentState", {}, usePin);
      if (res) {
        setState(res);
        setPin(usePin);
      }
      return Boolean(res);
    },
    [call, pin]
  );

  const createPin = async () => {
    if (!/^\d{4,6}$/.test(pinInput)) return setMsg({ text: "Mã phụ huynh gồm 4–6 chữ số.", ok: false });
    if (pinInput !== pinInput2) return setMsg({ text: "Hai lần nhập chưa khớp.", ok: false });
    const ok = await call("parentSetPin", { pin: pinInput });
    if (ok) {
      setHasPin(true);
      await load(pinInput);
      setPinInput("");
      setPinInput2("");
    }
  };

  if (hasPin === null) {
    return (
      <Section>
        <p className="inline-flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Đang tải…
        </p>
        {msg ? <p className="mt-2 text-sm font-bold text-rose-600">{msg.text}</p> : null}
      </Section>
    );
  }

  if (!state) {
    return (
      <Section>
        {hasPin ? (
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void load(pinInput).then((ok) => ok && setPinInput(""));
            }}
          >
            <label htmlFor="parent-pin" className="text-sm font-bold text-slate-700 dark:text-slate-200">
              Nhập Mã phụ huynh:
            </label>
            <input
              id="parent-pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className={`${input} w-28 text-center`}
            />
            <button type="submit" disabled={busy || !pinInput} className="clay-btn-primary px-4 py-2 text-sm">
              Mở
            </button>
          </form>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Tạo <strong>Mã phụ huynh</strong> (4–6 chữ số, khác mã PIN của các con) để duyệt đổi quà, thưởng tiền vàng và
              mở khoá giờ học. Con không biết mã này thì không tự duyệt quà được.
            </p>
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void createPin();
              }}
            >
              <input
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                placeholder="Mã mới"
                aria-label="Mã phụ huynh mới"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className={`${input} w-28 text-center`}
              />
              <input
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                placeholder="Nhập lại"
                aria-label="Nhập lại mã phụ huynh"
                value={pinInput2}
                onChange={(e) => setPinInput2(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className={`${input} w-28 text-center`}
              />
              <button type="submit" disabled={busy} className="clay-btn-primary px-4 py-2 text-sm">
                Tạo mã
              </button>
            </form>
          </div>
        )}
        {msg ? <p className={`mt-2 text-sm font-bold ${msg.ok ? "text-emerald-700" : "text-rose-600"}`}>{msg.text}</p> : null}
      </Section>
    );
  }

  const names = new Map(state.children.map((c) => [c.id, `${c.avatar} ${c.name}`]));
  const pending = state.redemptions.filter((r) => r.status === "pending");
  const history = state.redemptions.filter((r) => r.status !== "pending").slice(-15).reverse();
  const pendingDeeds = (state.deeds ?? []).filter((d) => d.status === "pending");

  return (
    <Section>
      {msg ? (
        <p className={`mb-3 rounded-xl px-3 py-2 text-sm font-bold ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
          {msg.text}
        </p>
      ) : null}

      {/* Yêu cầu đổi quà */}
      <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">Yêu cầu đổi quà ({pending.length})</h4>
      {pending.length === 0 ? (
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Không có yêu cầu nào đang chờ.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {pending.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-amber-50 p-3 text-sm dark:bg-amber-950/30">
              <span className="text-xl">{r.emoji}</span>
              <span className="flex-1 text-slate-800 dark:text-slate-100">
                <strong>{names.get(r.memberId) ?? "?"}</strong> muốn đổi <strong>{r.name}</strong> ({r.price} 🪙) ·{" "}
                <span className="text-xs text-slate-500">{when(r.createdAt)}</span>
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  if (await call("parentResolve", { id: r.id, approve: true })) {
                    await load();
                    setMsg({ text: `Đã trao "${r.name}". Nhớ khen con nhé!`, ok: true });
                  }
                }}
                className="clay-btn-primary inline-flex items-center gap-1 px-3 py-1.5 text-xs"
              >
                <Check className="h-3.5 w-3.5" /> Đã trao quà
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  if (window.confirm("Từ chối yêu cầu này? Tiền vàng sẽ trả lại ví của con.")) {
                    if (await call("parentResolve", { id: r.id, approve: false })) await load();
                  }
                }}
                className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
              >
                <X className="h-3.5 w-3.5" /> Từ chối
              </button>
            </li>
          ))}
        </ul>
      )}
      {history.length > 0 ? (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-bold text-slate-500">Lịch sử đổi quà</summary>
          <ul className="mt-1 space-y-0.5 text-slate-600 dark:text-slate-300">
            {history.map((r) => (
              <li key={r.id}>
                {when(r.resolvedAt ?? r.createdAt)} · {names.get(r.memberId) ?? "?"} · {r.emoji} {r.name} ({r.price} 🪙) —{" "}
                {r.status === "approved" ? "đã trao" : r.status === "rejected" ? "từ chối" : "con huỷ"}
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {/* Việc tốt chờ xác nhận */}
      <h4 className="mt-6 text-sm font-extrabold uppercase tracking-wider text-slate-500">
        💛 Việc tốt chờ xác nhận ({pendingDeeds.length}) · Cây Yêu Thương: {state.treeLeaves ?? 0} lá
      </h4>
      <p className="mt-1 text-xs text-slate-500">
        Xác nhận khi con thật sự đã làm: con được +1 🪙 và 1 mảnh Trái tim vàng (3 mảnh = 1 thẻ). Đừng quên khen con một câu nhé!
      </p>
      {pendingDeeds.length === 0 ? (
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Không có việc tốt nào đang chờ.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {pendingDeeds.map((d) => {
            const deed = findDeed(d.deedId);
            return (
              <li key={d.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-pink-50 p-3 text-sm dark:bg-pink-950/20">
                <span className="text-xl">{deed?.emoji ?? "💛"}</span>
                <span className="flex-1 text-slate-800 dark:text-slate-100">
                  <strong>{names.get(d.memberId) ?? "?"}</strong>: {deed?.vi ?? d.deedId} ·{" "}
                  <span className="text-xs text-slate-500">{when(d.createdAt)}</span>
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    const res = await call<{ card: string | null }>("parentResolveDeed", { id: d.id, approve: true });
                    if (res) {
                      await load();
                      const card = res.card ? findCard(res.card) : undefined;
                      setMsg({
                        text: card
                          ? `Đã xác nhận! Con ghép được thẻ Trái tim vàng "${card.nameVi}" ${card.emoji}`
                          : "Đã xác nhận việc tốt — thêm một chiếc lá cho Cây Yêu Thương 🍃",
                        ok: true,
                      });
                    }
                  }}
                  className="clay-btn-primary inline-flex items-center gap-1 px-3 py-1.5 text-xs"
                >
                  <Check className="h-3.5 w-3.5" /> Con đã làm thật
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (await call("parentResolveDeed", { id: d.id, approve: false })) await load();
                  }}
                  className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" /> Chưa đúng
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Bất ngờ nhỏ: vị khách lạ, lời chào ngày đặc biệt */}
      <h4 className="mt-6 text-sm font-extrabold uppercase tracking-wider text-slate-500">Bất ngờ nhỏ</h4>
      <label className="mt-2 flex items-start gap-2 rounded-2xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4"
          checked={!state.surprisesOff}
          disabled={busy}
          onChange={async (e) => {
            const on = e.target.checked;
            if (await call("parentSetSurprises", { on })) {
              setState({ ...state, surprisesOff: !on });
              setMsg({ text: on ? "Đã bật lại vị khách lạ và lời chào ngày đặc biệt." : "Đã tắt vị khách lạ và lời chào ngày đặc biệt.", ok: true });
            }
          }}
        />
        <span>
          <strong>Vị khách lạ & lời chào ngày đặc biệt</strong>
          <br />
          <span className="text-xs text-slate-500">
            Thỉnh thoảng một con vật ghé kể chuyện (+1 bụi sao), và Cáo Sao chào các ngày lễ. Tắt nếu con dễ bị phân tâm.
          </span>
        </span>
      </label>

      {/* Từng bé: ví + giờ học */}
      <h4 className="mt-6 text-sm font-extrabold uppercase tracking-wider text-slate-500">Ví tiền vàng & giờ học của từng con</h4>
      <div className="mt-2 grid gap-3 lg:grid-cols-2">
        {state.children.map((c) => (
          <ChildControls key={c.id} child={c} busy={busy} call={call} reload={() => load()} setMsg={setMsg} />
        ))}
      </div>

      {/* Cửa hàng */}
      <ShopEditor items={state.items} busy={busy} call={call} reload={() => load()} setMsg={setMsg} />

      <ChangePin call={call} onChanged={(p) => setPin(p)} setMsg={setMsg} busy={busy} />
    </Section>
  );
};

type CallFn = <T>(action: string, payload?: Record<string, unknown>, usePin?: string) => Promise<T | null>;
type SetMsg = (m: { text: string; ok: boolean } | null) => void;

const Section: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="rounded-3xl border-2 border-amber-200 bg-amber-50/40 p-4 dark:border-amber-800/50 dark:bg-amber-950/10">
    <h3 className="mb-3 text-lg font-extrabold text-slate-900 dark:text-white">🪙 Kho báu, quà tặng & giờ học</h3>
    {children}
  </div>
);

const ChildControls: React.FC<{
  child: ChildWallet;
  busy: boolean;
  call: CallFn;
  reload: () => Promise<boolean>;
  setMsg: SetMsg;
}> = ({ child, busy, call, reload, setMsg }) => {
  const [limits, setLimits] = useState<StudyLimits>(child.limits);
  const [bonus, setBonus] = useState("");
  const [note, setNote] = useState("");
  const set = (k: keyof StudyLimits, v: string) =>
    setLimits((l) => ({ ...l, [k]: k === "bedtimeStart" || k === "bedtimeEnd" ? v : Number(v) }));

  return (
    <div className="rounded-2xl border-2 border-slate-200 bg-white/70 p-3 dark:border-slate-700 dark:bg-slate-900/40">
      <p className="font-extrabold text-slate-900 dark:text-white">
        {child.avatar} {child.name}{" "}
        <span className="text-sm font-bold text-amber-600 dark:text-amber-300">· {child.balance} 🪙 trong ví</span>
        <span className="text-xs font-semibold text-slate-500"> (đã tích luỹ {child.earned})</span>
      </p>

      <form
        className="mt-2 flex flex-wrap items-center gap-1.5"
        onSubmit={async (e) => {
          e.preventDefault();
          const coins = Number(bonus);
          if (await call("parentBonus", { memberId: child.id, coins, note })) {
            setBonus("");
            setNote("");
            await reload();
            setMsg({ text: `Đã ${coins > 0 ? "thưởng" : "điều chỉnh"} ${coins} tiền vàng cho ${child.name}.`, ok: true });
          }
        }}
      >
        <input
          aria-label="Số tiền vàng thưởng"
          placeholder="+5"
          inputMode="numeric"
          value={bonus}
          onChange={(e) => setBonus(e.target.value.replace(/[^\d-]/g, "").slice(0, 4))}
          className={`${input} w-16 text-center`}
        />
        <input
          aria-label="Lý do"
          placeholder="Lý do (vd: giúp mẹ rửa bát)"
          value={note}
          maxLength={60}
          onChange={(e) => setNote(e.target.value)}
          className={`${input} min-w-0 flex-1`}
        />
        <button type="submit" disabled={busy || !bonus || bonus === "-"} className="clay-btn-gold px-3 py-1.5 text-xs">
          Thưởng
        </button>
      </form>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
        <label className="flex flex-col gap-1">
          Học liên tục tối đa (phút)
          <input type="number" min={15} max={90} value={limits.sessionMinutes} onChange={(e) => set("sessionMinutes", e.target.value)} className={input} />
        </label>
        <label className="flex flex-col gap-1">
          Nghỉ giải lao (phút)
          <input type="number" min={5} max={30} value={limits.breakMinutes} onChange={(e) => set("breakMinutes", e.target.value)} className={input} />
        </label>
        <label className="flex flex-col gap-1">
          Tối đa mỗi ngày (phút, ≤ {MAX_DAILY_MINUTES})
          <input type="number" min={15} max={MAX_DAILY_MINUTES} step={15} value={limits.dailyMinutes} onChange={(e) => set("dailyMinutes", e.target.value)} className={input} />
        </label>
        <div className="col-span-2 flex flex-col gap-1">
          Giờ ngủ (khoá app)
          <span className="flex items-center gap-1">
            <input type="time" aria-label="Từ giờ" value={limits.bedtimeStart} onChange={(e) => set("bedtimeStart", e.target.value)} className={`${input} min-w-0 flex-1`} />
            –
            <input type="time" aria-label="Đến giờ" value={limits.bedtimeEnd} onChange={(e) => set("bedtimeEnd", e.target.value)} className={`${input} min-w-0 flex-1`} />
          </span>
        </div>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          const res = await call<{ limits: StudyLimits }>("parentSaveLimits", { memberId: child.id, limits });
          if (res) {
            setLimits(res.limits);
            setMsg({ text: `Đã lưu giờ học của ${child.name}. Máy của con cập nhật khi mở lại app.`, ok: true });
          }
        }}
        className="clay-btn-primary mt-2 px-3 py-1.5 text-xs"
      >
        Lưu giờ học
      </button>
    </div>
  );
};

const ShopEditor: React.FC<{
  items: ShopItem[];
  busy: boolean;
  call: CallFn;
  reload: () => Promise<boolean>;
  setMsg: SetMsg;
}> = ({ items: initial, busy, call, reload, setMsg }) => {
  const [items, setItems] = useState<ShopItem[]>(initial);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    setItems(initial);
    setDirty(false);
  }, [initial]);

  const update = (i: number, patch: Partial<ShopItem>) => {
    setItems((list) => list.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
    setDirty(true);
  };

  return (
    <div className="mt-6">
      <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">Cửa hàng quà của gia đình</h4>
      <p className="text-xs text-slate-500">
        Học đều mỗi ngày, mỗi con nhận khoảng 75 tiền vàng/tháng (trung bình 2,5 đồng/ngày). Bố mẹ đặt giá theo đó nhé.
      </p>
      <div className="mt-2 space-y-1.5">
        {items.map((it, i) => (
          <div key={it.id} className={`flex flex-wrap items-center gap-1.5 ${it.active ? "" : "opacity-50"}`}>
            <input aria-label="Biểu tượng" value={it.emoji} onChange={(e) => update(i, { emoji: e.target.value })} className={`${input} w-12 text-center`} />
            <input aria-label="Tên quà" value={it.name} maxLength={48} onChange={(e) => update(i, { name: e.target.value })} className={`${input} min-w-0 flex-1`} />
            <input
              aria-label="Giá"
              type="number"
              min={1}
              max={9999}
              value={it.price}
              onChange={(e) => update(i, { price: Number(e.target.value) })}
              className={`${input} w-20 text-center`}
            />
            <select aria-label="Loại quà" value={it.kind} onChange={(e) => update(i, { kind: e.target.value as ShopItem["kind"] })} className={input}>
              <option value="spirit">Tinh thần</option>
              <option value="gift">Vật chất</option>
            </select>
            <label className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={it.active} onChange={(e) => update(i, { active: e.target.checked })} /> Hiện
            </label>
            <button
              type="button"
              aria-label="Xoá món quà"
              onClick={() => {
                setItems((list) => list.filter((_, idx) => idx !== i));
                setDirty(true);
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setItems((list) => [...list, { id: `n${Date.now().toString(36)}`, emoji: "🎁", name: "Món quà mới", price: 30, kind: "gift", active: true }]);
            setDirty(true);
          }}
          className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
        >
          <Plus className="h-3.5 w-3.5" /> Thêm quà
        </button>
        <button
          type="button"
          onClick={() => {
            const have = new Set(items.map((i) => i.id));
            setItems((list) => [...list, ...DEFAULT_SHOP_ITEMS.filter((d) => !have.has(d.id)).map((d) => ({ ...d }))]);
            setDirty(true);
          }}
          className="clay-btn-ghost px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
        >
          Thêm quà gợi ý
        </button>
        <button
          type="button"
          disabled={busy || !dirty}
          onClick={async () => {
            if (await call("parentSaveItems", { items })) {
              await reload();
              setMsg({ text: "Đã lưu cửa hàng quà.", ok: true });
            }
          }}
          className="clay-btn-primary px-4 py-1.5 text-xs"
        >
          Lưu cửa hàng
        </button>
      </div>
    </div>
  );
};

const ChangePin: React.FC<{ call: CallFn; onChanged: (pin: string) => void; setMsg: SetMsg; busy: boolean }> = ({
  call,
  onChanged,
  setMsg,
  busy,
}) => {
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  return (
    <details className="mt-6 text-sm">
      <summary className="cursor-pointer font-bold text-slate-500">Đổi Mã phụ huynh</summary>
      <form
        className="mt-2 flex flex-wrap items-center gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await call("parentSetPin", { oldPin, pin: newPin })) {
            onChanged(newPin);
            setOldPin("");
            setNewPin("");
            setMsg({ text: "Đã đổi Mã phụ huynh.", ok: true });
          }
        }}
      >
        <input type="password" inputMode="numeric" autoComplete="off" placeholder="Mã cũ" aria-label="Mã cũ" value={oldPin} onChange={(e) => setOldPin(e.target.value.replace(/\D/g, "").slice(0, 6))} className={`${input} w-24 text-center`} />
        <input type="password" inputMode="numeric" autoComplete="new-password" placeholder="Mã mới" aria-label="Mã mới" value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))} className={`${input} w-24 text-center`} />
        <button type="submit" disabled={busy || !oldPin || !newPin} className="clay-btn-ghost px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200">
          Đổi mã
        </button>
      </form>
    </details>
  );
};

export default ParentRewardsSection;
