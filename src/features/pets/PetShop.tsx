"use client";

import React, { useState } from "react";
import { ELEMENT_INFO, findPetLine, type PetElement } from "@/data/companions";
import {
  CRYSTALS_PER_WEEK,
  GEMS,
  SHOP_ITEMS,
  SHOP_KIND_VI,
  TREATS_PER_DAY,
  findShopItem,
  type GemEntry,
  type ShopKind,
} from "@/data/petShop";
import { energyCap, shownStage, type Companion, type PetState } from "@/lib/pets";
import { speakEnglishText } from "@/lib/sound";
import { CompanionSprite } from "./CompanionSprite";

const KINDS: ShopKind[] = ["treat", "hat", "held", "background", "crystal"];

export function backgroundClass(pets: PetState): string | null {
  const item = pets.background ? findShopItem(pets.background) : undefined;
  return item?.bg ? `bg-gradient-to-b ${item.bg}` : null;
}

/** Cửa hàng Bạn Đồng Hành: tiêu Ngọc 💠 mua bánh, mũ, đồ chơi, phông nền, Pha lê Cầu Vồng */
export const PetShop: React.FC<{
  pets: PetState;
  gems: number;
  coins: number | null;
  stardust: number;
  gemLog: GemEntry[];
  busy: boolean;
  today: string;
  onBuy: (item: string, companionId?: string) => void;
  onEquip: (companionId: string, slot: "hat" | "held", item: string | null) => void;
  onBackground: (item: string | null) => void;
}> = ({ pets, gems, coins, stardust, gemLog, busy, today, onBuy, onEquip, onBackground }) => {
  const [kind, setKind] = useState<ShopKind>("treat");
  const [chosenId, setChosenId] = useState<string | undefined>(pets.activeId);
  const chosen: Companion | undefined = pets.companions.find((c) => c.id === chosenId) ?? pets.companions[0];
  const chosenLine = chosen ? findPetLine(chosen.line) : undefined;
  const gear = chosen ? pets.gear?.[chosen.id] ?? {} : {};
  const owned = new Set(pets.owned ?? []);
  const treatsLeft = TREATS_PER_DAY - (pets.treats?.date === today ? pets.treats.count : 0);
  const crystals = (Object.keys(ELEMENT_INFO) as PetElement[]).filter((el) => (pets.crystals[el] ?? 0) > 0);
  const bg = backgroundClass(pets);

  return (
    <div className="clay-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">🛍️ Cửa hàng Bạn Đồng Hành</h3>
        <div className="flex flex-wrap gap-1.5 text-xs font-extrabold">
          <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-cyan-900 dark:bg-cyan-900/40 dark:text-cyan-100" title="Ngọc: dùng mua đồ cho bạn đồng hành">
            💠 {gems} Ngọc
          </span>
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-900" title="Tiền vàng: để đổi quà thật với bố mẹ ở Kho Báu">
            🪙 {coins ?? "…"} tiền vàng
          </span>
          <span className="rounded-full bg-violet-100 px-2.5 py-1 text-violet-900" title="Bụi sao: đổi pha lê ở mục Pha lê tiến hoá">
            ✨ {stardust} bụi sao
          </span>
          {(pets.giftCrystals ?? 0) > 0 ? (
            <span className="rounded-full bg-pink-100 px-2.5 py-1 text-pink-900">🌈 {pets.giftCrystals} cầu vồng</span>
          ) : null}
          {crystals.map((el) => (
            <span key={el} className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-800 dark:bg-slate-800 dark:text-slate-100" title={ELEMENT_INFO[el].crystalVi}>
              {ELEMENT_INFO[el].emoji} {pets.crystals[el]}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Ngọc 💠 kiếm được khi em học: mở Rương Kho Báu, làm thêm thử thách, Học Bài đạt từ 70%, nhận huy hiệu mới, lên cấp. Tiền vàng vẫn để dành đổi quà với bố mẹ.
      </p>

      {pets.companions.length === 0 ? (
        <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm font-bold text-amber-900">
          Trứng nở rồi em mới mua đồ cho bạn đồng hành được nhé. Ngọc em kiếm từ bây giờ vẫn được cất giữ!
        </p>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-[220px_1fr]">
          {/* Bạn đang được chọn */}
          <div className="space-y-2">
            <div className={`flex flex-col items-center rounded-3xl p-3 ${bg ?? "bg-gradient-to-b from-sky-50 to-emerald-50 dark:from-slate-800 dark:to-slate-900"}`}>
              {chosen && chosenLine ? (
                <>
                  <CompanionSprite line={chosenLine} stage={shownStage(chosen)} mood="happy" size={150} gear={gear} />
                  <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{chosen.nickname || chosenLine.stages[shownStage(chosen)][0]}</p>
                  {energyCap(chosen.stage) > 0 ? (
                    <p className="text-[11px] font-bold text-slate-500">⚡ {chosen.energy}/{energyCap(chosen.stage)} năng lượng</p>
                  ) : (
                    <p className="text-[11px] font-bold text-slate-500">🌟 Đã trưởng thành</p>
                  )}
                </>
              ) : null}
            </div>
            {pets.companions.length > 1 ? (
              <div className="flex flex-wrap justify-center gap-1" role="group" aria-label="Chọn bạn để mua đồ">
                {pets.companions.map((c) => {
                  const line = findPetLine(c.line);
                  if (!line) return null;
                  const on = c.id === chosen?.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={on}
                      title={c.nickname || line.stages[shownStage(c)][0]}
                      onClick={() => setChosenId(c.id)}
                      className={`rounded-2xl border-2 p-0.5 ${on ? "border-sky-500 bg-sky-50" : "border-transparent hover:border-sky-200"}`}
                    >
                      <CompanionSprite line={line} stage={shownStage(c)} size={44} animate={false} gear={pets.gear?.[c.id]} />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Kệ hàng */}
          <div className="min-w-0">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Loại đồ">
              {KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={kind === k}
                  onClick={() => setKind(k)}
                  className={`min-h-10 rounded-xl px-3 text-xs font-extrabold ${kind === k ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"}`}
                >
                  {SHOP_KIND_VI[k]}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] font-semibold text-slate-500">
              {kind === "treat"
                ? `Cho ${chosen?.nickname || "bạn ấy"} ăn để có thêm năng lượng tiến hoá · còn ${Math.max(0, treatsLeft)}/${TREATS_PER_DAY} lần hôm nay`
                : kind === "crystal"
                  ? `Pha lê Cầu Vồng tặng được cho bạn nào cũng được · tối đa ${CRYSTALS_PER_WEEK} viên mỗi tuần`
                  : kind === "background"
                    ? "Phông nền nhà của các bạn đồng hành"
                    : "Mua một lần, bạn nào trong nhà cũng đeo được"}
            </p>
            <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SHOP_ITEMS.filter((i) => i.kind === kind).map((item) => {
                const has = owned.has(item.id);
                const wearing = (item.kind === "hat" || item.kind === "held") && gear[item.kind] === item.id;
                const usingBg = item.kind === "background" && pets.background === item.id;
                const afford = gems >= item.price;
                let action: React.ReactNode;
                if (item.kind === "hat" || item.kind === "held") {
                  const slot = item.kind;
                  action = has ? (
                    <button
                      type="button"
                      disabled={busy || !chosen}
                      onClick={() => chosen && onEquip(chosen.id, slot, wearing ? null : item.id)}
                      className={`w-full rounded-xl py-1.5 text-xs font-extrabold ${wearing ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800 hover:bg-sky-200"}`}
                    >
                      {wearing ? "✓ Đang đeo · Tháo" : "Đeo cho bạn này"}
                    </button>
                  ) : null;
                } else if (item.kind === "background" && has) {
                  action = (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onBackground(usingBg ? null : item.id)}
                      className={`w-full rounded-xl py-1.5 text-xs font-extrabold ${usingBg ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800 hover:bg-sky-200"}`}
                    >
                      {usingBg ? "✓ Đang dùng · Bỏ" : "Dùng phông này"}
                    </button>
                  );
                }
                const canBuy = !has || item.kind === "treat" || item.kind === "crystal";
                return (
                  <li key={item.id} className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-center ${has ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/20" : "border-slate-200 dark:border-slate-700"}`}>
                    {item.bg ? (
                      <span className={`flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-b text-2xl ${item.bg}`} aria-hidden="true">{item.emoji}</span>
                    ) : (
                      <span className="text-3xl" aria-hidden="true">{item.emoji}</span>
                    )}
                    <span className="text-xs font-extrabold leading-tight text-slate-800 dark:text-slate-100">{item.vi}</span>
                    <button type="button" onClick={() => speakEnglishText(item.en, "en-US", 0.85)} className="text-[11px] font-bold text-sky-700 hover:underline dark:text-sky-300">
                      🔊 {item.en}
                    </button>
                    {item.energy ? <span className="text-[11px] font-bold text-violet-700">+{item.energy} ⚡</span> : null}
                    {canBuy ? (
                      <button
                        type="button"
                        disabled={busy || !afford || (item.kind === "treat" && (!chosen || treatsLeft <= 0))}
                        onClick={() => onBuy(item.id, item.kind === "treat" ? chosen?.id : undefined)}
                        className={`w-full rounded-xl py-1.5 text-xs font-extrabold ${afford ? "bg-cyan-600 text-white hover:bg-cyan-700" : "bg-slate-100 text-slate-400"} disabled:opacity-60`}
                      >
                        {item.kind === "treat" ? "Cho ăn" : "Mua"} · {item.price} 💠
                      </button>
                    ) : null}
                    {action}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      <details className="mt-4 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
        <summary className="cursor-pointer font-extrabold text-slate-800 dark:text-slate-100">💠 Cách nhận Ngọc & lịch sử gần đây</summary>
        <ul className="mt-2 list-disc space-y-0.5 pl-5">
          <li>Mở Rương Kho Báu: +{GEMS.dailyChest}; mỗi thử thách làm thêm ngoài 3 cái: +{GEMS.extraQuest} (tối đa +{GEMS.extraQuestMax})</li>
          <li>Rương Tuần: +{GEMS.weeklyChest} · Rương Gia Đình: +{GEMS.familyChest} · Mốc chăm chỉ: +{GEMS.milestone}</li>
          <li>Học Bài đạt từ 70%: +{GEMS.study}, đúng hết: +{GEMS.studyPerfect} (tối đa {GEMS.studyMaxPerDay} lượt mỗi ngày)</li>
          <li>Huy hiệu mới: +{GEMS.badge} · Lên cấp: +{GEMS.levelUp}</li>
        </ul>
        {gemLog.length > 0 ? (
          <ul className="mt-2 space-y-0.5">
            {[...gemLog].reverse().map((g, i) => (
              <li key={i} className="flex justify-between gap-2">
                <span>{g.date.slice(8, 10)}/{g.date.slice(5, 7)} · {g.note}</span>
                <span className={`font-extrabold ${g.gems > 0 ? "text-cyan-700" : "text-rose-600"}`}>{g.gems > 0 ? `+${g.gems}` : g.gems} 💠</span>
              </li>
            ))}
          </ul>
        ) : null}
      </details>
    </div>
  );
};

export default PetShop;
