"use client";

import { needsKidVersion, isPrimaryGrade } from "@/lib/audience";
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Search,
  Compass,
  Layers,
  Gamepad2,
  Bot,
  Bookmark,
  Flame,
  Sparkles,
  Volume2,
  VolumeX,
  Moon,
  Sun,
  Trophy,
  Coins,
  LogOut,
  GraduationCap,
  HeartHandshake,
  PawPrint,
  BookOpen,
} from "lucide-react";
import { ExplorePanel } from "@/features/explore/ExplorePanel";
import { PetsPanel } from "@/features/pets/PetsPanel";
import { StudyPanel } from "@/features/study/StudyPanel";
import { CompanionBuddy } from "@/features/pets/CompanionBuddy";
import { GRATITUDE_XP } from "@/features/explore/GratitudeJournal";
import type { GratitudeEntry } from "@/types/app";
import type {
  EncouragementQuote,
  LearnerProgress,
  SavedWordItem,
  WordEntry,
} from "@/types/app";
import { ENCOURAGEMENT_QUOTES, getRandomQuote } from "@/data/encouragements";
import { ISLAND_TOPICS, findSeedWord } from "@/data/islands";
import { scrollToSectionSoon } from "@/lib/scroll";
import { LessonsPanel, LESSON_PASS, LESSON_XP, type LessonPart } from "@/features/lessons/LessonsPanel";
import { addMistakes, removeMistakes } from "@/features/lessons/mistakes";
import type { Question } from "@/features/lessons/exercises";
import type { LessonUnit } from "@/data/lessons";
import { ArenaPanel } from "@/features/arena/ArenaPanel";
import {
  DECAY_GRACE_DAYS,
  activityKey,
  computeReward,
  logStudyXp,
  recordActivity,
} from "@/features/progression/xpRules";
import { lookupWord } from "@/lib/lookup";
import {
  calculateLevelInfo,
  evaluateUnlockedBadges,
} from "@/features/progression/xpEngine";
import {
  exportTreasureBackupCode,
  getDefaultProgress,
  importTreasureBackupCode,
  loadCustomGeminiKey,
  loadProgress,
  loadSavedWords,
  loadThemeMode,
  sanitizeGeminiKey,
  saveCustomGeminiKey,
  saveProgress,
  saveSavedWords,
  saveThemeMode,
  shouldShowWelcomeToday,
  adoptRemoteLearnerData,
  clearLocalLearnerData,
  getWeekKey,
  getTodayIso,
  updateSrsRating,
} from "@/lib/storage";
import { playUiTone } from "@/lib/sound";
import {
  EncouragementBeaconCard,
  WelcomeInspirationModal,
} from "@/components/EncouragementBeacon";
import { DictionaryPanel } from "@/features/dictionary/DictionaryPanel";
import { IslandMapSection } from "@/features/island-map/IslandMapSection";
import { LevelUpModal } from "@/features/progression/LevelUpModal";
import StarFoxMascot from "@/components/StarFoxMascot";
import { DailyQuestCard } from "@/features/quests/DailyQuestCard";
import { OutfitWardrobe } from "@/features/progression/OutfitWardrobe";
import { OutfitContext, isOutfitUnlocked } from "@/components/outfits";
import { LevelContext } from "@/components/evolution";
import { FamilyGate } from "@/features/family/FamilyGate";
import { LeaderboardPanel } from "@/features/family/LeaderboardPanel";
import { ParentPanel } from "@/features/family/ParentPanel";
import { StudyTimeGuard } from "@/features/wellbeing/StudyTimeGuard";
import { PresencePing } from "@/features/presence/PresencePing";
import { emitPraise } from "@/lib/pets";
import {
  MILESTONES,
  WEEKLY_XP,
  defaultLimits,
  type CardDrop,
  type Milestone,
  type StudyLimits,
} from "@/lib/rewards";

interface RhythmInfo {
  chestDays: number;
  milestonesClaimed: number[];
  weekDays: number;
  weeklyClaimed: boolean;
}
import { WalletChip } from "@/features/rewards/WalletChip";
import { TreasurePanel } from "@/features/rewards/TreasurePanel";
import { ChestOpenModal, type ChestResult } from "@/features/rewards/ChestOpenModal";
import {
  type FamilySession,
  type MemberDataPayload,
  FamilyApiError,
  familyApi,
  isGuestMode,
  loadSession,
  saveFamilyCode,
  saveSession,
  setGuestMode,
} from "@/lib/familyClient";
import {
  CHEST_XP,
  MAX_STREAK_FREEZES,
  WORD_OF_DAY_XP,
  bumpDailyQuest,
  ensureToday,
  getWordOfDay,
  isAllQuestsDone,
  questsDone,
  bumpExtraQuest,
  type ExtraQuestId,
} from "@/features/quests/dailyQuest";
import confetti, { EFFECTS_CHANGED, isLightEffects, setLightEffects } from "@/lib/effects";

const FlashcardDeck3D = dynamic(
  () => import("@/features/flashcards/FlashcardDeck3D"),
  {
    loading: () => (
      <div className="clay-card p-8 text-center text-sm font-bold text-slate-500">
        Đang chuẩn bị bộ thẻ lật 3D...
      </div>
    ),
  }
);

const VocabularyGamesArena = dynamic(
  () => import("@/features/games/VocabularyGamesArena"),
  {
    loading: () => (
      <div className="clay-card p-8 text-center text-sm font-bold text-slate-500">
        Đang mở Đấu Trường Săn Sao...
      </div>
    ),
  }
);

const AiGrammarTutorPanel = dynamic(
  () =>
    import("@/features/ai-tutor/AiGrammarTutorPanel").then(
      (m) => m.AiGrammarTutorPanel
    ),
  {
    loading: () => (
      <div className="clay-card p-8 text-center text-sm font-bold text-slate-500">
        Đang kết nối Khoang Hải Đồ Ngữ Pháp AI...
      </div>
    ),
  }
);

const PersonalNotebookPanel = dynamic(
  () =>
    import("@/features/notebook/PersonalNotebookPanel").then(
      (m) => m.PersonalNotebookPanel
    ),
  {
    loading: () => (
      <div className="clay-card p-8 text-center text-sm font-bold text-slate-500">
        Đang mở Sổ Tay Kho Báu...
      </div>
    ),
  }
);

type NavTab =
  | "dictionary"
  | "lessons"
  | "study"
  | "islands"
  | "flashcards"
  | "games"
  | "tutor"
  | "notebook"
  | "treasure"
  | "explore"
  | "pets"
  | "family";

export default function HomePage(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<NavTab>("dictionary");
  const [lightEffects, setLightEffectsState] = useState(false);
  useEffect(() => {
    const sync = () => setLightEffectsState(isLightEffects());
    sync();
    window.addEventListener(EFFECTS_CHANGED, sync);
    return () => window.removeEventListener(EFFECTS_CHANGED, sync);
  }, []);
  const [progress, setProgress] = useState<LearnerProgress>(getDefaultProgress);
  const [savedWords, setSavedWords] = useState<SavedWordItem[]>([]);
  const [customApiKey, setCustomApiKey] = useState("");
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light");

  // Từ đang xem ở tab Tra Từ
  const [activeWord, setActiveWord] = useState<WordEntry>(
    ISLAND_TOPICS[0].words[1] // "curious"
  );
  const [seenWordsSession, setSeenWordsSession] = useState<Set<string>>(
    () => new Set(["curious"])
  );

  // Deck / Đảo khởi tạo khi chuyển sang Flashcard hoặc Game từ Bản Đồ
  const [flashcardDeckId, setFlashcardDeckId] = useState<string>(
    ISLAND_TOPICS[0].id
  );
  const [gameIslandId, setGameIslandId] = useState<string>(ISLAND_TOPICS[0].id);

  // Câu nói truyền động lực (từ Encouragement.docx)
  const [currentQuote, setCurrentQuote] = useState<EncouragementQuote>(
    ENCOURAGEMENT_QUOTES[0]
  );
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  // Thông báo cộng XP nổi & Modal Thăng Cấp 1..100
  const [xpToast, setXpToast] = useState<string | null>(null);
  const [levelUpTarget, setLevelUpTarget] = useState<number | null>(null);
  const [levelUpFrom, setLevelUpFrom] = useState<number>(1);

  // Đăng nhập gia đình: "loading" khi mới mở, "gate" là màn chọn bé, "ready" là đang học
  const [authState, setAuthState] = useState<"loading" | "gate" | "ready">("loading");
  const [session, setSession] = useState<FamilySession | null>(null);
  const [syncState, setSyncState] = useState<"idle" | "saving" | "error">("idle");
  // Chỉ đồng bộ lên máy chủ sau khi đã tải bản mới nhất về (tránh ghi đè dữ liệu học ở máy khác)
  const [remoteLoaded, setRemoteLoaded] = useState(false);

  useEffect(() => {
    const loadedProgress = loadProgress();
    const loadedSaved = loadSavedWords();
    const loadedKey = loadCustomGeminiKey();
    const loadedTheme = loadThemeMode();

    setProgress(loadedProgress);
    setSavedWords(loadedSaved);
    setCustomApiKey(loadedKey);
    setThemeMode(loadedTheme);
    document.documentElement.classList.toggle("dark", loadedTheme === "dark");

    // Chọn ngẫu nhiên 1 trong 100 câu truyền cảm hứng khi mở app
    const saved = loadSession();
    setCurrentQuote(getRandomQuote(undefined, saved?.member.grade));
    if (saved) {
      // Hiện ngay bản lưu trên máy, rồi lấy bản mới nhất từ máy chủ
      setSession(saved);
      const g = saved.member.grade;
      if (g) {
        setFlashcardDeckId(`g${g}-u1`);
        setGameIslandId(`g${g}-u1`);
      }
      setAuthState("ready");
      setShowWelcomeModal(shouldShowWelcomeToday());
      familyApi<{ data: MemberDataPayload | null }>("load", { token: saved.token })
        .then((res) => {
          if (res.data?.progress) {
            const adopted = adoptRemoteLearnerData(res.data.progress, res.data.savedWords);
            setProgress(adopted.progress);
            setSavedWords(adopted.savedWords);
          }
          setRemoteLoaded(true);
        })
        .catch((e: unknown) => {
          if (e instanceof FamilyApiError && e.status === 401) {
            saveSession(null);
            clearLocalLearnerData();
            setSession(null);
            setProgress(getDefaultProgress());
            setSavedWords([]);
            setAuthState("gate");
          } else {
            setSyncState("error");
          }
        });
    } else if (isGuestMode()) {
      setAuthState("ready");
      setShowWelcomeModal(shouldShowWelcomeToday());
    } else {
      setAuthState("gate");
    }
  }, []);

  /* ---------- Đồng bộ tiến độ lên máy chủ (chờ 1,5 giây sau thay đổi cuối) ---------- */
  useEffect(() => {
    if (authState !== "ready" || !session || !remoteLoaded) return;
    const timer = setTimeout(() => {
      setSyncState("saving");
      familyApi("save", { token: session.token, progress, savedWords })
        .then(() => setSyncState("idle"))
        .catch(() => setSyncState("error"));
    }, 1500);
    return () => clearTimeout(timer);
  }, [authState, session, remoteLoaded, progress, savedWords]);

  const handleLoggedIn = useCallback(
    (newSession: FamilySession, data: MemberDataPayload | null, migrateLocal: boolean) => {
      saveSession(newSession);
      setGuestMode(false);
      setSession(newSession);
      setRemoteLoaded(true);
      let nextProgress: LearnerProgress;
      let nextWords: SavedWordItem[];
      if (data?.progress) {
        const adopted = adoptRemoteLearnerData(data.progress, data.savedWords);
        nextProgress = adopted.progress;
        nextWords = adopted.savedWords;
      } else {
        if (!migrateLocal) clearLocalLearnerData();
        nextProgress = { ...loadProgress(), explorerName: newSession.member.name };
        nextWords = migrateLocal ? loadSavedWords() : [];
        saveProgress(nextProgress);
        saveSavedWords(nextWords);
      }
      setProgress(nextProgress);
      setSavedWords(nextWords);
      const g = newSession.member.grade;
      setCurrentQuote(getRandomQuote(undefined, g));
      setFlashcardDeckId(`g${g}-u1`);
      setGameIslandId(`g${g}-u1`);
      setActiveTab("dictionary");
      setAuthState("ready");
      setShowWelcomeModal(true);
    },
    []
  );

  const handleSwitchLearner = useCallback(async () => {
    if (session) {
      try {
        await familyApi("save", { token: session.token, progress, savedWords });
        await familyApi("logout", { token: session.token });
      } catch {
        // vẫn cho đổi người; dữ liệu mới nhất đã được đồng bộ trước đó
      }
      clearLocalLearnerData();
      saveSession(null);
      setSession(null);
      setRemoteLoaded(false);
      setProgress(getDefaultProgress());
      setSavedWords([]);
    }
    setGuestMode(false);
    setShowWelcomeModal(false);
    setAuthState("gate");
  }, [progress, savedWords, session]);

  const levelInfo = useMemo(
    () => calculateLevelInfo(progress.xp),
    [progress.xp]
  );

  /* ---------- Ngọc 💠 từ việc học (máy chủ chống nhận trùng) ---------- */
  const claimGems = useCallback(
    (kind: "study" | "badge" | "level", extra: Record<string, unknown>, label: string) => {
      if (!session) return;
      familyApi<{ gained: number; gems: number }>("claimGems", { token: session.token, kind, ...extra })
        .then((res) => {
          if (res.gained > 0) {
            const msg = `+${res.gained} 💠 Ngọc · ${label}`;
            window.setTimeout(() => {
              setXpToast(msg);
              window.setTimeout(() => setXpToast((curr) => (curr === msg ? null : curr)), 2800);
            }, 1400);
          }
        })
        .catch(() => undefined);
    },
    [session]
  );

  // Huy hiệu mới / lên cấp trong lúc học → thưởng Ngọc. Lần đầu thấy hồ sơ (hoặc vừa tải hồ sơ khác) chỉ ghi nhớ, không thưởng.
  const gemSeenRef = useRef<{ member: string; badges: Set<string>; level: number } | null>(null);
  useEffect(() => {
    if (!session) {
      gemSeenRef.current = null;
      return;
    }
    const cur = gemSeenRef.current;
    const badges = progress.unlockedBadges ?? [];
    const fresh = cur && cur.member === session.member.id ? badges.filter((b) => !cur.badges.has(b)) : null;
    if (!cur || cur.member !== session.member.id || fresh === null || fresh.length > 3 || levelInfo.level - cur.level > 3) {
      gemSeenRef.current = { member: session.member.id, badges: new Set(badges), level: levelInfo.level };
      return;
    }
    for (const b of fresh) {
      cur.badges.add(b);
      claimGems("badge", { id: b }, "Huy hiệu mới");
    }
    if (levelInfo.level > cur.level) {
      for (let l = cur.level + 1; l <= levelInfo.level; l++) claimGems("level", { id: String(l) }, `Lên cấp ${l}`);
      cur.level = levelInfo.level;
    }
  }, [session, progress.unlockedBadges, levelInfo.level, claimGems]);

  // Bản tiến độ mới nhất (đọc ngay khi bé bấm liên tục, trước khi React kịp vẽ lại)
  const progressRef = useRef(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  const awardXp = useCallback(
    (
      baseAmount: number,
      reason: string,
      statKey?:
        | "wordsLookedUp"
        | "flashcardsReviewed"
        | "gamesWon"
        | "sentencesChecked",
      /** Mã hoạt động: lần đầu đủ điểm, lặp lại ít dần, mỗi ngày chỉ tính 1 lần */
      activityKey?: string
    ) => {
      const today = getTodayIso();
      const reward = computeReward(progressRef.current, activityKey, baseAmount, today);
      const amount = reward.amount;

      if (amount <= 0) {
        const msg = reward.dailyCapReached
          ? `Hôm nay em đã nhận đủ điểm cho phần này rồi · ${reason}`
          : `Hôm nay đã tính điểm rồi, mai ôn tiếp nhé! · ${reason}`;
        setXpToast(msg);
        setTimeout(() => setXpToast((curr) => (curr === msg ? null : curr)), 2600);
        return;
      }

      // Ghi ngay vào bản mới nhất để bấm liên tục không được cộng 2 lần
      progressRef.current = {
        ...progressRef.current,
        xpHistory: recordActivity(progressRef.current.xpHistory, activityKey, today),
      };

      setProgress((prev) => {
        const prevLevel = calculateLevelInfo(prev.xp).level;
        const nextXp = prev.xp + amount;
        const nextLevelInfo = calculateLevelInfo(nextXp);

        const thisWeek = getWeekKey();
        const updated: LearnerProgress = {
          ...prev,
          xp: nextXp,
          weeklyXp: (prev.weekKey === thisWeek ? prev.weeklyXp : 0) + amount,
          weekKey: thisWeek,
          level: nextLevelInfo.level,
          xpHistory: recordActivity(prev.xpHistory, activityKey, today),
          studyLog: logStudyXp(prev.studyLog, today, amount),
          lastStudyDate: today,
          decayCheckedDate: today,
          wordsLookedUp:
            statKey === "wordsLookedUp"
              ? prev.wordsLookedUp + 1
              : prev.wordsLookedUp,
          flashcardsReviewed:
            statKey === "flashcardsReviewed"
              ? prev.flashcardsReviewed + 1
              : prev.flashcardsReviewed,
          gamesWon:
            statKey === "gamesWon" ? prev.gamesWon + 1 : prev.gamesWon,
          sentencesChecked:
            statKey === "sentencesChecked"
              ? prev.sentencesChecked + 1
              : prev.sentencesChecked,
          dailyQuest: bumpDailyQuest(prev.dailyQuest, statKey),
        };
        updated.unlockedBadges = evaluateUnlockedBadges(updated);
        saveProgress(updated);

        if (nextLevelInfo.level > prevLevel) {
          setLevelUpFrom(prevLevel);
          setLevelUpTarget(nextLevelInfo.level);
        }

        return updated;
      });

      const label =
        reward.nth > 1 ? `+${amount} XP · ${reason} (ôn lần ${reward.nth})` : `+${amount} XP · ${reason}`;
      setXpToast(label);
      setTimeout(() => {
        setXpToast((curr) => (curr === label ? null : curr));
      }, 2600);
    },
    []
  );

  // Tự cuộn: mở từ mới → cuộn tới thẻ từ; đổi mục → cuộn lên đầu nội dung
  const mainRef = useRef<HTMLElement>(null);
  const [wordFocusToken, setWordFocusToken] = useState(0);
  const wordFocusAtRef = useRef(0);
  const focusWordCard = useCallback(() => {
    wordFocusAtRef.current = Date.now();
    setWordFocusToken((t) => t + 1);
  }, []);
  const firstTabRenderRef = useRef(true);
  useEffect(() => {
    if (firstTabRenderRef.current) {
      firstTabRenderRef.current = false;
      return;
    }
    if (activeTab === "dictionary" && Date.now() - wordFocusAtRef.current < 800) return;
    scrollToSectionSoon(() => mainRef.current);
  }, [activeTab]);

  const handleSelectWordEntry = useCallback(
    (entry: WordEntry, isNewLookup: boolean) => {
      setActiveWord(entry);
      setActiveTab("dictionary");
      focusWordCard();

      const key = entry.word.toLowerCase();
      if (isNewLookup && !seenWordsSession.has(key)) {
        setSeenWordsSession((prev) => new Set(prev).add(key));
        playUiTone("xp", progress.soundEnabled);
        awardXp(10, `Khám phá từ "${entry.word}"`, "wordsLookedUp", activityKey("lk", entry.word));
      }
    },
    [awardXp, focusWordCard, progress.soundEnabled, seenWordsSession]
  );

  // Lần tra gần nhất (bỏ qua kết quả AI về muộn của từ cũ khi bé đã bấm sang từ khác)
  const lookupSeqRef = useRef(0);
  const [aiPendingWord, setAiPendingWord] = useState<string | null>(null);
  const [decayNoticeHidden, setDecayNoticeHidden] = useState(false);

  const handleQuickLookupWordString = useCallback(
    async (rawWord: string) => {
      const clean = rawWord.trim().toLowerCase();
      if (!clean) return;

      const seq = ++lookupSeqRef.current;
      setActiveTab("dictionary");
      const grade = session?.member.grade;
      const seed = findSeedWord(clean);
      // Có sẵn bản ngắn / bản cấp 2: hiện ngay cho bé đọc, AI viết xong sẽ thay vào
      if (seed && (seed.isLite || needsKidVersion(seed, grade))) {
        setActiveWord(seed);
        setAiPendingWord(clean);
        focusWordCard();
      }
      try {
        const result = await lookupWord(clean, customApiKey, grade);
        if (seq !== lookupSeqRef.current) return;
        if (result.entry) handleSelectWordEntry(result.entry, true);
      } finally {
        if (seq === lookupSeqRef.current) setAiPendingWord(null);
      }
    },
    [customApiKey, focusWordCard, handleSelectWordEntry, session?.member.grade]
  );

  const handlePreviewEntry = useCallback((entry: WordEntry) => {
    lookupSeqRef.current += 1;
    setAiPendingWord(null);
    setActiveWord(entry);
    focusWordCard();
  }, [focusWordCard]);

  /** Mở một từ: bé tiểu học gặp lời giải viết cho cấp 2 thì nhờ AI viết lại bản dễ hiểu */
  const handleOpenEntry = useCallback(
    (entry: WordEntry, isNewLookup: boolean) => {
      if (entry.isLite || needsKidVersion(entry, session?.member.grade)) {
        void handleQuickLookupWordString(entry.word);
      } else {
        handleSelectWordEntry(entry, isNewLookup);
      }
    },
    [handleQuickLookupWordString, handleSelectWordEntry, session?.member.grade]
  );

  // Bé tiểu học: thẻ từ mở sẵn là "Từ của ngày" theo lớp (thay cho "curious" của cấp 2)
  useEffect(() => {
    const grade = session?.member.grade;
    if (!isPrimaryGrade(grade)) return;
    setActiveWord((prev) =>
      prev.word === "curious" && !prev.forPrimary ? getWordOfDay(undefined, grade) : prev
    );
  }, [session?.member.grade]);

  const handleToggleSaveWord = useCallback(
    (entry: WordEntry) => {
      setSavedWords((prev) => {
        const exists = prev.some(
          (w) => w.entry.word.toLowerCase() === entry.word.toLowerCase()
        );
        let next: SavedWordItem[];
        if (exists) {
          next = prev.filter(
            (w) => w.entry.word.toLowerCase() !== entry.word.toLowerCase()
          );
        } else {
          next = [
            {
              entry,
              savedAt: Date.now(),
              isHard: false,
              srsStage: 1,
              nextReviewAt: Date.now() + 6 * 60 * 60 * 1000,
              reviewCount: 0,
            },
            ...prev,
          ];
          playUiTone("xp", progress.soundEnabled);
        }
        saveSavedWords(next);
        return next;
      });
    },
    [progress.soundEnabled]
  );

  const handleToggleHardWord = useCallback((entry: WordEntry) => {
    setSavedWords((prev) => {
      const idx = prev.findIndex(
        (w) => w.entry.word.toLowerCase() === entry.word.toLowerCase()
      );
      let next: SavedWordItem[];
      if (idx >= 0) {
        next = prev.map((item, i) =>
          i === idx ? { ...item, isHard: !item.isHard } : item
        );
      } else {
        next = [
          {
            entry,
            savedAt: Date.now(),
            isHard: true,
            srsStage: 1,
            nextReviewAt: Date.now(),
            reviewCount: 0,
          },
          ...prev,
        ];
      }
      saveSavedWords(next);
      return next;
    });
  }, []);

  const handleRateFlashcardWord = useCallback(
    (entry: WordEntry, rating: "forgot" | "good" | "easy") => {
      setSavedWords((prev) => {
        const idx = prev.findIndex(
          (w) => w.entry.word.toLowerCase() === entry.word.toLowerCase()
        );
        let next: SavedWordItem[];
        if (idx >= 0) {
          next = prev.map((item, i) =>
            i === idx ? updateSrsRating(item, rating) : item
          );
        } else {
          const baseItem: SavedWordItem = {
            entry,
            savedAt: Date.now(),
            isHard: rating === "forgot",
            srsStage: 0,
            nextReviewAt: Date.now(),
            reviewCount: 0,
          };
          next = [updateSrsRating(baseItem, rating), ...prev];
        }
        saveSavedWords(next);
        return next;
      });
    },
    []
  );

  /** Đếm một thử thách hằng ngày (khám phá, bài học, học bài...) */
  const bumpQuest = useCallback((id: ExtraQuestId) => {
    setProgress((prev) => {
      const updated: LearnerProgress = { ...prev, dailyQuest: bumpExtraQuest(prev.dailyQuest, id) };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const handleCompleteIslandGame = useCallback(
    (islandId: string, starsEarned: number, xpEarned: number, gameMode: "quiz" | "match" = "quiz") => {
      setProgress((prev) => {
        const currentStars = prev.islandStars[islandId] ?? 0;
        const updated: LearnerProgress = {
          ...prev,
          islandStars: {
            ...prev.islandStars,
            [islandId]: Math.max(currentStars, starsEarned),
          },
        };
        saveProgress(updated);
        return updated;
      });
      awardXp(
        xpEarned,
        "Hoàn thành thử thách Đấu Trường Mini-Game",
        "gamesWon",
        activityKey(`game-${gameMode}`, islandId)
      );
    },
    [awardXp]
  );

  const handleMistake = useCallback((question: Question, unitId: string, part: string) => {
    setProgress((prev) => {
      const updated: LearnerProgress = {
        ...prev,
        mistakes: addMistakes(prev.mistakes, [{ q: question, unitId, part }], getTodayIso()),
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const handleMistakeFixed = useCallback((id: string) => {
    setProgress((prev) => {
      if (!prev.mistakes?.some((m) => m.id === id)) return prev;
      const updated: LearnerProgress = { ...prev, mistakes: removeMistakes(prev.mistakes, [id]) };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const handleReviewFinished = useCallback(
    (fixed: number) => {
      if (fixed > 0) {
        awardXp(Math.min(20, 5 + fixed * 2), `Sửa ${fixed} lỗi sai trong Sổ lỗi sai`, undefined, activityKey("review", getTodayIso()));
        emitPraise(
          fixed === 1
            ? { en: "You fixed an old mistake. Great memory!", vi: "Em đã sửa đúng 1 lỗi cũ — nhớ giỏi lắm!" }
            : { en: `You fixed ${fixed} old mistakes. Super memory!`, vi: `Em đã sửa đúng ${fixed} lỗi cũ — trí nhớ siêu đỉnh!` }
        );
      }
    },
    [awardXp]
  );

  const handleLessonComplete = useCallback(
    (unit: LessonUnit, part: LessonPart, percent: number) => {
      const key = `${unit.id}:${part}`;
      const oldBest = progress.lessonScores?.[key] ?? -1;
      if (percent === 100 && oldBest < 100) {
        emitPraise({ en: "A perfect 100%! Amazing!", vi: `Điểm tuyệt đối 100% ở Unit ${unit.unitNo} — xuất sắc!` });
      } else if (oldBest >= 0 && percent > oldBest) {
        emitPraise({ en: `You beat your old score: ${oldBest}% → ${percent}%!`, vi: `Em đã vượt điểm cũ: ${oldBest}% → ${percent}%. Tiến bộ rõ luôn!` });
      }
      setProgress((prev) => {
        const best = prev.lessonScores?.[key] ?? -1;
        if (percent <= best) return prev;
        const updated: LearnerProgress = {
          ...prev,
          lessonScores: { ...(prev.lessonScores ?? {}), [key]: percent },
        };
        saveProgress(updated);
        return updated;
      });
      if (percent >= LESSON_PASS) {
        bumpQuest("lesson");
        const names: Record<LessonPart, string> = {
          vocab: "Từ vựng",
          grammar: "Mẫu câu",
          sound: "Phát âm",
          listening: "Nghe",
          reading: "Đọc hiểu",
          speaking: "Luyện nói",
          test: "Kiểm tra",
        };
        awardXp(
          LESSON_XP[part],
          `Bài học Unit ${unit.unitNo} · ${names[part]}`,
          part === "test" ? "gamesWon" : undefined,
          activityKey("ls", key)
        );
      }
    },
    [awardXp, bumpQuest, progress.lessonScores]
  );

  const handleBossResult = useCallback(
    (deckId: string, won: boolean) => {
      if (!won) {
        awardXp(10, "Dũng cảm đấu Boss", undefined, activityKey("boss-try", deckId));
        return;
      }
      const firstTime = !progress.bossDefeated.includes(deckId);
      setProgress((prev) => {
        const updated: LearnerProgress = {
          ...prev,
          bossDefeated: prev.bossDefeated.includes(deckId)
            ? prev.bossDefeated
            : [...prev.bossDefeated, deckId],
          islandStars: { ...prev.islandStars, [deckId]: 3 },
        };
        saveProgress(updated);
        return updated;
      });
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
      }
      awardXp(100, firstTime ? "Lần đầu hạ gục Boss" : "Hạ gục Boss", "gamesWon", activityKey("boss", deckId));
    },
    [awardXp, progress.bossDefeated]
  );

  // Kết quả rương đang hiện (null = không mở hộp thoại)
  const [chestResult, setChestResult] = useState<ChestResult | null>(null);
  const [coinBalance, setCoinBalance] = useState<number | null>(null);
  const chestBusyRef = useRef(false);

  const [studyLimits, setStudyLimits] = useState<StudyLimits>(() => defaultLimits());
  const [hasParentPin, setHasParentPin] = useState(false);
  // Rương Tuần + Mốc chăm chỉ (từ máy chủ)
  const [rhythm, setRhythm] = useState<RhythmInfo | null>(null);

  const applyRhythm = useCallback((info: RhythmInfo) => {
    setRhythm(info);
    setProgress((prev) => {
      if ((prev.chestDays ?? 0) >= info.chestDays) return prev;
      const updated = { ...prev, chestDays: info.chestDays };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const refreshWallet = useCallback(() => {
    setStudyLimits(defaultLimits(session?.member.grade));
    if (!session) return;
    familyApi<{ balance: number; limits: StudyLimits; hasParentPin: boolean } & RhythmInfo>("walletState", {
      token: session.token,
    })
      .then((res) => {
        setCoinBalance(res.balance);
        setStudyLimits(res.limits);
        setHasParentPin(res.hasParentPin);
        applyRhythm(res);
      })
      .catch(() => undefined);
  }, [session, applyRhythm]);

  const handleStoryBest = useCallback(
    (storyId: string, xp: number) => {
      if ((progressRef.current.storiesBest ?? []).includes(storyId)) return;
      setProgress((prev) => {
        const updated: LearnerProgress = {
          ...prev,
          storiesBest: [...(prev.storiesBest ?? []).filter((d) => d !== storyId), storyId],
        };
        saveProgress(updated);
        return updated;
      });
      awardXp(xp, "Kết thúc vàng trong Truyện chọn lối", undefined, `story:${storyId}`);
    },
    [awardXp]
  );

  const handleExploreComplete = useCallback(
    (xp: number, reason: string) => {
      const today = getTodayIso();
      if ((progressRef.current.exploreDone ?? []).includes(today)) return;
      setProgress((prev) => {
        const updated: LearnerProgress = {
          ...prev,
          exploreDone: [...(prev.exploreDone ?? []).filter((d) => d !== today), today].slice(-60),
        };
        saveProgress(updated);
        return updated;
      });
      awardXp(xp, reason, undefined, `explore:${today}`);
      bumpQuest("explore");
    },
    [awardXp, bumpQuest]
  );

  const handleSaveGratitude = useCallback(
    (entry: GratitudeEntry) => {
      const first = !(progressRef.current.gratitude ?? []).some((e) => e.date === entry.date);
      setProgress((prev) => {
        const updated: LearnerProgress = {
          ...prev,
          gratitude: [...(prev.gratitude ?? []).filter((e) => e.date !== entry.date), entry].slice(-60),
        };
        saveProgress(updated);
        return updated;
      });
      if (first) {
        awardXp(GRATITUDE_XP, "Nhật ký biết ơn", undefined, `gratitude:${entry.date}`);
        bumpQuest("gratitude");
      }
    },
    [awardXp, bumpQuest]
  );

  const handleStudyMinutes = useCallback((date: string, minutes: number) => {
    setProgress((prev) => {
      if ((prev.studyMinutes?.[date] ?? 0) >= minutes) return prev;
      const kept = Object.entries(prev.studyMinutes ?? {})
        .filter(([d]) => d !== date)
        .sort(([a], [b]) => (a < b ? 1 : -1))
        .slice(0, 29);
      const updated: LearnerProgress = {
        ...prev,
        studyMinutes: { ...Object.fromEntries(kept), [date]: minutes },
      };
      saveProgress(updated);
      return updated;
    });
  }, []);

  useEffect(() => {
    setCoinBalance(null);
    refreshWallet();
  }, [refreshWallet]);

  const handleClaimChest = useCallback(() => {
    const dq = ensureToday(progress.dailyQuest);
    if (!isAllQuestsDone(dq) || dq.chestClaimed || chestBusyRef.current) return;
    const markClaimed = (serverChestDays?: number) => {
      setProgress((prev) => {
        const updated: LearnerProgress = {
          ...prev,
          dailyQuest: { ...ensureToday(prev.dailyQuest), chestClaimed: true },
          streakFreezes: Math.min(MAX_STREAK_FREEZES, prev.streakFreezes + 1),
          chestDays: Math.max(serverChestDays ?? 0, (prev.chestDays ?? 0) + 1),
        };
        saveProgress(updated);
        return updated;
      });
      awardXp(CHEST_XP, "Mở Rương Kho Báu hằng ngày");
    };
    if (!session) {
      // Học thử: không có tiền vàng nhưng vẫn mở trang phục theo Mốc chăm chỉ
      const before = progressRef.current.chestDays ?? 0;
      const reached = MILESTONES.filter((m) => before < m.days && before + 1 >= m.days);
      setChestResult({ coins: null, xp: CHEST_XP, guest: true, milestones: reached });
      markClaimed();
      return;
    }
    // Máy chủ quyết định số tiền vàng; chỉ đánh dấu đã mở khi máy chủ trả lời
    chestBusyRef.current = true;
    setChestResult({ coins: null, xp: CHEST_XP });
    familyApi<{ coins: number; balance: number; milestones?: Milestone[]; card?: CardDrop | null; gems?: number } & RhythmInfo>("openChest", {
      token: session.token,
      questsDone: questsDone(dq),
    })
      .then((res) => {
        setChestResult({
          coins: res.coins,
          balance: res.balance,
          xp: CHEST_XP,
          milestones: res.milestones,
          card: res.card,
          gems: res.gems,
        });
        markClaimed(res.chestDays);
        if (typeof res.weekDays === "number") applyRhythm(res);
      })
      .catch((e: unknown) => {
        setChestResult({
          coins: null,
          xp: 0,
          error: `${(e as Error).message} Rương vẫn chờ em, lát nữa bấm mở lại nhé!`,
        });
      })
      .finally(() => {
        chestBusyRef.current = false;
      });
  }, [applyRhythm, awardXp, progress.dailyQuest, session]);

  const handleClaimWeekly = useCallback(() => {
    if (!session || chestBusyRef.current) return;
    chestBusyRef.current = true;
    setChestResult({ coins: null, xp: WEEKLY_XP, variant: "weekly" });
    familyApi<{ coins: number; balance: number; card?: CardDrop; gems?: number } & RhythmInfo>("openWeeklyChest", {
      token: session.token,
    })
      .then((res) => {
        setChestResult({ coins: res.coins, balance: res.balance, xp: WEEKLY_XP, variant: "weekly", card: res.card, gems: res.gems });
        applyRhythm(res);
        awardXp(WEEKLY_XP, "Mở Rương Tuần");
      })
      .catch((e: unknown) => {
        setChestResult({ coins: null, xp: 0, variant: "weekly", error: (e as Error).message });
        refreshWallet();
      })
      .finally(() => {
        chestBusyRef.current = false;
      });
  }, [applyRhythm, awardXp, refreshWallet, session]);

  const handleOpenWordOfDay = useCallback(() => {
    const word = getWordOfDay(undefined, session?.member.grade);
    const dq = ensureToday(progress.dailyQuest);
    if (!dq.wordOfDayDone) {
      setProgress((prev) => {
        const updated: LearnerProgress = {
          ...prev,
          dailyQuest: { ...ensureToday(prev.dailyQuest), wordOfDayDone: true },
          wordOfDayCount: (prev.wordOfDayCount ?? 0) + 1,
        };
        saveProgress(updated);
        return updated;
      });
      awardXp(WORD_OF_DAY_XP, "Học Từ Của Ngày");
    }
    handleOpenEntry(word, true);
  }, [awardXp, handleOpenEntry, progress.dailyQuest, session?.member.grade]);

  const toggleSound = useCallback(() => {
    setProgress((prev) => {
      const updated = { ...prev, soundEnabled: !prev.soundEnabled };
      saveProgress(updated);
      return updated;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      const next = prev === "light" ? "dark" : "light";
      saveThemeMode(next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "dictionary", label: "Tra Từ AI", icon: Search },
    { id: "lessons", label: "Bài Học", icon: GraduationCap },
    { id: "study", label: "Học Bài", icon: BookOpen },
    { id: "islands", label: "Đảo Từ Vựng", icon: Compass },
    { id: "flashcards", label: "3D Flashcard", icon: Layers },
    { id: "games", label: "Mini-Game", icon: Gamepad2 },
    { id: "tutor", label: "Gia Sư AI", icon: Bot },
    {
      id: "notebook",
      label: "Sổ Tay & Cấp Độ",
      icon: Bookmark,
      badge: savedWords.length > 0 ? savedWords.length : undefined,
    },
    { id: "explore", label: "Khám Phá", icon: HeartHandshake },
    { id: "pets", label: "Bạn Đồng Hành", icon: PawPrint },
    {
      id: "treasure",
      label: "Kho Báu",
      icon: Coins,
    },
    { id: "family", label: "Thi Đấu", icon: Trophy },
  ];

  const equippedOutfit = isOutfitUnlocked(progress.outfit, levelInfo.level, progress.chestDays ?? 0)
    ? progress.outfit
    : "captain";

  if (authState === "loading") {
    return <div className="min-h-screen" />;
  }

  if (authState === "gate") {
    return (
      <FamilyGate
        onLoggedIn={handleLoggedIn}
        onGuest={() => {
          setGuestMode(true);
          setProgress(loadProgress());
          setSavedWords(loadSavedWords());
          setAuthState("ready");
        }}
      />
    );
  }

  return (
    <LevelContext.Provider value={levelInfo.level}>
    <OutfitContext.Provider value={equippedOutfit}>
    <div className="min-h-screen pb-14">
      {/* Thanh điều hướng nổi Claymorphism */}
      <header className="relative z-40 mx-auto mt-3 max-w-6xl px-3 sm:sticky sm:top-3 sm:mt-0 sm:px-5">
        <div className="clay-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
          {/* Thương hiệu & Linh vật */}
          <div className="flex items-center gap-2.5">
            <StarFoxMascot mood="happy" size={46} />
            <div>
              <h1 className="text-lg font-extrabold leading-tight text-sky-700 dark:text-sky-300 sm:text-xl">
                eDict <span className="text-amber-500">Ánh Sao</span>
              </h1>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Hải trình Tiếng Anh cho bé
              </p>
            </div>
          </div>

          {/* Người đang học + nút đổi người */}
          <button
            type="button"
            onClick={() => void handleSwitchLearner()}
            title={session ? "Đổi người học (đăng xuất)" : "Đăng nhập hồ sơ gia đình"}
            className="clay-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-800 dark:text-slate-100"
          >
            <span className="text-xl">{session?.member.avatar ?? "👤"}</span>
            <span className="max-w-24 truncate font-extrabold">
              {session?.member.name ?? "Đăng nhập"}
            </span>
            {session ? (
              <span
                title={syncState === "error" ? "Chưa lưu được lên máy chủ, sẽ thử lại" : "Đã lưu lên máy chủ"}
                className={`h-2 w-2 rounded-full ${syncState === "error" ? "bg-rose-500" : syncState === "saving" ? "bg-amber-400" : "bg-emerald-500"}`}
              />
            ) : null}
            <LogOut className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {/* Thanh trạng thái Level 1..100, XP, Streak & Điều khiển */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Chuỗi ngày học Streak */}
            <div
              title="Chuỗi ngày học liên tiếp"
              className="inline-flex items-center gap-1 rounded-2xl border-2 border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-extrabold text-orange-800 dark:border-orange-800/60 dark:bg-orange-950/40 dark:text-orange-300"
            >
              <Flame className="h-4 w-4 fill-orange-500 text-orange-500" />
              <span>{progress.streakDays} ngày</span>
            </div>

            {session && coinBalance !== null ? (
              <WalletChip
                balance={coinBalance}
                soundEnabled={progress.soundEnabled}
                onClick={() => setActiveTab("treasure")}
              />
            ) : null}

            {/* Cấp độ 1..100 & Thanh tiến trình XP */}
            <button
              type="button"
              onClick={() => setActiveTab("notebook")}
              title="Xem chi tiết lộ trình 100 Level & Huy hiệu"
              className="cursor-pointer rounded-2xl border-2 border-amber-300 bg-amber-50/90 px-3.5 py-1.5 text-left transition hover:brightness-105 dark:border-amber-500/40 dark:bg-amber-950/30"
            >
              <div className="flex items-center justify-between gap-3 text-xs font-extrabold text-amber-950 dark:text-amber-200">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
                  Lv.{levelInfo.level}/100
                </span>
                <span className="text-[11px] text-sky-800 dark:text-sky-300">
                  {levelInfo.level >= 100
                    ? "MAX"
                    : `${levelInfo.currentLevelXp}/${levelInfo.xpNeededForNext} XP`}
                </span>
              </div>
              <div className="mt-1 h-2 w-28 overflow-hidden rounded-full bg-amber-200/70 dark:bg-slate-800 sm:w-36">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-sky-500 transition-all duration-300"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
            </button>

            {/* Bật / Tắt Âm Thanh */}
            <button
              type="button"
              onClick={() => setLightEffects(!lightEffects)}
              aria-label={lightEffects ? "Bật lại hiệu ứng đầy đủ" : "Chuyển sang hiệu ứng nhẹ"}
              title={
                lightEffects
                  ? "Hiệu ứng NHẸ: ít pháo giấy, không rung máy"
                  : "Hiệu ứng ĐẦY ĐỦ: pháo giấy, rung nhẹ khi mở rương"
              }
              className="clay-btn-ghost flex h-10 w-10 items-center justify-center text-slate-700 dark:text-slate-200"
            >
              <Sparkles className={`h-4 w-4 ${lightEffects ? "text-slate-400" : "text-amber-500"}`} />
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={
                progress.soundEnabled ? "Tắt hiệu ứng âm thanh" : "Bật hiệu ứng âm thanh"
              }
              title={
                progress.soundEnabled
                  ? "Âm thanh đang BẬT (nhạc chiến thắng khi lên Level)"
                  : "Âm thanh đang TẮT"
              }
              className="clay-btn-ghost flex h-10 w-10 items-center justify-center text-slate-700 dark:text-slate-200"
            >
              {progress.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {/* Đổi giao diện Sáng / Đêm Đầy Sao */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Chuyển chế độ Sáng / Đêm Đầy Sao"
              title="Chuyển chế độ Sáng / Đêm Đầy Sao"
              className="clay-btn-ghost flex h-10 w-10 items-center justify-center text-slate-700 dark:text-slate-200"
            >
              {themeMode === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" />
              )}
            </button>
          </div>
        </div>

        {/* Thanh Tab Chức Năng */}
        <nav
          aria-label="Điều hướng tính năng chính"
          className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6"
        >
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 px-2 py-1 text-xs sm:px-3 sm:text-sm ${
                  active
                    ? "clay-btn-primary"
                    : "clay-btn-ghost text-slate-700 dark:text-slate-200"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="text-center leading-tight sm:truncate">{tab.label}</span>
                {tab.badge !== undefined ? (
                  <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[11px] font-extrabold text-slate-900">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Khối nội dung chính */}
      <main ref={mainRef} className="mx-auto mt-5 max-w-6xl space-y-6 px-3 sm:px-5">
        {/* Góc Hải Đăng Truyền Cảm Hứng cố định hài hòa đầu trang */}
        <EncouragementBeaconCard
          quote={currentQuote}
          onNextQuote={() => setCurrentQuote(getRandomQuote(currentQuote.id, session?.member.grade))}
          onSelectWord={(w) => void handleQuickLookupWordString(w)}
        />

        {progress.lastDecay && progress.lastDecay.date === getTodayIso() && !decayNoticeHidden ? (
          <div
            role="status"
            className="clay-card flex flex-wrap items-center gap-3 border-amber-300 bg-amber-50/90 p-4 dark:bg-amber-950/30"
          >
            <span className="text-3xl" aria-hidden>🦊</span>
            <p className="min-w-0 flex-1 text-sm font-semibold text-amber-950 dark:text-amber-100">
              Cáo Sao nhớ em lắm! Em đã nghỉ học {progress.lastDecay.days + DECAY_GRACE_DAYS} ngày nên bị trừ{" "}
              <strong>{progress.lastDecay.amount} XP</strong>. Học ngay hôm nay để lấy lại điểm nhé — ngày nào cũng học
              thì không bao giờ bị trừ đâu!
            </p>
            <button
              type="button"
              onClick={() => setDecayNoticeHidden(true)}
              className="clay-btn-ghost px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
            >
              Em hiểu rồi
            </button>
          </div>
        ) : null}

        {activeTab === "dictionary" ? (
          <DailyQuestCard
            progress={progress}
            onOpenWordOfDay={handleOpenWordOfDay}
            onClaimChest={handleClaimChest}
            weekly={session && rhythm ? { days: rhythm.weekDays, claimed: rhythm.weeklyClaimed } : null}
            onClaimWeekly={handleClaimWeekly}
            onGoTo={(tab) => setActiveTab(tab)}
            learnerGrade={session?.member.grade}
          />
        ) : null}

        {/* Chuyển đổi màn hình theo Tab */}
        {activeTab === "dictionary" ? (
          <DictionaryPanel
            activeWord={activeWord}
            onSelectWordEntry={handleSelectWordEntry}
            savedWords={savedWords}
            onToggleSaveWord={handleToggleSaveWord}
            onToggleHardWord={handleToggleHardWord}
            customApiKey={customApiKey}
            onOpenSettings={() => setActiveTab("notebook")}
            soundEnabled={progress.soundEnabled}
            onEarnXp={(amt, reason, key, activity) => awardXp(amt, reason, key, activity)}
            learnerGrade={session?.member.grade}
            onPreviewEntry={handlePreviewEntry}
            aiPending={aiPendingWord !== null}
            focusToken={wordFocusToken}
          />
        ) : null}

        {activeTab === "lessons" ? (
          <LessonsPanel
            key={session?.member.id ?? "guest"}
            learnerGrade={session?.member.grade}
            soundEnabled={progress.soundEnabled}
            lessonScores={progress.lessonScores ?? {}}
            onLessonComplete={handleLessonComplete}
            mistakes={progress.mistakes ?? []}
            onMistake={handleMistake}
            onMistakeFixed={handleMistakeFixed}
            onReviewFinished={handleReviewFinished}
          />
        ) : null}

        {activeTab === "islands" ? (
          <IslandMapSection
            key={session?.member.id ?? "guest"}
            learnerGrade={session?.member.grade}
            islandStars={progress.islandStars}
            onOpenWordInDictionary={(entry) => handleOpenEntry(entry, true)}
            onStartIslandFlashcards={(islandId) => {
              setFlashcardDeckId(islandId);
              setActiveTab("flashcards");
            }}
            onStartIslandGame={(islandId) => {
              setGameIslandId(islandId);
              setActiveTab("games");
            }}
          />
        ) : null}

        {activeTab === "flashcards" ? (
          <FlashcardDeck3D
            initialDeckId={flashcardDeckId}
            savedWords={savedWords}
            onRateWord={handleRateFlashcardWord}
            soundEnabled={progress.soundEnabled}
            onEarnXp={(amt, reason, key, activity) => awardXp(amt, reason, key, activity)}
          />
        ) : null}

        {activeTab === "games" ? (
          <VocabularyGamesArena
            initialIslandId={gameIslandId}
            soundEnabled={progress.soundEnabled}
            onCompleteIslandGame={handleCompleteIslandGame}
            bossDefeated={progress.bossDefeated}
            onBossResult={handleBossResult}
          />
        ) : null}

        {activeTab === "tutor" ? (
          <AiGrammarTutorPanel
            customApiKey={customApiKey}
            onOpenSettings={() => setActiveTab("notebook")}
            soundEnabled={progress.soundEnabled}
            onEarnXp={(amt, reason, key) => {
              awardXp(amt, reason, undefined, key);
              bumpQuest("tutor");
            }}
            learnerGrade={session?.member.grade}
          />
        ) : null}

        {activeTab === "notebook" ? (
          <OutfitWardrobe
            progress={progress}
            levelInfo={levelInfo}
            onChangeOutfit={(id) => {
              setProgress((prev) => {
                const updated = { ...prev, outfit: id };
                saveProgress(updated);
                return updated;
              });
            }}
          />
        ) : null}

        {activeTab === "notebook" ? (
          <PersonalNotebookPanel
            progress={progress}
            levelInfo={levelInfo}
            savedWords={savedWords}
            customApiKey={customApiKey}
            onSaveCustomApiKey={(k) => {
              const cleaned = sanitizeGeminiKey(k);
              saveCustomGeminiKey(cleaned);
              setCustomApiKey(cleaned);
            }}
            onUpdateExplorerName={(name) => {
              setProgress((prev) => {
                const updated = { ...prev, explorerName: name };
                saveProgress(updated);
                return updated;
              });
            }}
            onOpenWordInDictionary={(entry) => handleOpenEntry(entry, false)}
            onToggleHardWord={handleToggleHardWord}
            onRemoveSavedWord={(word) => {
              setSavedWords((prev) => {
                const next = prev.filter(
                  (w) => w.entry.word.toLowerCase() !== word.toLowerCase()
                );
                saveSavedWords(next);
                return next;
              });
            }}
            onExportBackup={() =>
              exportTreasureBackupCode(progress, savedWords)
            }
            onImportBackup={(code) => {
              const restored = importTreasureBackupCode(code);
              setProgress(restored.progress);
              setSavedWords(restored.savedWords);
            }}
          />
        ) : null}
        {activeTab === "study" ? (
          <StudyPanel
            owner={session ? `${session.code}:${session.member.id}` : "guest"}
            session={session}
            grade={session?.member.grade}
            customApiKey={customApiKey}
            soundEnabled={progress.soundEnabled}
            onRunComplete={({ docId, title, correct, total }) => {
              awardXp(15 + correct * 2, `Học Bài: ${title.slice(0, 40)}`, undefined, activityKey("study", docId));
              if (total >= 5) {
                bumpQuest("study");
                claimGems("study", { pct: Math.round((correct / total) * 100) }, "Học Bài");
              }
            }}
          />
        ) : null}
        {activeTab === "pets" ? (
          <PetsPanel
            key={session?.member.id ?? "guest"}
            session={session}
            progress={progress}
            soundEnabled={progress.soundEnabled}
            onRequireLogin={() => void handleSwitchLearner()}
          />
        ) : null}
        {activeTab === "explore" ? (
          <ExplorePanel
            key={session?.member.id ?? "guest"}
            today={getTodayIso()}
            session={session}
            grade={session?.member.grade}
            soundEnabled={progress.soundEnabled}
            customApiKey={customApiKey}
            exploreDone={progress.exploreDone ?? []}
            gratitude={progress.gratitude ?? []}
            onExploreComplete={handleExploreComplete}
            onSaveGratitude={handleSaveGratitude}
            storiesBest={progress.storiesBest ?? []}
            onStoryBest={handleStoryBest}
            onRequireLogin={() => void handleSwitchLearner()}
          />
        ) : null}
        {activeTab === "treasure" ? (
          <TreasurePanel
            key={session?.member.id ?? "guest"}
            session={session}
            soundEnabled={progress.soundEnabled}
            onBalance={setCoinBalance}
            onRequireLogin={() => void handleSwitchLearner()}
          />
        ) : null}
        {activeTab === "family" && session ? (
          <ArenaPanel
            key={session.member.id + session.code}
            session={session}
            soundEnabled={progress.soundEnabled}
            xpHistory={progress.xpHistory}
            onEarnXp={(amt, reason, key) => {
              awardXp(amt, reason, key.startsWith("duelwin:") ? undefined : "gamesWon", key);
              if (!key.startsWith("duelwin:")) bumpQuest("arena");
            }}
          />
        ) : null}
        {activeTab === "family" ? (
          <LeaderboardPanel
            session={session}
            progress={progress}
            onRequireLogin={() => void handleSwitchLearner()}
            onFamilyChanged={(next) => {
              saveSession(next);
              saveFamilyCode(next.code);
              setSession(next);
            }}
          />
        ) : null}
        {activeTab === "family" && session ? <ParentPanel key={session.code} session={session} /> : null}
      </main>

      {/* Thông báo +XP lấp lánh góc dưới */}
      {xpToast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-2xl border-2 border-amber-400 bg-amber-300 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg"
        >
          <Sparkles className="h-4 w-4 text-amber-800" />
          <span>{xpToast}</span>
        </div>
      ) : null}

      {/* Hộp thoại chào mừng truyền cảm hứng khi mở ứng dụng */}
      <WelcomeInspirationModal
        quote={currentQuote}
        explorerName={progress.explorerName}
        level={levelInfo.level}
        isNewcomer={progress.xp === 0}
        isOpen={showWelcomeModal}
        onClose={() => setShowWelcomeModal(false)}
        onNextQuote={() => setCurrentQuote(getRandomQuote(currentQuote.id, session?.member.grade))}
        onSelectWord={(w) => void handleQuickLookupWordString(w)}
      />

      <StudyTimeGuard
        who={session ? `${session.code}:${session.member.id}` : "guest"}
        limits={studyLimits}
        session={session}
        hasParentPin={hasParentPin}
        soundEnabled={progress.soundEnabled}
        syncedMinutesToday={progress.studyMinutes?.[getTodayIso()] ?? 0}
        onMinutes={handleStudyMinutes}
      />

      <PresencePing token={session?.token} tab={activeTab} />

      <CompanionBuddy key={session?.member.id ?? "guest"} session={session} soundEnabled={progress.soundEnabled} />

      <ChestOpenModal
        result={chestResult}
        soundEnabled={progress.soundEnabled}
        onClose={() => {
          // Đóng rương xong tiền vàng mới "bay" vào ví trên đầu trang
          if (typeof chestResult?.balance === "number") setCoinBalance(chestResult.balance);
          setChestResult(null);
        }}
        onGoTreasure={
          session
            ? () => {
                if (typeof chestResult?.balance === "number") setCoinBalance(chestResult.balance);
                setChestResult(null);
                setActiveTab("treasure");
              }
            : undefined
        }
      />

      {/* Modal ăn mừng lên cấp (1..100) kèm nhạc chiến thắng Am-thanh-chien-thang.mp3 */}
      <LevelUpModal
        newLevel={chestResult ? null : levelUpTarget}
        prevLevel={levelUpFrom}
        soundEnabled={progress.soundEnabled}
        onClose={() => setLevelUpTarget(null)}
        learnerGrade={session?.member.grade}
      />
    </div>
    </OutfitContext.Provider>
    </LevelContext.Provider>
  );
}
