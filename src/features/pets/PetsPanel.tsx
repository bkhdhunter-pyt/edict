"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Pencil, Volume2 } from "lucide-react";
import { familyApi, type FamilySession } from "@/lib/familyClient";
import {
  ELEMENT_INFO,
  ELEMENT_ROLE_VI,
  PET_LINES,
  RARITY_VI,
  STAGE_VI,
  findPetLine,
  type PetElement,
  type PetLine,
} from "@/data/companions";
import {
  CHALLENGE_INFO,
  CRYSTAL_DUST_COST,
  EVOLVE_ENERGY,
  canEvolve,
  clientMetrics,
  emitPetsChanged,
  evolveNeed,
  shownStage,
  taskProgress,
  type Companion,
  type PetState,
} from "@/lib/pets";
import type { LearnerProgress } from "@/types/app";
import { CARE_STEPS, GEAR_EVERY, ROBOT_CARE_ENERGY, type CareStep, type LogicPuzzle, type RobotCare } from "@/lib/robotCare";
import { playUiTone, speakEnglishText } from "@/lib/sound";
import { CompanionSprite, EggSprite, type PetMood } from "./CompanionSprite";
import { PetCeremony } from "./PetCeremony";
import { PetShop, backgroundClass } from "./PetShop";
import type { GemEntry } from "@/data/petShop";
import { getTodayIso } from "@/lib/storage";
import { PetProfileCard, useAttackCombo } from "./PetProfileCard";

interface View {
  pets: PetState;
  /** Bảo dưỡng hôm nay của các bạn rô-bốt hệ Kim */
  robots?: Record<string, { care: RobotCare; puzzle: Omit<LogicPuzzle, "answer"> }>;
  studyDays: number;
  stardust: number;
  gems?: number;
  gemLog?: GemEntry[];
  /** Tiền vàng hiện có (máy chủ gửi kèm khi lưu) */
  coins?: number;
}

function petName(c: Companion, line: PetLine): string {
  return c.nickname || line.stages[shownStage(c)][0];
}

export const PetsPanel: React.FC<{
  session: FamilySession | null;
  progress: LearnerProgress;
  soundEnabled: boolean;
  onRequireLogin: () => void;
}> = ({ session, progress, soundEnabled, onRequireLogin }) => {
  const [view, setView] = useState<View | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [ceremony, setCeremony] = useState<{ kind: "hatch" | "evolve"; line: PetLine; stage: 0 | 1 | 2; id?: string } | null>(null);
  const [coins, setCoins] = useState<number | null>(null);
  const [petMood, setPetMood] = useState<PetMood>("idle");
  const [profile, setProfile] = useState<{ line: PetLine; stage: 0 | 1 | 2; nickname?: string } | null>(null);
  /** Vừa tặng pha lê xong và bạn ấy đủ điều kiện: hỏi bé dùng ngay hay giữ */
  const [evolveAsk, setEvolveAsk] = useState<string | null>(null);
  const combo = useAttackCombo(soundEnabled);

  const call = useCallback(
    async <T extends View>(action: string, payload: Record<string, unknown> = {}): Promise<T | null> => {
      if (!session) return null;
      setBusy(true);
      setMsg(null);
      try {
        const res = await familyApi<T>(action, { token: session.token, ...payload });
        setView((prev) => ({ ...res, gems: res.gems ?? prev?.gems, gemLog: res.gemLog ?? prev?.gemLog }));
        if (typeof res.coins === "number") setCoins(res.coins);
        return res;
      } catch (e) {
        setMsg({ text: (e as Error).message, ok: false });
        return null;
      } finally {
        setBusy(false);
      }
    },
    [session]
  );

  useEffect(() => {
    void call("petState");
    // Số tiền vàng hiện có (petState không kèm) — lấy từ ví
    if (session) {
      familyApi<{ balance?: number }>("walletState", { token: session.token })
        .then((w) => {
          if (typeof w.balance === "number") setCoins(w.balance);
        })
        .catch(() => undefined);
    }
  }, [call, session]);

  const metrics = useMemo(() => ({ ...clientMetrics(progress), studyDays: view?.studyDays ?? 0 }), [progress, view?.studyDays]);

  if (!session) {
    return (
      <div className="clay-card p-6 text-center">
        <p className="text-5xl" aria-hidden="true">🥚</p>
        <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">Bạn Đồng Hành</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">
          Đăng nhập gia đình để nhận quả trứng đầu tiên. Học đều 10 ngày, trứng sẽ nở ra một người bạn nhỏ đi học cùng em!
        </p>
        <button type="button" onClick={onRequireLogin} className="clay-btn-primary mt-4 px-5 py-2.5 text-sm">
          Đăng nhập
        </button>
      </div>
    );
  }
  if (!view) {
    return (
      <div className="clay-card flex justify-center p-10">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  const { pets, studyDays } = view;
  const active = pets.companions.find((c) => c.id === pets.activeId) ?? pets.companions[0];
  const activeLine = active ? findPetLine(active.line) : undefined;

  const hatch = async (eggId: string) => {
    const res = await call<View & { hatched: Companion }>("petHatch", { eggId });
    if (res?.hatched) {
      const line = findPetLine(res.hatched.line);
      if (line) setCeremony({ kind: "hatch", line, stage: 0, id: res.hatched.id });
      emitPetsChanged();
    }
  };

  const evolve = async (c: Companion) => {
    setEvolveAsk(null);
    const res = await call<View & { evolved: Companion }>("petEvolve", { id: c.id });
    if (res?.evolved) {
      const line = findPetLine(res.evolved.line);
      if (line) setCeremony({ kind: "evolve", line, stage: res.evolved.stage });
      emitPetsChanged();
    }
  };

  const giveCrystal = async (c: Companion) => {
    const res = await call<View & { given?: { id: string; element: PetElement } }>("petGiveCrystal", { id: c.id });
    if (!res?.given) return;
    const updated = res.pets.companions.find((x) => x.id === c.id);
    const line = findPetLine(c.line);
    if (!updated || !line) return;
    playUiTone("xp", soundEnabled);
    if (canEvolve(updated, res.pets.crystals, line.element)) {
      setEvolveAsk(updated.id);
    } else {
      setMsg({ text: `💎 Đã cất 1 ${ELEMENT_INFO[line.element].crystalVi} vào túi cho ${petName(updated, line)}. Khi đủ năng lượng, em chọn tiến hoá lúc nào cũng được!`, ok: true });
    }
  };
  const askCompanion = evolveAsk ? pets.companions.find((c) => c.id === evolveAsk) : undefined;
  const askLine = askCompanion ? findPetLine(askCompanion.line) : undefined;
  const gifts = pets.giftCrystals ?? 0;

  const seen = new Map<string, number>();
  for (const c of pets.companions) seen.set(c.line, Math.max(seen.get(c.line) ?? -1, c.stage));
  const formsSeen = [...seen.values()].reduce((s, st) => s + st + 1, 0);

  return (
    <div className="space-y-5">
      {/* Bạn đang đi cùng */}
      <div className="clay-card overflow-hidden">
        <div className="grid gap-4 p-5 sm:p-6 md:grid-cols-[auto_1fr]">
          <div className={`flex flex-col items-center justify-center rounded-3xl p-4 ${backgroundClass(pets) ?? "bg-gradient-to-b from-sky-50 to-emerald-50 dark:from-slate-800 dark:to-slate-900"}`}>
            {active && activeLine ? (
              <button
                type="button"
                aria-label={`Vuốt ve ${petName(active, activeLine)}`}
                onClick={() => {
                  setPetMood("love");
                  playUiTone("xp", soundEnabled);
                  window.setTimeout(() => setPetMood("idle"), 2200);
                }}
              >
                <CompanionSprite
                  key={combo.mood !== "idle" ? `c-${combo.mood}` : petMood}
                  line={activeLine}
                  stage={shownStage(active)}
                  mood={combo.mood !== "idle" ? combo.mood : petMood}
                  size={190}
                  gear={pets.gear?.[active.id]}
                />
              </button>
            ) : pets.eggs[0] ? (
              <EggSprite progress={(studyDays - pets.eggs[0].startDays) / pets.eggs[0].needDays} size={170} />
            ) : null}
            {active && activeLine ? (
              <>
                <p className="mt-1 text-[11px] font-bold text-slate-400">Bấm để vuốt ve 💕</p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={() => combo.play(activeLine)} className="clay-btn-primary px-3 py-1.5 text-xs">
                    ⚔️ Ra đòn
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfile({ line: activeLine, stage: shownStage(active), nickname: active.nickname })}
                    className="clay-btn-ghost px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
                  >
                    📋 Hồ sơ
                  </button>
                </div>
              </>
            ) : null}
          </div>

          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">🐾 Bạn Đồng Hành</h2>
            {active && activeLine ? (
              <ActiveInfo
                c={active}
                line={activeLine}
                crystals={pets.crystals[activeLine.element] ?? 0}
                busy={busy}
                onEvolve={() => void evolve(active)}
                onShowStage={(stage) => void call("petShowStage", { id: active.id, stage }).then(() => emitPetsChanged())}
                onRename={(nickname) => void call("petRename", { id: active.id, nickname }).then(() => emitPetsChanged())}
              />
            ) : (
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Em đã nhận được <strong>quả trứng đầu tiên</strong>! Mỗi ngày em hoàn thành nhiệm vụ và mở Rương Kho Báu là một
                ngày học. Đủ 10 ngày, trứng sẽ nở ra một bạn đồng hành ngẫu nhiên trong {PET_LINES.length} loài.
              </p>
            )}
            {active && activeLine?.element === "metal" && view.robots?.[active.id] ? (
              <RobotCarePanel
                name={petName(active, activeLine)}
                data={view.robots[active.id]}
                busy={busy}
                soundEnabled={soundEnabled}
                onStep={async (step) => {
                  const res = await call<View & { reward?: { energy: number; gear: boolean } }>("petRobotCare", { id: active.id, step });
                  if (res) {
                    setPetMood("happy");
                    window.setTimeout(() => setPetMood("idle"), 1600);
                    if (res.reward) {
                      setMsg({ text: `🔧 Bảo dưỡng xong! +${res.reward.energy} năng lượng${res.reward.gear ? " và 1 Bánh Răng Bạc ⚙️" : ""}.`, ok: true });
                      emitPetsChanged();
                    }
                  }
                }}
                onAnswer={async (choice) => {
                  const res = await call<View & { correct?: boolean; reward?: { energy: number; gear: boolean } }>("petRobotPuzzle", { id: active.id, choice });
                  if (!res) return;
                  if (res.correct) {
                    playUiTone("xp", soundEnabled);
                    setPetMood("excited");
                    window.setTimeout(() => setPetMood("idle"), 1800);
                    setMsg({
                      text: res.reward
                        ? `🧠 Đúng rồi! Bảo dưỡng xong: +${res.reward.energy} năng lượng${res.reward.gear ? " và 1 Bánh Răng Bạc ⚙️" : ""}.`
                        : "🧠 Đúng rồi! Em làm nốt các bước chăm sóc nhé.",
                      ok: true,
                    });
                    if (res.reward) emitPetsChanged();
                  } else {
                    setPetMood("dizzy");
                    window.setTimeout(() => setPetMood("idle"), 1600);
                    setMsg({ text: "Chưa đúng — em nhìn kỹ quy luật rồi thử lại nhé!", ok: false });
                  }
                }}
              />
            ) : null}
            {msg ? (
              <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-sm font-bold ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
                {msg.text}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Vừa tặng pha lê: dùng ngay hay giữ */}
      {askCompanion && askLine ? (
        <div role="dialog" aria-label="Tiến hoá ngay hay giữ" className="clay-card flex flex-wrap items-center gap-4 border-violet-300 bg-violet-50/80 p-5 dark:bg-violet-950/30">
          <CompanionSprite line={askLine} stage={shownStage(askCompanion)} mood="excited" size={90} />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-extrabold text-violet-900 dark:text-violet-100">
              ✨ {petName(askCompanion, askLine)} đã đủ để tiến hoá thành {askLine.stages[askCompanion.stage + 1]?.[0]}!
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Em muốn dùng pha lê ngay, hay cất trong túi để giữ bạn ấy ở dạng {STAGE_VI[askCompanion.stage].toLowerCase()} thêm một thời gian? Lúc nào đổi ý cũng được.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => void evolve(askCompanion)} className="clay-btn-gold px-4 py-2 text-sm">
                Tiến hoá ngay ✨
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setEvolveAsk(null);
                  setMsg({ text: `🎒 Pha lê đã cất trong túi. ${petName(askCompanion, askLine)} vẫn ở dạng em thích nhé!`, ok: true });
                }}
                className="clay-btn-ghost px-4 py-2 text-sm text-slate-700 dark:text-slate-200"
              >
                Giữ lại để sau 🎒
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Pha lê Cầu Vồng chờ chọn bạn nhận */}
      {gifts > 0 ? (
        <div className="clay-card p-5">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">🌈 Em có {gifts} Pha lê Cầu Vồng</h3>
          <p className="text-xs text-slate-500">
            {pets.companions.length > 1
              ? "Chọn bạn đồng hành nhận pha lê: pha lê sẽ đổi màu thành đúng hệ của bạn ấy và được cất trong túi. Em dùng để tiến hoá ngay hoặc giữ lại tuỳ em."
              : pets.companions.length === 1
                ? "Tặng cho bạn đồng hành để pha lê đổi thành đúng hệ của bạn ấy, hoặc cứ để đây — sau này có thêm bạn mới, em chọn tặng bạn khác cũng được."
                : "Pha lê được cất giữ cẩn thận. Khi trứng nở, em tặng cho bạn đồng hành đầu tiên nhé!"}
          </p>
          {pets.companions.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {pets.companions.map((c) => {
                const line = findPetLine(c.line);
                if (!line) return null;
                const need = evolveNeed(c.stage);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={busy}
                    onClick={() => void giveCrystal(c)}
                    className="flex flex-col items-center rounded-2xl border-2 border-transparent bg-slate-50 p-2 text-center hover:border-violet-300 dark:bg-slate-800/60"
                  >
                    <CompanionSprite line={line} stage={shownStage(c)} size={64} animate={false} />
                    <span className="w-full truncate text-xs font-extrabold text-slate-800 dark:text-slate-100">{petName(c, line)}</span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {ELEMENT_INFO[line.element].emoji} {pets.crystals[line.element] ?? 0}
                      {need ? `/${need.crystals} pha lê` : " · đã trưởng thành"}
                    </span>
                    <span className="mt-1 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-extrabold text-violet-800">Tặng 🌈</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Trứng */}
      {pets.eggs.length > 0 ? (
        <div className="clay-card p-5">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">🥚 Trứng đang ấp</h3>
          <div className="mt-3 flex flex-wrap gap-4">
            {pets.eggs.map((egg) => {
              const done = Math.max(0, studyDays - egg.startDays);
              const ready = done >= egg.needDays;
              return (
                <div key={egg.id} className="flex w-48 flex-col items-center rounded-3xl bg-amber-50 p-3 text-center dark:bg-amber-950/20">
                  <EggSprite progress={done / egg.needDays} size={110} color={egg.source === "first" ? "#fde68a" : "#bfdbfe"} />
                  <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    {ready ? "Trứng sắp nở!" : `${Math.min(done, egg.needDays)}/${egg.needDays} ngày học`}
                  </p>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-amber-100">
                    <div className="h-full bg-amber-400" style={{ width: `${Math.min(100, (done / egg.needDays) * 100)}%` }} />
                  </div>
                  {ready ? (
                    <button type="button" disabled={busy} onClick={() => void hatch(egg.id)} className="clay-btn-gold mt-2 px-4 py-2 text-sm">
                      Nở trứng! 🐣
                    </button>
                  ) : (
                    <p className="mt-1 text-[11px] text-slate-500">Mở Rương Kho Báu mỗi ngày để ấp trứng</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Thử thách nhận trứng mới */}
      {pets.companions.length > 0 && pets.eggs.length === 0 ? (
        <div className="clay-card p-5">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">🏆 10 thử thách nhận trứng mới</h3>
          {!pets.challenge ? (
            <>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Muốn có thêm bạn đồng hành? Hãy vượt qua 10 thử thách học tập. Xong hết, em nhận 1 quả trứng mới (nở sau 3 ngày học).
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => void call("petStartChallenge", { metrics: clientMetrics(progress) })}
                className="clay-btn-primary mt-3 px-4 py-2 text-sm"
              >
                Nhận 10 thử thách
              </button>
            </>
          ) : (
            <>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {pets.challenge.tasks.map((t) => {
                  const done = taskProgress(t, metrics);
                  const ok = done >= t.target;
                  return (
                    <li key={t.type} className={`rounded-2xl p-3 ${ok ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-slate-50 dark:bg-slate-800/60"}`}>
                      <p className="flex items-center justify-between gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                        <span>
                          {CHALLENGE_INFO[t.type].emoji} {CHALLENGE_INFO[t.type].label(t.target)}
                        </span>
                        <span className={ok ? "text-emerald-600" : "text-slate-500"}>{ok ? "✓" : `${done}/${t.target}`}</span>
                      </p>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                        <div className="h-full bg-emerald-400" style={{ width: `${(done / t.target) * 100}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
              {(() => {
                const left = pets.challenge.tasks.filter((t) => taskProgress(t, metrics) < t.target).length;
                return (
                  <button
                    type="button"
                    disabled={busy || left > 0}
                    onClick={async () => {
                      const res = await call<View & { egg?: boolean }>("petClaimChallenge", { metrics: clientMetrics(progress) });
                      if (res?.egg) {
                        setMsg({ text: "Xuất sắc! Em nhận được 1 quả trứng mới 🥚 — học thêm 3 ngày nữa là nở!", ok: true });
                        playUiTone("correct", soundEnabled);
                        emitPetsChanged();
                      }
                    }}
                    className={`mt-3 px-4 py-2 text-sm ${left > 0 ? "clay-btn-ghost text-slate-500" : "clay-btn-gold"}`}
                  >
                    {left > 0 ? `Còn ${left} thử thách` : "Nhận trứng mới! 🥚"}
                  </button>
                );
              })()}
            </>
          )}
        </div>
      ) : null}

      {/* Các bạn của em */}
      {pets.companions.length > 0 ? (
        <div className="clay-card p-5">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">🏡 Các bạn của em ({pets.companions.length})</h3>
          <p className="text-xs text-slate-500">Chọn một bạn đi cùng: bạn đó nhận năng lượng mỗi ngày em học và hiện ở góc màn hình.</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {pets.companions.map((c) => {
              const line = findPetLine(c.line);
              if (!line) return null;
              const isActive = c.id === active?.id;
              return (
                <div
                  key={c.id}
                  className={`flex flex-col items-center rounded-3xl border-2 p-2 ${isActive ? "border-sky-400 bg-sky-50 dark:bg-sky-950/30" : "border-transparent bg-slate-50 hover:border-sky-200 dark:bg-slate-800/60"}`}
                >
                  <button
                    type="button"
                    disabled={busy || isActive}
                    onClick={() => void call("petSetActive", { id: c.id }).then(() => emitPetsChanged())}
                    className="flex flex-col items-center"
                    aria-label={isActive ? `${petName(c, line)} đang đi cùng` : `Chọn ${petName(c, line)} đi cùng`}
                  >
                    <CompanionSprite line={line} stage={shownStage(c)} size={90} mood={isActive ? "happy" : "idle"} animate={isActive} gear={pets.gear?.[c.id]} />
                    <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{petName(c, line)}</span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {ELEMENT_INFO[line.element].emoji} {STAGE_VI[c.stage]}
                    </span>
                    {isActive ? <span className="text-[11px] font-extrabold text-sky-600">Đang đi cùng</span> : null}
                  </button>
                  {canEvolve(c, pets.crystals, line.element) ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setEvolveAsk(c.id)}
                      className="mt-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold text-amber-900 hover:bg-amber-200"
                    >
                      ✨ Đủ để tiến hoá
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setProfile({ line, stage: shownStage(c), nickname: c.nickname })}
                    className="mt-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold text-violet-700 hover:bg-violet-100 dark:text-violet-300"
                  >
                    📋 Hồ sơ
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Cửa hàng: tiêu Ngọc */}
      <PetShop
        pets={pets}
        gems={view.gems ?? 0}
        coins={coins}
        stardust={view.stardust}
        gemLog={view.gemLog ?? []}
        busy={busy}
        today={getTodayIso()}
        onBuy={(item, id) =>
          void call<View & { bought?: string }>("petShopBuy", { item, id }).then((res) => {
            if (!res?.bought) return;
            playUiTone("xp", soundEnabled);
            setMsg({ text: "🛍️ Mua thành công!", ok: true });
            emitPetsChanged();
          })
        }
        onEquip={(id, slot, item) => void call("petEquip", { id, slot, item }).then(() => emitPetsChanged())}
        onBackground={(item) => void call("petSetBackground", { item }).then(() => emitPetsChanged())}
      />

      {/* Pha lê tiến hoá */}
      <div className="clay-card p-5">
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">💎 Pha lê tiến hoá</h3>
        <p className="text-xs text-slate-500">
          Mỗi Rương Tuần tặng 1 Pha lê Cầu Vồng — em chọn bạn nhận. Pha lê cất trong túi, em dùng tiến hoá lúc nào tuỳ em. Rô-bốt hệ Kim còn nhận Bánh Răng Bạc khi được bảo dưỡng đều. Có thể đổi {CRYSTAL_DUST_COST} bụi sao lấy 1 pha lê (đang có ✨ {view.stardust}).
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(ELEMENT_INFO) as PetElement[]).map((el) => (
            <div key={el} title={`Hệ ${ELEMENT_INFO[el].vi}: ${ELEMENT_ROLE_VI[el]}`} className="flex items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
              <span className="text-xl" aria-hidden="true">{ELEMENT_INFO[el].emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold leading-tight text-slate-800 dark:text-slate-100">{ELEMENT_INFO[el].crystalVi}</p>
                <p className="text-xs text-slate-500">× {pets.crystals[el] ?? 0}</p>
              </div>
              <button
                type="button"
                disabled={busy || view.stardust < CRYSTAL_DUST_COST}
                onClick={() => void call("petBuyCrystal", { element: el })}
                title={`Đổi ${CRYSTAL_DUST_COST} bụi sao`}
                className="rounded-lg px-1.5 py-1 text-[11px] font-extrabold text-violet-700 hover:bg-violet-100 disabled:opacity-40"
              >
                +✨
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Sổ tay */}
      <div className="clay-card p-5">
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
          📖 Sổ tay Bạn Đồng Hành · {formsSeen}/{PET_LINES.length * 3}
        </h3>
        <p className="text-xs text-slate-500">Mỗi loài có 3 dạng. Gặp được dạng nào, sổ tay mở dạng đó — bấm vào để xem hồ sơ và tuyệt chiêu.</p>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
          {PET_LINES.flatMap((line) =>
            ([0, 1, 2] as const).map((st) => {
              const known = (seen.get(line.id) ?? -1) >= st;
              return (
                <button
                  key={`${line.id}-${st}`}
                  type="button"
                  disabled={!known}
                  onClick={() => setProfile({ line, stage: st })}
                  className="flex flex-col items-center rounded-2xl bg-slate-50 p-1 text-center enabled:hover:bg-sky-50 dark:bg-slate-800/60"
                  title={known ? `${line.stages[st][0]} · ${line.stages[st][1]} — bấm để xem hồ sơ` : "Chưa gặp"}
                >
                  <CompanionSprite line={line} stage={st} size={64} silhouette={!known} animate={false} />
                  <span className="w-full truncate text-[10px] font-bold text-slate-600 dark:text-slate-300">{known ? line.stages[st][1] : "???"}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      <details className="clay-card p-5 text-sm text-slate-600 dark:text-slate-300">
        <summary className="cursor-pointer font-extrabold text-slate-800 dark:text-slate-100">Luật chơi Bạn Đồng Hành</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Trứng đầu tiên nở sau 10 ngày học (mỗi ngày mở Rương Kho Báu là 1 ngày học).</li>
          <li>Bạn đang đi cùng nhận +1 năng lượng mỗi ngày học, +2 khi mở Rương Tuần, +1 khi bố mẹ xác nhận một việc tốt.</li>
          <li>
            Tiến hoá lần 1 cần {EVOLVE_ENERGY[0]} năng lượng + 1 pha lê cùng hệ; lần 2 cần {EVOLVE_ENERGY[1]} năng lượng + 2 pha lê.
          </li>
          <li>Pha lê không tự dùng: bé thích bạn mình ở dạng nhỏ thì cứ giữ pha lê trong túi. Đã tiến hoá rồi vẫn chọn lại được dạng cũ để hiển thị.</li>
          <li>Từ bạn thứ hai: vượt qua 10 thử thách học tập để nhận trứng mới (nở sau 3 ngày học).</li>
          <li>Tỉ lệ nở: Thường gặp 70% · Hiếm 25% · Siêu hiếm 5%. Trứng ưu tiên loài em chưa có.</li>
          <li>Có 10 hệ. Năm hệ Kim – Lá (Mộc) – Nước (Thuỷ) – Lửa (Hoả) – Đất (Thổ) khắc nhau theo vòng Ngũ hành; xem hồ sơ để biết bạn mình có lợi thế trước hệ nào.</li>
          <li>Khi em vào Đấu Trường, bạn đồng hành vào thế thủ: em trả lời đúng là bạn ấy tung chiêu!</li>
          <li>Bạn đồng hành không bao giờ đói, ốm hay bỏ đi — nghỉ học vài hôm cũng không sao cả.</li>
        </ul>
      </details>

      {profile ? (
        <PetProfileCard
          line={profile.line}
          stage={profile.stage}
          maxSeenStage={seen.get(profile.line.id) ?? profile.stage}
          nickname={profile.nickname}
          soundEnabled={soundEnabled}
          onClose={() => setProfile(null)}
        />
      ) : null}

      {ceremony ? (
        <PetCeremony
          kind={ceremony.kind}
          line={ceremony.line}
          toStage={ceremony.stage}
          soundEnabled={soundEnabled}
          onClose={() => setCeremony(null)}
          onName={
            ceremony.kind === "hatch" && ceremony.id
              ? (nickname) => {
                  const id = ceremony.id;
                  setCeremony(null);
                  if (nickname) void call("petRename", { id, nickname }).then(() => emitPetsChanged());
                }
              : undefined
          }
        />
      ) : null}
    </div>
  );
};

const ActiveInfo: React.FC<{
  c: Companion;
  line: PetLine;
  crystals: number;
  busy: boolean;
  onEvolve: () => void;
  onShowStage: (stage: 0 | 1 | 2) => void;
  onRename: (name: string) => void;
}> = ({ c, line, crystals, busy, onEvolve, onShowStage, onRename }) => {
  const need = evolveNeed(c.stage);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(c.nickname ?? "");
  const shown = shownStage(c);
  const [vi, en] = line.stages[shown];
  const ready = need ? c.energy >= need.energy && crystals >= need.crystals : false;
  return (
    <div className="mt-2 space-y-3">
      <div>
        {editing ? (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onRename(name);
              setEditing(false);
            }}
          >
            <label htmlFor="pet-nick" className="sr-only">Tên riêng</label>
            <input id="pet-nick" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} placeholder={vi} className="w-40 rounded-xl border-2 border-slate-300 px-2 py-1 text-sm font-bold dark:bg-slate-900 dark:text-white" />
            <button type="submit" className="clay-btn-primary px-3 py-1 text-xs">Lưu</button>
          </form>
        ) : (
          <p className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {c.nickname || vi}
            <button type="button" onClick={() => setEditing(true)} aria-label="Đặt tên riêng" className="rounded p-1 text-slate-400 hover:text-slate-700">
              <Pencil className="h-4 w-4" />
            </button>
          </p>
        )}
        <p className="flex items-center gap-1.5 text-sm font-bold text-sky-700 dark:text-sky-300">
          {en}
          <button type="button" aria-label="Nghe tên tiếng Anh" onClick={() => speakEnglishText(`${en}. ${line.likesEn}`, "en-US", 0.9)} className="rounded p-0.5 hover:bg-sky-100">
            <Volume2 className="h-4 w-4" />
          </button>
        </p>
        <p className="mt-1 flex flex-wrap gap-1.5 text-xs font-bold">
          <span className="rounded-full px-2 py-0.5 text-white" style={{ background: ELEMENT_INFO[line.element].color }}>
            {ELEMENT_INFO[line.element].emoji} Hệ {ELEMENT_INFO[line.element].vi}
          </span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-200">{STAGE_VI[shown]}</span>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">{RARITY_VI[line.rarity]}</span>
        </p>
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
          💬 &quot;{line.likesEn}&quot; <span className="text-slate-500">— {line.likesVi}</span>
        </p>
      </div>

      {c.stage > 0 ? (
        <div className="rounded-2xl bg-sky-50 p-3 dark:bg-sky-950/30">
          <p className="text-xs font-extrabold text-sky-900 dark:text-sky-200">🪞 Dạng hiển thị — em thích dạng nào thì chọn dạng đó</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {([0, 1, 2] as const)
              .filter((st) => st <= c.stage)
              .map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={busy || st === shown}
                  aria-pressed={st === shown}
                  onClick={() => onShowStage(st)}
                  className={`flex flex-col items-center rounded-2xl border-2 px-2 py-1 text-[11px] font-extrabold ${st === shown ? "border-sky-500 bg-white text-sky-800 dark:bg-slate-900 dark:text-sky-200" : "border-transparent bg-white/60 text-slate-600 hover:border-sky-300 dark:bg-slate-900/60 dark:text-slate-300"}`}
                >
                  <CompanionSprite line={line} stage={st} size={56} animate={false} />
                  {STAGE_VI[st]}
                </button>
              ))}
          </div>
        </div>
      ) : null}

      {need ? (
        <div className="rounded-2xl bg-violet-50 p-3 dark:bg-violet-950/30">
          <p className="text-sm font-extrabold text-violet-900 dark:text-violet-200">
            Tiến hoá thành: {line.stages[c.stage + 1][0]} ({line.stages[c.stage + 1][1]})
          </p>
          <p className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
            ⚡ Năng lượng {c.energy}/{need.energy}
          </p>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-violet-100 dark:bg-violet-900/40">
            <div className="h-full bg-violet-500 transition-all" style={{ width: `${Math.min(100, (c.energy / need.energy) * 100)}%` }} />
          </div>
          <p className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
            {ELEMENT_INFO[line.element].emoji} {ELEMENT_INFO[line.element].crystalVi}: {crystals}/{need.crystals}
          </p>
          <button
            type="button"
            disabled={busy || !ready}
            onClick={onEvolve}
            className={`mt-2 px-4 py-2 text-sm ${ready ? "clay-btn-gold" : "clay-btn-ghost text-slate-500"}`}
          >
            {ready ? "Tiến hoá ngay! ✨" : "Chưa đủ để tiến hoá"}
          </button>
          {ready ? (
            <p className="mt-1.5 text-[11px] font-semibold text-slate-500">
              Chưa muốn lớn? Cứ để pha lê trong túi — {vi} sẽ ở dạng này tới khi em bấm tiến hoá.
            </p>
          ) : null}
        </div>
      ) : (
        <p className="rounded-2xl bg-amber-50 p-3 text-sm font-extrabold text-amber-900">🌟 {vi} đã trưởng thành! Cảm ơn em đã học chăm chỉ.</p>
      )}
    </div>
  );
};

/** Bảo dưỡng rô-bốt hệ Kim: lau gỉ, đánh bóng, sạc pin + một câu đố logic mỗi ngày */
const RobotCarePanel: React.FC<{
  name: string;
  data: { care: RobotCare; puzzle: Omit<LogicPuzzle, "answer"> };
  busy: boolean;
  soundEnabled: boolean;
  onStep: (step: CareStep) => void;
  onAnswer: (choice: number) => void;
}> = ({ name, data, busy, soundEnabled, onStep, onAnswer }) => {
  const { care, puzzle } = data;
  const stepsDone = CARE_STEPS.filter((s) => care.steps.includes(s.id)).length;
  const done = care.solved && stepsDone === CARE_STEPS.length;
  const toGear = GEAR_EVERY - (care.sessions % GEAR_EVERY);
  return (
    <div className="mt-3 rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
      <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">🔧 Bảo dưỡng {name} hôm nay</p>
      <p className="text-xs text-slate-500">
        Rô-bốt hệ Kim lớn lên nhờ được chăm sóc và học hỏi. Xong cả 4 việc: +{ROBOT_CARE_ENERGY} năng lượng
        {done ? "" : ` · còn ${toGear} buổi nữa được 1 Bánh Răng Bạc`}.
      </p>
      {done ? (
        <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900">
          ✅ Đã bảo dưỡng xong hôm nay! {name} sáng bóng và đầy pin rồi. Mai em quay lại nhé.
        </p>
      ) : (
        <>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {CARE_STEPS.map((s) => {
              const ok = care.steps.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={busy || ok}
                  onClick={() => {
                    if (soundEnabled) speakEnglishText(s.en, "en-US", 0.9);
                    onStep(s.id);
                  }}
                  className={`flex min-h-11 flex-col items-center rounded-xl border-2 px-1 py-1.5 text-xs font-bold ${
                    ok ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-slate-300 bg-white text-slate-700 hover:border-sky-400 dark:bg-slate-900 dark:text-slate-200"
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">{ok ? "✅" : s.emoji}</span>
                  {s.vi}
                  <span className="text-[10px] font-semibold text-sky-700 dark:text-sky-300">{s.en}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 rounded-xl bg-white p-2.5 dark:bg-slate-900">
            <p className="text-xs font-extrabold text-violet-700 dark:text-violet-300">🧠 Câu đố logic {care.solved ? "✅" : ""}</p>
            <p className="text-sm text-slate-700 dark:text-slate-200">{puzzle.questionVi}</p>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-base font-extrabold text-slate-900 dark:text-white">
              {puzzle.sequence.map((x, i) => (
                <span key={i} className={`rounded-lg px-2 py-0.5 ${x === "?" ? "bg-violet-100 text-violet-700" : "bg-slate-100 dark:bg-slate-800"}`}>
                  {x}
                </span>
              ))}
            </p>
            {care.solved ? null : (
              <div className="mt-2 flex flex-wrap gap-2">
                {puzzle.options.map((o, i) => (
                  <button key={i} type="button" disabled={busy} onClick={() => onAnswer(i)} className="clay-btn-ghost min-h-11 px-4 py-1.5 text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    {o}
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default PetsPanel;
