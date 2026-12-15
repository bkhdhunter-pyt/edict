"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, FileUp, Loader2, RefreshCw, Trash2, Volume2, X } from "lucide-react";
import confetti from "@/lib/effects";
import { emitMood, emitPraise } from "@/lib/pets";
import { playComboSound, playUiTone, speakEnglishText } from "@/lib/sound";
import { getTodayIso } from "@/lib/storage";
import { scrollToSectionSoon } from "@/lib/scroll";
import type { FamilySession } from "@/lib/familyClient";
import { CompanionSprite, EggSprite } from "@/features/pets/CompanionSprite";
import { useActiveCompanion, type ActiveCompanion } from "@/features/pets/useActiveCompanion";
import {
  DIFFICULTY_VI,
  LEVEL_INFO,
  MAX_UPLOAD_BYTES,
  REVIEW_DAYS,
  RUN_SIZE,
  dueCount,
  masteryByLevel,
  pickRun,
  updateStat,
  type RunQuestion,
  type StudyDifficulty,
  type StudyDoc,
  type StudyLevel,
  type StudyPack,
} from "@/lib/studyQuiz";

/* ---------- Lưu thư viện tài liệu trên máy (mỗi bé một ngăn) ---------- */

const MAX_DOCS = 12;
const storeKey = (owner: string) => `edict_study_v1:${owner}`;

function loadDocs(owner: string): StudyDoc[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storeKey(owner));
    const list = raw ? (JSON.parse(raw) as StudyDoc[]) : [];
    return Array.isArray(list) ? list.filter((d) => d && Array.isArray(d.questions)) : [];
  } catch {
    return [];
  }
}

function saveDocs(owner: string, docs: StudyDoc[]): boolean {
  try {
    window.localStorage.setItem(storeKey(owner), JSON.stringify(docs.slice(0, MAX_DOCS)));
    return true;
  } catch {
    return false;
  }
}

/* ---------- Đọc tệp ---------- */

interface Upload {
  name: string;
  mime: string;
  data: string;
  size: number;
}

function readAsBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ""));
    reader.onerror = () => reject(new Error("Không đọc được tệp."));
    reader.readAsDataURL(file);
  });
}

/** Ảnh chụp điện thoại thường rất nặng: thu nhỏ về tối đa 1600px, nén JPEG */
async function shrinkImage(file: File): Promise<Upload> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Ảnh không mở được."));
      el.src = url;
    });
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/jpeg", 0.82).replace(/^data:[^,]*,/, "");
    return { name: file.name, mime: "image/jpeg", data, size: Math.round((data.length * 3) / 4) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function prepareFile(file: File): Promise<Upload> {
  if (file.type.startsWith("image/") && file.type !== "image/gif") return shrinkImage(file);
  const mime =
    file.type ||
    (/\.docx$/i.test(file.name)
      ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      : /\.pdf$/i.test(file.name)
        ? "application/pdf"
        : "text/plain");
  return { name: file.name, mime, data: await readAsBase64(file), size: file.size };
}

const ACCEPT = ".pdf,.docx,.txt,.md,image/*";
/** Bạn học cùng bé: bạn đồng hành đã nở (tên bé đặt / tên mặc định), hoặc "Bạn Đồng Hành" khi trứng chưa nở */
interface Helper {
  name: string;
  active: ActiveCompanion | null;
}
const HelperCtx = createContext<Helper>({ name: "Bạn Đồng Hành", active: null });
const useHelper = () => useContext(HelperCtx);

const HelperAvatar: React.FC<{ size: number; mood?: "idle" | "happy" | "excited" | "love" }> = ({ size, mood = "happy" }) => {
  const { active } = useHelper();
  return active ? (
    <CompanionSprite line={active.line} stage={active.stage} mood={mood} size={size} gear={active.gear} />
  ) : (
    <EggSprite progress={0.6} size={size} />
  );
};

const loadingLines = (name: string) => [
  `📖 ${name} đang đọc tài liệu của em…`,
  "🔎 Đang tìm những kiến thức quan trọng nhất…",
  "🧩 Đang soạn câu hỏi Biết – Hiểu – Vận dụng…",
  "✏️ Đang ra thêm bài luyện mới cùng dạng…",
  "🇬🇧 Đang chọn vài từ tiếng Anh hay để tặng em…",
  "✨ Sắp xong rồi, em chờ chút nhé!",
];
/* ---------- Bảng điều khiển chính ---------- */

export interface StudyPanelProps {
  /** Mã người học (để mỗi bé có thư viện riêng) */
  owner: string;
  session: FamilySession | null;
  grade?: number;
  customApiKey: string;
  soundEnabled: boolean;
  /** Xong một lượt học: trang chính cộng XP và tính thử thách hằng ngày */
  onRunComplete: (info: { docId: string; title: string; correct: number; total: number }) => void;
}

type Screen = { kind: "library" } | { kind: "add" } | { kind: "doc"; id: string } | { kind: "run"; id: string };

export const StudyPanel: React.FC<StudyPanelProps> = ({ owner, session, grade, customApiKey, soundEnabled, onRunComplete }) => {
  const [docs, setDocs] = useState<StudyDoc[]>([]);
  const [screen, setScreen] = useState<Screen>({ kind: "library" });
  const { active } = useActiveCompanion(session);
  const helper = useMemo<Helper>(() => ({ name: active?.name ?? "Bạn Đồng Hành", active }), [active]);
  const rootRef = useRef<HTMLDivElement>(null);
  const firstScreen = useRef(true);

  // Đổi màn hình (thư viện / tài liệu / lượt học): cuộn tới đầu phần Học Bài, chừa chỗ thanh menu
  useEffect(() => {
    if (firstScreen.current) {
      firstScreen.current = false;
      return;
    }
    scrollToSectionSoon(() => rootRef.current);
  }, [screen]);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    setDocs(loadDocs(owner));
    setScreen({ kind: "library" });
  }, [owner]);

  const persist = useCallback(
    (next: StudyDoc[]) => {
      setDocs(next);
      if (!saveDocs(owner, next)) {
        setNotice({ text: "Bộ nhớ trình duyệt đã đầy. Em xoá bớt tài liệu cũ để lưu tiếp nhé.", ok: false });
      }
    },
    [owner]
  );

  const updateDoc = useCallback(
    (id: string, fn: (d: StudyDoc) => StudyDoc) => {
      setDocs((prev) => {
        const next = prev.map((d) => (d.id === id ? fn(d) : d));
        if (!saveDocs(owner, next)) {
          setNotice({ text: "Bộ nhớ trình duyệt đã đầy. Em xoá bớt tài liệu cũ để lưu tiếp nhé.", ok: false });
        }
        return next;
      });
    },
    [owner]
  );

  const current = screen.kind === "doc" || screen.kind === "run" ? docs.find((d) => d.id === screen.id) : undefined;

  return (
    <HelperCtx.Provider value={helper}>
    <div ref={rootRef} className="space-y-4">
      {notice ? (
        <p
          role="status"
          className={`clay-card flex items-start gap-2 px-4 py-3 text-sm font-bold ${notice.ok ? "text-emerald-900 dark:text-emerald-200" : "text-amber-900 dark:text-amber-200"}`}
        >
          <span className="flex-1">{notice.text}</span>
          <button type="button" aria-label="Đóng thông báo" onClick={() => setNotice(null)} className="rounded p-0.5 text-slate-400 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </p>
      ) : null}

      {screen.kind === "library" ? (
        <Library docs={docs} onAdd={() => setScreen({ kind: "add" })} onOpen={(id) => setScreen({ kind: "doc", id })} />
      ) : null}

      {screen.kind === "add" ? (
        <AddDoc
          grade={grade}
          customApiKey={customApiKey}
          onCancel={() => setScreen({ kind: "library" })}
          onCreated={(pack, msg) => {
            const doc: StudyDoc = {
              ...pack,
              id: `d${Date.now().toString(36)}`,
              createdAt: Date.now(),
              stats: {},
              runs: 0,
              best: 0,
              generations: 1,
            };
            persist([doc, ...docs].slice(0, MAX_DOCS));
            setNotice(msg ? { text: msg, ok: false } : { text: `✨ ${helper.name} đã soạn xong ${pack.questions.length} câu hỏi cho "${pack.title}"!`, ok: true });
            setScreen({ kind: "doc", id: doc.id });
          }}
        />
      ) : null}

      {screen.kind === "doc" && current ? (
        <DocView
          doc={current}
          grade={grade}
          customApiKey={customApiKey}
          onBack={() => setScreen({ kind: "library" })}
          onStart={() => setScreen({ kind: "run", id: current.id })}
          onDelete={() => {
            persist(docs.filter((d) => d.id !== current.id));
            setScreen({ kind: "library" });
          }}
          onMore={(questions, msg, replace) => {
            updateDoc(current.id, (d) =>
              replace
                ? { ...d, questions, stats: {}, offline: false, generations: d.generations + 1 }
                : { ...d, questions: [...d.questions, ...questions].slice(-120), generations: d.generations + 1 }
            );
            setNotice({
              text: msg ?? (replace ? `✨ ${helper.name} đã soạn lại ${questions.length} câu hỏi mới bằng AI!` : `✨ Thêm ${questions.length} câu hỏi mới! Lượt học tới sẽ ưu tiên những câu này.`),
              ok: !msg,
            });
          }}
          onError={(text) => setNotice({ text, ok: false })}
        />
      ) : null}

      {screen.kind === "run" && current ? (
        <RunView
          doc={current}
          soundEnabled={soundEnabled}
          onAnswer={(qid, correct) =>
            updateDoc(current.id, (d) => ({ ...d, stats: { ...d.stats, [qid]: updateStat(d.stats[qid], correct, getTodayIso()) } }))
          }
          onFinish={(correct, total) => {
            const pct = Math.round((correct / Math.max(1, total)) * 100);
            updateDoc(current.id, (d) => ({ ...d, runs: d.runs + 1, best: Math.max(d.best, pct), lastRun: getTodayIso() }));
            onRunComplete({ docId: current.id, title: current.title, correct, total });
          }}
          onExit={() => setScreen({ kind: "doc", id: current.id })}
        />
      ) : null}
    </div>
    </HelperCtx.Provider>
  );
};

/* ---------- Thư viện ---------- */

const Library: React.FC<{ docs: StudyDoc[]; onAdd: () => void; onOpen: (id: string) => void }> = ({ docs, onAdd, onOpen }) => {
  const today = getTodayIso();
  const helper = useHelper();
  return (
    <>
      <div className="clay-card overflow-hidden">
        <div className="grid gap-4 bg-gradient-to-br from-violet-50 via-sky-50 to-amber-50 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-6 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
          <div className="flex justify-center">
            <HelperAvatar size={96} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">📚 Học Bài cùng {helper.name}</h2>
            <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-300">
              Tải bài học, đề cương hay ảnh chụp trang sách lên. {helper.name} đọc rồi soạn {RUN_SIZE}–15 câu hỏi giúp em{" "}
              <strong>hiểu nhanh, hiểu sâu, nhớ lâu</strong>. Mỗi lượt học, câu hỏi và đáp án được xáo lại; câu nào sai sẽ quay lại để em ôn.
            </p>
            <p className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-extrabold">
              {(Object.keys(LEVEL_INFO) as StudyLevel[]).map((l) => (
                <span key={l} className="rounded-full bg-white/80 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {LEVEL_INFO[l].emoji} {LEVEL_INFO[l].vi} · {LEVEL_INFO[l].en}
                </span>
              ))}
            </p>
          </div>
          <button type="button" onClick={onAdd} className="clay-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 text-sm">
            <FileUp className="h-4 w-4" /> Thêm tài liệu
          </button>
        </div>
      </div>

      {docs.length === 0 ? (
        <div className="clay-card p-6 text-center text-sm text-slate-600 dark:text-slate-300">
          <div className="flex justify-center"><HelperAvatar size={72} mood="idle" /></div>
          <p className="mt-2 font-bold">Chưa có tài liệu nào.</p>
          <p className="mt-1">Em thử tải một bài Khoa học, một bài đọc tiếng Anh hay đề ôn thi nhé. Hỗ trợ PDF, Word (.docx), ảnh chụp và tệp chữ.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((d) => {
            const due = dueCount(d, today);
            const m = masteryByLevel(d);
            const learned = m.biet.learned + m.hieu.learned + m.vandung.learned;
            const pct = Math.round((learned / Math.max(1, d.questions.length)) * 100);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onOpen(d.id)}
                className="clay-card flex flex-col gap-2 p-4 text-left transition hover:-translate-y-0.5"
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="text-base font-extrabold text-slate-900 dark:text-white">{d.title}</span>
                  <span className="shrink-0 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-extrabold text-violet-800 dark:bg-violet-900/40 dark:text-violet-200">
                    {d.subject}
                  </span>
                </span>
                <span className="text-xs text-slate-500">
                  {d.questions.length} câu hỏi · đã học {d.runs} lượt{d.best ? ` · cao nhất ${d.best}%` : ""}
                </span>
                <span className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                </span>
                <span className="text-[11px] font-bold text-slate-500">Đã nhớ {pct}%</span>
                {due > 0 ? (
                  <span className="rounded-xl bg-amber-50 px-2 py-1 text-xs font-extrabold text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    🔁 {due} câu đến hạn ôn hôm nay
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}

      <details className="clay-card p-5 text-sm text-slate-600 dark:text-slate-300">
        <summary className="cursor-pointer font-extrabold text-slate-800 dark:text-slate-100">Học thế nào cho nhớ lâu?</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Đọc phần <strong>Ý chính</strong> và tự nói lại bằng lời của em trước khi làm câu hỏi.</li>
          <li>Tự nghĩ ra đáp án trước khi nhìn các lựa chọn — não nhớ lâu hơn khi phải cố nhớ lại.</li>
          <li>Câu sai không sao cả: {helper.name} sẽ hỏi lại ở lượt sau. Câu đúng được hẹn ôn sau {REVIEW_DAYS.join(", ")} ngày.</li>
          {helper.active ? null : <li>Khi trứng nở, bạn đồng hành của em sẽ học bài cùng em — em đặt tên gì, bạn ấy mang tên đó!</li>}
          <li>Học xong nhiều lượt, bấm <strong>Tạo câu hỏi mới</strong> để thử thách ở góc nhìn khác.</li>
          <li>Tài liệu được gửi tới AI để soạn câu hỏi rồi lưu ngay trên máy này, không đăng lên đâu cả.</li>
        </ul>
      </details>
    </>
  );
};

/* ---------- Thêm tài liệu ---------- */

const AddDoc: React.FC<{
  grade?: number;
  customApiKey: string;
  onCancel: () => void;
  onCreated: (pack: StudyPack, notice?: string) => void;
}> = ({ grade, customApiKey, onCancel, onCreated }) => {
  const helper = useHelper();
  const lines = useMemo(() => loadingLines(helper.name), [helper.name]);
  const [files, setFiles] = useState<Upload[]>([]);
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState<StudyDifficulty>("vua");
  const [busy, setBusy] = useState(false);
  const [line, setLine] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!busy) return;
    const t = window.setInterval(() => setLine((l) => (l + 1) % lines.length), 5000);
    return () => window.clearInterval(t);
  }, [busy, lines.length]);

  const total = files.reduce((s, f) => s + f.size, 0);

  const addFiles = async (list: FileList | File[]) => {
    setError(null);
    const picked = Array.from(list).slice(0, 5 - files.length);
    try {
      const prepared = await Promise.all(picked.map(prepareFile));
      const next = [...files, ...prepared];
      if (next.reduce((s, f) => s + f.size, 0) > MAX_UPLOAD_BYTES) {
        setError("Tài liệu hơi nặng (quá 3 MB). Em chọn ít trang hơn, hoặc chia nhỏ tệp PDF nhé.");
        return;
      }
      setFiles(next);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const submit = async () => {
    if (files.length === 0 && text.trim().length < 80) {
      setError("Em chọn tệp tài liệu hoặc dán một đoạn bài học (ít nhất vài câu) nhé.");
      return;
    }
    setBusy(true);
    setLine(0);
    setError(null);
    try {
      const res = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "create",
          title: title.trim(),
          text: text.trim(),
          files: files.map(({ name, mime, data }) => ({ name, mime, data })),
          difficulty,
          grade,
          helper: helper.name,
          apiKey: customApiKey || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { pack?: StudyPack; notice?: string; error?: string };
      if (!res.ok || !data.pack) throw new Error(data.error ?? `${helper.name} chưa đọc được tài liệu. Em thử lại nhé.`);
      onCreated({ ...data.pack, title: title.trim() || data.pack.title }, data.notice);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="clay-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">📥 Thêm tài liệu học</h2>
        <button type="button" onClick={onCancel} disabled={busy} className="clay-btn-ghost px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200">
          ← Thư viện
        </button>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void addFiles(e.dataTransfer.files);
        }}
        className={`mt-4 rounded-3xl border-2 border-dashed p-5 text-center transition ${drag ? "border-violet-500 bg-violet-50 dark:bg-violet-950/30" : "border-slate-300 dark:border-slate-600"}`}
      >
        <p className="text-3xl" aria-hidden="true">📄🖼️</p>
        <p className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-200">Kéo thả tệp vào đây, hoặc</p>
        <button type="button" disabled={busy || files.length >= 5} onClick={() => inputRef.current?.click()} className="clay-btn-primary mt-2 px-4 py-2 text-sm">
          Chọn tệp
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          aria-label="Chọn tệp tài liệu"
          onChange={(e) => {
            if (e.target.files) void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <p className="mt-2 text-xs text-slate-500">PDF, Word (.docx), ảnh chụp trang sách (tối đa 5 ảnh), tệp chữ · tổng dưới 3 MB</p>
      </div>

      {files.length > 0 ? (
        <ul className="mt-3 space-y-1.5">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60">
              <span aria-hidden="true">{f.mime.startsWith("image/") ? "🖼️" : f.mime === "application/pdf" ? "📕" : "📄"}</span>
              <span className="min-w-0 flex-1 truncate font-bold text-slate-800 dark:text-slate-100">{f.name}</span>
              <span className="text-xs text-slate-500">{Math.max(1, Math.round(f.size / 1024))} KB</span>
              <button
                type="button"
                disabled={busy}
                aria-label={`Bỏ tệp ${f.name}`}
                onClick={() => setFiles(files.filter((_, j) => j !== i))}
                className="rounded p-1 text-slate-400 hover:text-rose-600"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
          <li className="text-right text-xs text-slate-500">Tổng {Math.round(total / 1024)} KB / 3 MB</li>
        </ul>
      ) : null}

      <label htmlFor="study-text" className="mt-4 block text-sm font-extrabold text-slate-800 dark:text-slate-100">
        …hoặc dán nội dung bài học
      </label>
      <textarea
        id="study-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        disabled={busy}
        placeholder="Ví dụ: một bài đọc tiếng Anh, bài Khoa học, đoạn văn cần ôn…"
        className="mt-1 w-full rounded-2xl border-2 border-slate-300 p-3 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
      />

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="study-title" className="block text-sm font-extrabold text-slate-800 dark:text-slate-100">
            Tên tài liệu (không bắt buộc)
          </label>
          <input
            id="study-title"
            value={title}
            maxLength={80}
            onChange={(e) => setTitle(e.target.value)}
            disabled={busy}
            placeholder={`${helper.name} sẽ tự đặt tên nếu em bỏ trống`}
            className="mt-1 w-full rounded-xl border-2 border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <fieldset>
          <legend className="text-sm font-extrabold text-slate-800 dark:text-slate-100">Độ khó</legend>
          <div className="mt-1 flex gap-2">
            {(Object.keys(DIFFICULTY_VI) as StudyDifficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                disabled={busy}
                aria-pressed={difficulty === d}
                onClick={() => setDifficulty(d)}
                className={`min-h-10 flex-1 rounded-xl border-2 px-2 text-sm font-extrabold ${difficulty === d ? "border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/40 dark:text-violet-200" : "border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300"}`}
              >
                {DIFFICULTY_VI[d]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {error ? <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm font-bold text-rose-900">{error}</p> : null}

      <button type="button" disabled={busy} onClick={() => void submit()} className="clay-btn-gold mt-4 inline-flex w-full items-center justify-center gap-2 py-3 text-sm">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookOpen className="h-4 w-4" />}
        {busy ? lines[line] : `Nhờ ${helper.name} soạn câu hỏi`}
      </button>
      {busy ? (
        <div className="mt-3 flex items-center justify-center gap-3">
          <HelperAvatar size={64} mood="excited" />
          <p className="text-xs text-slate-500">AI đọc kỹ và tự kiểm tra đáp án nên có thể mất 30–90 giây. Em đừng tắt trang nhé!</p>
        </div>
      ) : null}
    </div>
  );
};

/* ---------- Xem một tài liệu ---------- */

const DocView: React.FC<{
  doc: StudyDoc;
  grade?: number;
  customApiKey: string;
  onBack: () => void;
  onStart: () => void;
  onDelete: () => void;
  onMore: (questions: StudyPack["questions"], notice?: string, replace?: boolean) => void;
  onError: (text: string) => void;
}> = ({ doc, grade, customApiKey, onBack, onStart, onDelete, onMore, onError }) => {
  const helper = useHelper();
  const today = getTodayIso();
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [difficulty, setDifficulty] = useState<StudyDifficulty>(doc.best >= 80 ? "kho" : "vua");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const m = masteryByLevel(doc);
  const due = dueCount(doc, today);
  const fresh = doc.questions.filter((q) => !doc.stats[q.id]?.seen).length;

  const more = async (replace = false) => {
    setBusy(true);
    try {
      const res = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "more",
          source: doc.source,
          avoid: replace ? [] : doc.questions.map((q) => q.question),
          avoidIds: replace ? [] : doc.questions.map((q) => q.id),
          difficulty,
          helper: helper.name,
          grade,
          apiKey: customApiKey || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { pack?: Partial<StudyPack>; notice?: string; error?: string };
      if (!res.ok || !data.pack?.questions?.length) throw new Error(data.error ?? "Chưa tạo được câu hỏi mới. Em thử lại nhé.");
      const known = new Set(replace ? [] : doc.questions.map((q) => q.id));
      const added = data.pack.questions.filter((q) => !known.has(q.id));
      if (added.length === 0) throw new Error(`${helper.name} đã hỏi gần hết ý trong tài liệu này rồi! Em ôn lại các câu cũ nhé.`);
      onMore(added, data.notice, replace);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <button type="button" onClick={onBack} className="text-xs font-extrabold text-sky-700 hover:underline dark:text-sky-300">
              ← Thư viện
            </button>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{doc.title}</h2>
            <p className="text-xs font-bold text-slate-500">
              {doc.subject} · {doc.questions.length} câu hỏi · {doc.runs} lượt đã học
              {doc.offline ? " · câu hỏi đơn giản (chưa dùng AI)" : ""}
            </p>
          </div>
          {confirmDelete ? (
            <span className="flex items-center gap-2 text-xs font-bold">
              Xoá tài liệu này?
              <button type="button" onClick={onDelete} className="rounded-lg bg-rose-600 px-2 py-1 text-white">Xoá</button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100">Thôi</button>
            </span>
          ) : (
            <button type="button" aria-label="Xoá tài liệu" onClick={() => setConfirmDelete(true)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
        {doc.summaryVi ? <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">{doc.summaryVi}</p> : null}

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {(Object.keys(LEVEL_INFO) as StudyLevel[]).map((l) => {
            const v = m[l];
            const pct = v.total ? Math.round((v.learned / v.total) * 100) : 0;
            return (
              <div key={l} title={LEVEL_INFO[l].hint} className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  {LEVEL_INFO[l].emoji} {LEVEL_INFO[l].vi} <span className="font-semibold text-slate-400">· {LEVEL_INFO[l].en}</span>
                </p>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-[11px] font-bold text-slate-500">{v.total ? `Đã nhớ ${v.learned}/${v.total} câu` : "Chưa có câu ở mức này"}</p>
              </div>
            );
          })}
        </div>

        {doc.offline ? (
          <div className="mt-4 rounded-2xl border-2 border-amber-200 bg-amber-50 p-3 text-sm dark:border-amber-800 dark:bg-amber-950/30">
            <p className="font-bold text-amber-900 dark:text-amber-200">
              Bộ câu hỏi này được tạo theo cách đơn giản (chép câu trong tài liệu), chưa dùng AI.
            </p>
            <button type="button" disabled={busy} onClick={() => void more(true)} className="clay-btn-primary mt-2 inline-flex items-center gap-2 px-4 py-2 text-sm">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              {busy ? `${helper.name} đang soạn lại…` : `Nhờ ${helper.name} soạn lại bằng AI`}
            </button>
          </div>
        ) : null}
        <button type="button" onClick={onStart} className="clay-btn-gold mt-4 w-full py-3 text-base">
          ▶️ Bắt đầu lượt học ({Math.min(RUN_SIZE, doc.questions.length)} câu)
        </button>
        <p className="mt-1.5 text-center text-xs text-slate-500">
          {due > 0 ? `🔁 ${due} câu đến hạn ôn · ` : ""}
          {fresh > 0 ? `🆕 ${fresh} câu chưa làm · ` : ""}câu hỏi và đáp án được xáo lại mỗi lượt
        </p>
      </div>

      {doc.keyPoints.length > 0 ? (
        <div className="clay-card p-5">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">📌 Ý chính cần nhớ</h3>
          <p className="text-xs text-slate-500">Mẹo: đọc số thứ tự, thử tự nhớ ý đó là gì rồi mới bấm mở thẻ.</p>
          <ol className="mt-3 grid gap-2 sm:grid-cols-2">
            {doc.keyPoints.map((k, i) => {
              const open = revealed.has(i);
              return (
                <li key={i}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setRevealed((prev) => new Set(prev).add(i))}
                    className={`flex min-h-14 w-full items-start gap-2 rounded-2xl border-2 p-3 text-left text-sm transition ${open ? "border-emerald-200 bg-emerald-50 text-slate-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-slate-100" : "border-violet-200 bg-violet-50 font-bold text-violet-800 hover:border-violet-400 dark:border-violet-800 dark:bg-violet-950/30 dark:text-violet-200"}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-violet-700 shadow-sm">{i + 1}</span>
                    <span>{open ? k : "Bấm để mở ý này 🔍"}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}

      {doc.vocab.length > 0 ? (
        <div className="clay-card p-5">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">🇬🇧 Từ tiếng Anh bỏ túi</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {doc.vocab.map((v) => (
              <button
                key={v.en}
                type="button"
                onClick={() => speakEnglishText(v.en, "en-US", 0.85)}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-sky-50 px-3 py-2 text-left text-sm hover:bg-sky-100 dark:bg-sky-950/30"
              >
                <Volume2 className="h-3.5 w-3.5 shrink-0 text-sky-600" aria-hidden="true" />
                <span className="font-extrabold text-sky-800 dark:text-sky-200">{v.en}</span>
                <span className="text-slate-600 dark:text-slate-300">= {v.vi}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="clay-card p-5">
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">🔄 Làm mới bộ câu hỏi</h3>
        <p className="text-xs text-slate-500">
          {helper.name} đọc lại tài liệu và soạn thêm câu hỏi ở góc nhìn khác, không trùng câu cũ. Câu cũ vẫn được giữ để ôn.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(Object.keys(DIFFICULTY_VI) as StudyDifficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              disabled={busy}
              aria-pressed={difficulty === d}
              onClick={() => setDifficulty(d)}
              className={`min-h-10 rounded-xl border-2 px-3 text-sm font-extrabold ${difficulty === d ? "border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/40 dark:text-violet-200" : "border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300"}`}
            >
              {DIFFICULTY_VI[d]}
            </button>
          ))}
          <button type="button" disabled={busy} onClick={() => void more(false)} className="clay-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {busy ? `${helper.name} đang soạn… (30–90 giây)` : "Tạo câu hỏi mới"}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------- Một lượt học ---------- */

const RunView: React.FC<{
  doc: StudyDoc;
  soundEnabled: boolean;
  onAnswer: (qid: string, correct: boolean) => void;
  onFinish: (correct: number, total: number) => void;
  onExit: () => void;
}> = ({ doc, soundEnabled, onAnswer, onFinish, onExit }) => {
  const [round, setRound] = useState(0);
  // Bộ câu của lượt này cố định từ lúc bắt đầu (không đổi khi điểm ghi nhớ cập nhật)
  const questions = useMemo<RunQuestion[]>(
    () => pickRun(doc, getTodayIso(), `${doc.id}:${doc.runs}:${round}:${Date.now()}`),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [doc.id, round]
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const finishedRef = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const helper = useHelper();

  // Sang câu mới / xem kết quả: đưa đầu thẻ câu hỏi lên ngay dưới thanh menu
  useEffect(() => {
    if (index > 0 || round > 0) scrollToSectionSoon(() => cardRef.current);
    setShowHint(false);
  }, [index, round]);

  const q = questions[index];
  const done = index >= questions.length;
  const correctCount = results.filter(Boolean).length;

  useEffect(() => {
    if (!done || finishedRef.current || questions.length === 0) return;
    finishedRef.current = true;
    onFinish(correctCount, questions.length);
    const pct = correctCount / questions.length;
    if (pct >= 0.8 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    }
    if (pct === 1) emitPraise({ en: "Perfect! You really understand it!", vi: `Đúng hết ${questions.length}/${questions.length} câu — em hiểu bài thật sự rồi!` });
    else if (pct >= 0.7) emitPraise({ en: "Great job! Keep it up!", vi: `Đúng ${correctCount}/${questions.length} câu — em nắm bài tốt lắm!` });
  }, [done, correctCount, questions.length, onFinish]);

  const choose = (i: number) => {
    if (picked !== null || !q) return;
    const ok = i === q.answer;
    setPicked(i);
    // Đưa nút "Câu tiếp theo" vào tầm bấm bàn phím mà không làm trang nhảy
    window.requestAnimationFrame(() => nextRef.current?.focus({ preventScroll: true }));
    setResults((r) => [...r, ok]);
    onAnswer(q.id, ok);
    if (ok) {
      const c = combo + 1;
      setCombo(c);
      setBestCombo((b) => Math.max(b, c));
      if (c >= 3) {
        emitMood("combo");
        playComboSound(c, soundEnabled);
      } else playUiTone("correct", soundEnabled);
    } else {
      setCombo(0);
      playUiTone("wrong", soundEnabled);
    }
  };

  const next = () => {
    setPicked(null);
    setIndex((x) => x + 1);
  };

  if (questions.length === 0) {
    return (
      <div className="clay-card p-6 text-center">
        <p className="font-bold">Tài liệu này chưa có câu hỏi.</p>
        <button type="button" onClick={onExit} className="clay-btn-primary mt-3 px-4 py-2 text-sm">Quay lại</button>
      </div>
    );
  }

  if (done) {
    const pct = Math.round((correctCount / questions.length) * 100);
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
    const wrong = questions.filter((_, i) => !results[i]);
    return (
      <div ref={cardRef} className="clay-card p-5 text-center sm:p-6">
        <p className="text-4xl" aria-label={`${stars} sao`}>
          {"⭐".repeat(stars)}
          {"☆".repeat(3 - stars)}
        </p>
        <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          Đúng {correctCount}/{questions.length} câu ({pct}%)
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {pct === 100
            ? "Tuyệt đối! Câu nào cũng được hẹn ôn lại sau vài ngày để nhớ thật lâu."
            : pct >= 70
              ? "Em nắm bài tốt rồi! Những câu sai sẽ quay lại ở lượt sau."
              : "Không sao cả — mỗi lần sai là một lần não ghi nhớ sâu hơn. Đọc lại Ý chính rồi học thêm lượt nữa nhé!"}
          {bestCombo >= 3 ? ` Chuỗi đúng dài nhất: ${bestCombo} 🔥` : ""}
        </p>
        {wrong.length > 0 ? (
          <div className="mt-4 rounded-2xl bg-amber-50 p-3 text-left dark:bg-amber-950/30">
            <p className="text-sm font-extrabold text-amber-900 dark:text-amber-200">📝 Ôn nhanh câu chưa đúng</p>
            <ul className="mt-2 space-y-2 text-sm">
              {wrong.map((w) => (
                <li key={w.id} className="rounded-xl bg-white/80 p-2 dark:bg-slate-900/60">
                  <p className="font-bold text-slate-800 dark:text-slate-100">{w.question}</p>
                  <p className="text-emerald-700 dark:text-emerald-300">✓ {w.options[w.answer]}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{w.explanationVi}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              finishedRef.current = false;
              setResults([]);
              setIndex(0);
              setPicked(null);
              setCombo(0);
              setBestCombo(0);
              setRound((r) => r + 1);
            }}
            className="clay-btn-gold px-5 py-2.5 text-sm"
          >
            🔀 Học lượt nữa (xáo câu mới)
          </button>
          <button type="button" onClick={onExit} className="clay-btn-ghost px-5 py-2.5 text-sm text-slate-700 dark:text-slate-200">
            Về tài liệu
          </button>
        </div>
      </div>
    );
  }

  const answered = picked !== null;
  const right = answered && picked === q.answer;
  const lv = LEVEL_INFO[q.level];
  return (
    <div ref={cardRef} className="clay-card scroll-mt-4 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={onExit} className="text-xs font-extrabold text-sky-700 hover:underline dark:text-sky-300">
          ✕ Dừng
        </button>
        <span className="text-xs font-extrabold text-slate-500">
          Câu {index + 1}/{questions.length}
          {combo >= 2 ? <span className="ml-2 text-orange-600">🔥 {combo}</span> : null}
        </span>
      </div>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {questions.map((_, i) => (
          <span
            key={i}
            className={`h-2 flex-1 rounded-full ${i < results.length ? (results[i] ? "bg-emerald-500" : "bg-rose-400") : i === index ? "bg-violet-400" : "bg-slate-200 dark:bg-slate-700"}`}
          />
        ))}
      </div>

      <p className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-extrabold">
        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200" title={lv.hint}>
          {lv.emoji} {lv.vi} · {lv.en}
        </span>
        {q.skill ? <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">🎯 {q.skill}</span> : null}
        {q.retry ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">🔁 Ôn lại câu từng sai</span> : null}
        {q.fresh ? <span className="rounded-full bg-sky-100 px-2 py-0.5 text-sky-800">🆕 Câu mới</span> : null}
      </p>
      <h3 className="mt-2 text-lg font-extrabold leading-snug text-slate-900 dark:text-white">{q.question}</h3>

      <div className={`mt-4 grid gap-2 ${q.options.length === 2 ? "grid-cols-2" : "sm:grid-cols-2"}`}>
        {q.options.map((o, i) => {
          const isAnswer = i === q.answer;
          const isPicked = i === picked;
          const style = !answered
            ? "border-slate-300 bg-white text-slate-800 hover:border-violet-400 hover:bg-violet-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            : isAnswer
              ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
              : isPicked
                ? "border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-100"
                : "border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900";
          return (
            <button
              key={i}
              type="button"
              disabled={answered}
              onClick={() => choose(i)}
              className={`flex min-h-12 items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left text-sm font-bold transition ${style}`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-extrabold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {answered && isAnswer ? "✓" : answered && isPicked ? "✗" : String.fromCharCode(65 + i)}
              </span>
              {o}
            </button>
          );
        })}
      </div>

      {answered ? (
        <div className={`mt-4 rounded-2xl p-3 ${right ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-amber-50 dark:bg-amber-950/30"}`}>
          <p className={`text-sm font-extrabold ${right ? "text-emerald-800 dark:text-emerald-200" : "text-amber-900 dark:text-amber-200"}`}>
            {right ? "🎉 Chính xác!" : `💡 Đáp án đúng: ${q.options[q.answer]}`}
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{q.explanationVi}</p>
          {q.quote ? (
            <p className="mt-2 border-l-4 border-violet-300 pl-2 text-xs italic text-slate-600 dark:text-slate-300">📖 Trong tài liệu: “{q.quote}”</p>
          ) : null}
          {q.englishTip ? (
            <button
              type="button"
              onClick={() => speakEnglishText(q.englishTip!.split("=")[0].replace(/[^\p{L}\p{N}\s'’-]/gu, "").trim(), "en-US", 0.85)}
              className="mt-2 inline-flex items-start gap-1.5 rounded-xl bg-sky-50 px-2.5 py-1.5 text-left text-xs font-bold text-sky-900 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-100"
            >
              <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>🇬🇧 {q.englishTip}</span>
            </button>
          ) : null}
          <button ref={nextRef} type="button" onClick={next} className="clay-btn-primary mt-3 w-full py-2.5 text-sm">
            {index + 1 >= questions.length ? "Xem kết quả" : "Câu tiếp theo →"}
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {q.hint ? (
            showHint ? (
              <p className="flex items-start gap-2 rounded-xl bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-900 dark:bg-sky-950/40 dark:text-sky-100">
                <HelperAvatar size={32} />
                <span>
                  <strong>{helper.name} gợi ý:</strong> {q.hint}
                </span>
              </p>
            ) : (
              <button type="button" onClick={() => setShowHint(true)} className="rounded-xl bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-800 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-200">
                💡 Xin gợi ý
              </button>
            )
          ) : null}
          {showHint ? null : <p className="text-xs text-slate-500">Mẹo: nghĩ ra đáp án trong đầu trước khi nhìn các lựa chọn nhé!</p>}
        </div>
      )}
    </div>
  );
};

export default StudyPanel;
