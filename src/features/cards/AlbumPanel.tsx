"use client";

import React, { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { Loader2, X } from "lucide-react";
import { familyApi, type FamilySession } from "@/lib/familyClient";
import {
  ALBUMS,
  ALBUM_COMPLETE_COINS,
  QUIZ_DUST,
  RARITY_INFO,
  cardsInAlbum,
  CARDS,
  isDeedOnly,
  SEASON_INFO,
  activeSeasons,
  seasonOfCard,
  type CardDef,
} from "@/data/cards";
import { playMilestoneFanfare, playUiTone } from "@/lib/sound";
import { CollectibleCard } from "./CollectibleCard";

export interface CollectionState {
  cards: Record<string, number>;
  glowing: string[];
  stardust: number;
  albumsDone: string[];
}

function todayLocal(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}

/** Trộn đáp án cố định theo mã thẻ (mở lại vẫn cùng thứ tự) */
function shuffledOptions(card: CardDef): string[] {
  let h = 0;
  for (const ch of card.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const list = [...card.options];
  for (let i = list.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export const AlbumPanel: React.FC<{
  session: FamilySession;
  collection: CollectionState;
  soundEnabled: boolean;
  /** Máy chủ trả về bộ sưu tập mới (và có thể số dư ví) */
  onUpdate: (next: { collection: CollectionState; balance?: number }) => void;
}> = ({ session, collection, soundEnabled, onUpdate }) => {
  const [albumId, setAlbumId] = useState(ALBUMS[0].id);
  const [openId, setOpenId] = useState<string | null>(null);

  const glowing = useMemo(() => new Set(collection.glowing), [collection.glowing]);
  const ownedCount = CARDS.filter((c) => collection.cards[c.id]).length;
  const album = ALBUMS.find((a) => a.id === albumId) ?? ALBUMS[0];
  const cards = cardsInAlbum(album.id);
  const openCard = openId ? CARDS.find((c) => c.id === openId) ?? null : null;

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">🃏 Album Thẻ Bảo Bối</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Mỗi rương có 1 thẻ kiến thức. Lật thẻ, đọc và trả lời đúng câu đố để thẻ <strong>phát sáng</strong>. Album
              phát sáng đủ được thưởng {ALBUM_COMPLETE_COINS} 🪙!
            </p>
          </div>
          <div className="flex gap-2 text-center">
            <Stat label="Thẻ đã có" value={`${ownedCount}/${CARDS.length}`} />
            <Stat label="Phát sáng" value={String(collection.glowing.length)} />
            <Stat label="Bụi sao" value={`✨ ${collection.stardust}`} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {ALBUMS.map((a) => {
            const list = cardsInAlbum(a.id);
            const have = list.filter((c) => collection.cards[c.id]).length;
            const done = collection.albumsDone.includes(a.id);
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setAlbumId(a.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-sm ${a.id === albumId ? "clay-btn-primary" : "clay-btn-ghost text-slate-700 dark:text-slate-200"}`}
              >
                <span>{a.emoji}</span>
                <span>{a.nameVi}</span>
                <span className="rounded-full bg-white/70 px-1.5 text-[11px] font-extrabold text-slate-700">
                  {done ? "🏆" : `${have}/${list.length}`}
                </span>
              </button>
            );
          })}
        </div>

        {album.season ? (
          activeSeasons(todayLocal()).includes(album.season) ? (
            <p className="mt-3 rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-extrabold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              {album.emoji} Đang vào mùa! Thẻ {SEASON_INFO[album.season].vi} có thể rơi ra từ rương và đổi bằng bụi sao đến hết dịp này.
            </p>
          ) : (
            <p className="mt-3 rounded-2xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              🗓️ Album theo mùa: thẻ chỉ xuất hiện vào dịp {SEASON_INFO[album.season].vi} ({SEASON_INFO[album.season].whenVi}). Thẻ đã có thì giữ mãi.
            </p>
          )
        ) : null}

        {collection.albumsDone.includes(album.id) ? (
          <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-2 text-sm font-extrabold text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            🏆 Danh hiệu: {album.titleVi}
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-2 justify-items-center gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {cards.map((c) => (
            <CollectibleCard
              key={c.id}
              card={c}
              owned={Boolean(collection.cards[c.id])}
              glowing={glowing.has(c.id)}
              count={collection.cards[c.id] ?? 0}
              onClick={() => setOpenId(c.id)}
            />
          ))}
        </div>

        <p className="mt-4 text-[11px] font-semibold text-slate-500">
          Tỉ lệ thẻ trong rương ngày:{" "}
          {(Object.keys(RARITY_INFO) as Array<keyof typeof RARITY_INFO>)
            .map((r) => `${RARITY_INFO[r].nameVi} ${RARITY_INFO[r].percent}%`)
            .join(" · ")}
          . Rương Tuần luôn từ Hiếm trở lên. Thẻ trùng đổi ra bụi sao (Thường 1, Hiếm 3, Siêu hiếm 8, Huyền thoại 20); đủ bụi
          sao thì đổi lấy thẻ em còn thiếu: Thường 10, Hiếm 30, Siêu hiếm 50, Huyền thoại 120. Mỗi câu đố trả lời đúng
          cũng được +{QUIZ_DUST} bụi sao.
        </p>
      </div>

      {openCard ? (
        <CardDialog
          key={openCard.id}
          card={openCard}
          session={session}
          collection={collection}
          soundEnabled={soundEnabled}
          onClose={() => setOpenId(null)}
          onUpdate={onUpdate}
        />
      ) : null}
    </div>
  );
};

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-2xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
    <p className="text-lg font-extrabold text-slate-900 dark:text-white">{value}</p>
    <p className="text-[10px] font-bold text-slate-500">{label}</p>
  </div>
);

const CardDialog: React.FC<{
  card: CardDef;
  session: FamilySession;
  collection: CollectionState;
  soundEnabled: boolean;
  onClose: () => void;
  onUpdate: (next: { collection: CollectionState; balance?: number }) => void;
}> = ({ card, session, collection, soundEnabled, onClose, onUpdate }) => {
  const owned = Boolean(collection.cards[card.id]);
  const isGlowing = collection.glowing.includes(card.id);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const options = useMemo(() => shuffledOptions(card), [card]);
  const cost = RARITY_INFO[card.rarity].craftCost;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const answer = async (value: string) => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await familyApi<{
        correct: boolean;
        completedAlbums?: string[];
        balance?: number;
        collection: CollectionState;
      }>("cardQuiz", { token: session.token, cardId: card.id, answer: value });
      onUpdate({ collection: res.collection, balance: res.balance });
      if (res.correct) {
        playUiTone("correct", soundEnabled);
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.5 }, colors: ["#FACC15", "#FDE68A", "#FFFFFF"] });
        }
        const done = res.completedAlbums ?? [];
        if (done.length > 0) {
          playMilestoneFanfare(soundEnabled);
          const names = done.map((id) => ALBUMS.find((a) => a.id === id)?.titleVi).join(", ");
          setMsg({ text: `🏆 Hoàn thành album! Danh hiệu "${names}" và +${ALBUM_COMPLETE_COINS} 🪙!`, ok: true });
        } else {
          setMsg({ text: `Chính xác! Thẻ đã phát sáng ✨ (+${QUIZ_DUST} bụi sao)`, ok: true });
        }
        setFlipped(false);
      } else {
        playUiTone("wrong", soundEnabled);
        setWrong((w) => [...w, value]);
        setMsg({ text: "Chưa đúng rồi. Em đọc lại kiến thức ở trên rồi chọn lại nhé!", ok: false });
      }
    } catch (e) {
      setMsg({ text: (e as Error).message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  const craft = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await familyApi<{ collection: CollectionState }>("craftCard", { token: session.token, cardId: card.id });
      onUpdate({ collection: res.collection });
      playUiTone("xp", soundEnabled);
      setMsg({ text: "Đổi thẻ thành công! Lật thẻ để đọc và trả lời câu đố nhé.", ok: true });
    } catch (e) {
      setMsg({ text: (e as Error).message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  const quiz =
    owned && !isGlowing ? (
      <div className="mt-auto space-y-1.5 border-t border-slate-200 pt-2 dark:border-slate-700" onClick={(e) => e.stopPropagation()}>
        <p className="text-xs font-extrabold text-violet-700 dark:text-violet-300">❓ {card.q}</p>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            disabled={busy || wrong.includes(o)}
            onClick={() => void answer(o)}
            className={`block w-full rounded-xl border-2 px-2 py-1 text-left text-xs font-bold ${wrong.includes(o) ? "border-rose-200 bg-rose-50 text-rose-400 line-through" : "border-slate-200 bg-white text-slate-800 hover:border-sky-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"}`}
          >
            {o}
          </button>
        ))}
      </div>
    ) : isGlowing ? (
      <p className="mt-auto text-xs font-extrabold text-amber-600">✨ Thẻ đã phát sáng!</p>
    ) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={owned ? card.nameEn : "Thẻ chưa có"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="relative flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute -right-3 -top-3 z-10 rounded-full bg-white p-1.5 text-slate-600 shadow dark:bg-slate-800 dark:text-slate-200"
        >
          <X className="h-5 w-5" />
        </button>
        <CollectibleCard
          card={card}
          owned={owned}
          glowing={isGlowing}
          count={collection.cards[card.id] ?? 0}
          size="lg"
          flipped={flipped}
          onClick={owned ? () => setFlipped((f) => !f) : undefined}
          backExtra={quiz}
        />
        {owned ? (
          <p className="text-xs font-bold text-white/90">
            {flipped ? "Bấm vào thẻ để lật lại" : isGlowing ? "Bấm vào thẻ để đọc lại kiến thức" : "Bấm vào thẻ để lật, đọc và trả lời câu đố"}
          </p>
        ) : null}
        {!owned ? (
          <p className="text-sm font-extrabold text-white">
            Thẻ bí ẩn: {card.nameVi} ({RARITY_INFO[card.rarity].nameVi})
          </p>
        ) : null}
        {owned ? null : isDeedOnly(card) ? (
          <p className="max-w-64 text-center text-xs font-bold text-white/90">
            💛 Thẻ Trái tim vàng chỉ ghép được từ 3 việc tốt được bố mẹ xác nhận (tab Khám Phá → Việc tốt).
          </p>
        ) : seasonOfCard(card) && !activeSeasons(todayLocal()).includes(seasonOfCard(card)!) ? (
          <p className="max-w-64 text-center text-xs font-bold text-white/90">
            🗓️ Thẻ mùa {SEASON_INFO[seasonOfCard(card)!].vi} chỉ xuất hiện trong rương và đổi được vào dịp này ({SEASON_INFO[seasonOfCard(card)!].whenVi}).
          </p>
        ) : (
          <button
            type="button"
            disabled={busy || collection.stardust < cost}
            onClick={() => void craft()}
            className={`px-4 py-2 text-sm ${collection.stardust >= cost ? "clay-btn-gold" : "clay-btn-ghost cursor-not-allowed text-slate-500"}`}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : `Đổi ${cost} bụi sao lấy thẻ này (đang có ${collection.stardust})`}
          </button>
        )}
        {/* Giữ sẵn chỗ để thẻ không bị xô khi thông báo hiện ra */}
        <div className="flex min-h-[4rem] items-start" role="status">
          {msg ? (
            <p
              className={`max-w-72 rounded-2xl px-3 py-2 text-center text-sm font-bold ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}
            >
              {msg.text}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default AlbumPanel;
