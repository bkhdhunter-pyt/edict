"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Volume2 } from "lucide-react";
import { familyApi, type FamilySession } from "@/lib/familyClient";
import { findPetLine } from "@/data/companions";
import { visitorFor, type Visitor } from "@/data/visitors";
import { specialDayFor } from "@/data/specialDays";
import { BATTLE_EVENT, MOOD_EVENT, PETS_CHANGED_EVENT, PRAISE_EVENT, type MoodSignal, type PetState, type PraiseDetail, shownStage } from "@/lib/pets";
import { speakEnglishText } from "@/lib/sound";
import { CompanionSprite, EggSprite, type PetMood } from "./CompanionSprite";

const HIDE_KEY = "edict_buddy_hidden_v1";
const SPECIAL_SEEN_KEY = "edict_special_seen_v1";

/** Lời khen cụ thể, thay đổi ngẫu nhiên */
const PRAISE: Record<"correct" | "combo" | "wrong" | "reward" | "levelup" | "break", Array<[string, string]>> = {
  correct: [
    ["Great job!", "Giỏi quá!"],
    ["You got it!", "Đúng rồi!"],
    ["Super!", "Siêu ghê!"],
    ["Well done!", "Làm tốt lắm!"],
    ["Brilliant!", "Xuất sắc!"],
    ["You remembered it!", "Em nhớ bài giỏi thật!"],
    ["Nice thinking!", "Suy nghĩ hay lắm!"],
  ],
  combo: [
    ["You're on fire!", "Em đang bùng cháy!"],
    ["Combo! Keep going!", "Chuỗi đúng liền! Tiếp nào!"],
    ["Unstoppable!", "Không gì cản nổi!"],
    ["Wow, so many in a row!", "Đúng liên tục luôn, quá đỉnh!"],
  ],
  wrong: [
    ["That's OK! Try again!", "Không sao, thử lại nào!"],
    ["Mistakes help us learn.", "Sai một chút giúp mình nhớ lâu hơn."],
    ["You can do it!", "Em làm được mà!"],
    ["Almost! One more time!", "Gần đúng rồi! Thêm lần nữa nhé!"],
  ],
  reward: [
    ["Yay, a reward!", "Hoan hô, có quà rồi!"],
    ["Thank you for studying today!", "Cảm ơn em hôm nay đã học bài!"],
    ["I feel stronger!", "Tớ thấy khoẻ hơn rồi!"],
  ],
  levelup: [
    ["Level up! Amazing!", "Lên cấp rồi! Tuyệt vời!"],
    ["You're growing so fast!", "Em tiến bộ nhanh quá!"],
  ],
  break: [
    ["Time for a little rest.", "Nghỉ một chút cho mắt nhé."],
    ["Let's stretch together!", "Cùng vươn vai nào!"],
  ],
};

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function todayVn(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}

const SIGNAL_MOOD: Record<MoodSignal, PetMood> = {
  correct: "happy",
  xp: "happy",
  wrong: "sad",
  combo: "excited",
  reward: "love",
  levelup: "excited",
  break: "sleepy",
};

interface Bubble {
  en: string;
  vi: string;
  speak?: boolean;
}

export const CompanionBuddy: React.FC<{ session: FamilySession | null; soundEnabled: boolean }> = ({ session, soundEnabled }) => {
  const [pets, setPets] = useState<PetState | null>(null);
  const [studyDays, setStudyDays] = useState(0);
  const [mood, setMood] = useState<PetMood>("idle");
  const [moodKey, setMoodKey] = useState(0);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [hidden, setHidden] = useState(false);
  const [visitor, setVisitor] = useState<Visitor | null>(null);
  /** null = chưa biết (đang tải); true = bố mẹ tắt vị khách lạ + lời chào ngày lễ */
  const [surprisesOff, setSurprisesOff] = useState<boolean | null>(null);
  const moodTimer = useRef<number | undefined>(undefined);
  const bubbleTimer = useRef<number | undefined>(undefined);
  const lastBubbleAt = useRef(0);
  /** Đang ở sân thi đấu: thế thủ thay cho đứng chơi */
  const [battle, setBattle] = useState(false);
  const battleRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!session) {
      setPets(null);
      return;
    }
    try {
      const res = await familyApi<{ pets: PetState; studyDays: number; surprisesOff?: boolean }>("petState", { token: session.token });
      setPets(res.pets);
      setStudyDays(res.studyDays);
      setSurprisesOff(res.surprisesOff === true);
    } catch {
      // Mất mạng thì thôi, bạn đồng hành vẫn ở nhà
    }
  }, [session]);

  useEffect(() => {
    setHidden(window.localStorage.getItem(HIDE_KEY) === "1");
    void refresh();
    const onChanged = () => void refresh();
    window.addEventListener(PETS_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(PETS_CHANGED_EVENT, onChanged);
  }, [refresh]);

  const say = useCallback((b: Bubble, ms = 3200) => {
    lastBubbleAt.current = Date.now();
    setBubble(b);
    window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), ms);
  }, []);

  const react = useCallback((m: PetMood, ms = 2400) => {
    setMood(m);
    setMoodKey((k) => k + 1);
    window.clearTimeout(moodTimer.current);
    moodTimer.current = window.setTimeout(() => setMood(battleRef.current ? "fierce" : "idle"), ms);
  }, []);

  useEffect(() => {
    const onBattle = (e: Event) => {
      const on = (e as CustomEvent<boolean>).detail === true;
      battleRef.current = on;
      setBattle(on);
      setMood(on ? "fierce" : "idle");
      setMoodKey((k) => k + 1);
      if (on) say({ en: "Let's battle! I'm ready!", vi: "Vào trận thôi! Tớ sẵn sàng rồi!" }, 3500);
    };
    window.addEventListener(BATTLE_EVENT, onBattle);
    return () => window.removeEventListener(BATTLE_EVENT, onBattle);
  }, [say]);

  // Lắng nghe các sự kiện học tập để đổi biểu cảm
  useEffect(() => {
    const onMood = (e: Event) => {
      const signal = (e as CustomEvent<MoodSignal>).detail;
      if (battleRef.current) {
        // Trên sân đấu: đúng thì tung chiêu, sai thì choáng một chút rồi thủ thế lại
        if (signal === "correct" || signal === "combo") react("attack", 1500);
        else if (signal === "wrong") react("dizzy", 1300);
        return;
      }
      if (signal === "wrong") {
        react("sad", 1200);
        window.setTimeout(() => react("determined", 1800), 1200);
      } else {
        react(SIGNAL_MOOD[signal] ?? "happy");
      }
      if (signal === "reward") window.setTimeout(() => void refresh(), 1500);
      if (signal === "xp") return;
      // Không nói liên tục: cách nhau ít nhất 6 giây (trừ sự kiện lớn)
      const big = signal === "levelup" || signal === "reward" || signal === "break";
      if (!big && Date.now() - lastBubbleAt.current < 6000) return;
      if (!big && signal === "correct" && Math.random() < 0.5) return;
      const [en, vi] = pick(PRAISE[signal as keyof typeof PRAISE] ?? PRAISE.correct);
      say({ en, vi });
    };
    window.addEventListener(MOOD_EVENT, onMood);
    return () => window.removeEventListener(MOOD_EVENT, onMood);
  }, [react, refresh, say]);

  // Lời khen cụ thể (sửa lỗi cũ, điểm tuyệt đối, vượt điểm cũ…) — luôn được nói, đè lời khen chung
  useEffect(() => {
    const onPraise = (e: Event) => {
      const d = (e as CustomEvent<PraiseDetail>).detail;
      if (!d?.en) return;
      window.setTimeout(() => {
        react("excited", 3000);
        say({ en: d.en, vi: d.vi }, 6000);
      }, 700);
    };
    window.addEventListener(PRAISE_EVENT, onPraise);
    return () => window.removeEventListener(PRAISE_EVENT, onPraise);
  }, [react, say]);

  // Ngày đặc biệt + vị khách lạ
  useEffect(() => {
    if (!session || surprisesOff !== false) {
      setVisitor(null);
      return;
    }
    const today = todayVn();
    const v = visitorFor(session.code, session.member.id, today);
    const claimedKey = `edict_visitor_${session.code}_${session.member.id}`;
    setVisitor(v && window.localStorage.getItem(claimedKey) !== today ? v : null);

    const sp = specialDayFor(today);
    const seenKey = `${SPECIAL_SEEN_KEY}_${session.member.id}`;
    if (sp && window.localStorage.getItem(seenKey) !== today) {
      window.localStorage.setItem(seenKey, today);
      const t = window.setTimeout(() => {
        say({ en: `${sp.emoji} ${sp.en}`, vi: `${sp.titleVi}: ${sp.noteVi}`, speak: true }, 7000);
        react("excited");
      }, 1500);
      return () => window.clearTimeout(t);
    }
  }, [session, surprisesOff, react, say]);

  if (!session || !pets) return null;
  const active = pets.companions.find((c) => c.id === pets.activeId) ?? pets.companions[0];
  const line = active ? findPetLine(active.line) : undefined;
  const egg = pets.eggs[0];
  if (!line && !egg) return null;

  const toggleHidden = () => {
    const next = !hidden;
    setHidden(next);
    window.localStorage.setItem(HIDE_KEY, next ? "1" : "0");
  };

  const night = new Date().getHours() >= 21 || new Date().getHours() < 6;
  const shownMood: PetMood = mood === "idle" && night && !battle ? "sleepy" : mood;

  const meetVisitor = async () => {
    if (!visitor) return;
    const v = visitor;
    setVisitor(null);
    window.localStorage.setItem(`edict_visitor_${session.code}_${session.member.id}`, todayVn());
    speakEnglishText(v.en, "en-US", 0.9);
    react("excited", 3000);
    let extra = "";
    try {
      const res = await familyApi<{ ok?: boolean; already?: boolean; gained?: number }>("visitorClaim", { token: session.token });
      if (res.ok) extra = ` (+${res.gained ?? 1} ✨ bụi sao)`;
    } catch {
      // bỏ qua
    }
    say({ en: `${v.emoji} ${v.en}`, vi: `Bạn ${v.nameVi} kể: ${v.vi}${extra}` }, 9000);
  };

  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-40 flex items-end gap-1 sm:bottom-5 sm:left-5">
      <div className="pointer-events-auto relative flex flex-col items-start">
        {bubble && !hidden ? (
          <div className="pet-bubble absolute bottom-full left-0 mb-1 w-60 rounded-2xl border-2 border-slate-200 bg-white p-2.5 text-left shadow-lg dark:border-slate-700 dark:bg-slate-900">
            <p className="flex items-start gap-1 text-sm font-extrabold text-slate-900 dark:text-white">
              <span className="flex-1">{bubble.en}</span>
              <button
                type="button"
                aria-label="Nghe câu tiếng Anh"
                onClick={() => speakEnglishText(bubble.en.replace(/^\S+\s/, ""), "en-US", 0.9)}
                className="rounded p-0.5 text-sky-600 hover:bg-sky-50"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">{bubble.vi}</p>
          </div>
        ) : null}
        <button
          type="button"
          onClick={toggleHidden}
          aria-label={hidden ? "Hiện bạn đồng hành" : "Ẩn bạn đồng hành"}
          className="mb-0.5 rounded-full bg-white/80 p-0.5 text-slate-500 shadow dark:bg-slate-800/80"
        >
          {hidden ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        {hidden ? null : line && active ? (
          <button
            type="button"
            aria-label={`Vuốt ve ${active.nickname || line.stages[shownStage(active)][0]}`}
            onClick={() => {
              react("love");
              say({ en: line.likesEn, vi: line.likesVi, speak: true });
              if (soundEnabled) speakEnglishText(line.likesEn, "en-US", 0.9);
            }}
            className="drop-shadow-md"
          >
            <CompanionSprite key={moodKey} line={line} stage={shownStage(active)} mood={shownMood} size={76} gear={pets.gear?.[active.id]} />
          </button>
        ) : egg ? (
          <div className="drop-shadow-md" title={`Trứng: ${Math.max(0, studyDays - egg.startDays)}/${egg.needDays} ngày học`}>
            <EggSprite progress={(studyDays - egg.startDays) / egg.needDays} size={60} />
          </div>
        ) : null}
      </div>
      {visitor && !hidden ? (
        <button
          type="button"
          onClick={() => void meetVisitor()}
          aria-label={`Vị khách lạ ${visitor.nameVi} ghé thăm, bấm để nghe chuyện`}
          className="pointer-events-auto relative mb-2 animate-bounce text-4xl drop-shadow"
        >
          {visitor.emoji}
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-extrabold text-white">!</span>
        </button>
      ) : null}
    </div>
  );
};

export default CompanionBuddy;
