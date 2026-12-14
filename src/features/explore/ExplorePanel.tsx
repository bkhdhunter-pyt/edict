"use client";

import React, { useState } from "react";
import type { FamilySession } from "@/lib/familyClient";
import type { GratitudeEntry } from "@/types/app";
import { ExploreToday } from "./ExploreToday";
import { KindnessPanel } from "./KindnessPanel";
import { GratitudeJournal } from "./GratitudeJournal";
import { StoryPath } from "./StoryPath";

type View = "today" | "story" | "kindness" | "gratitude";

/** Tab Khám Phá: thẻ đọc liên môn mỗi ngày, việc tốt + Cây Yêu Thương, nhật ký biết ơn */
export const ExplorePanel: React.FC<{
  today: string;
  session: FamilySession | null;
  grade?: number;
  soundEnabled: boolean;
  customApiKey: string;
  exploreDone: string[];
  gratitude: GratitudeEntry[];
  onExploreComplete: (xp: number, reason: string) => void;
  onSaveGratitude: (entry: GratitudeEntry) => void;
  storiesBest: string[];
  onStoryBest: (storyId: string, xp: number) => void;
  onRequireLogin: () => void;
}> = (props) => {
  const [view, setView] = useState<View>("today");
  const tabs: Array<[View, string]> = [
    ["today", "📖 Khám phá hôm nay"],
    ["story", "🦊 Truyện chọn lối"],
    ["kindness", "💛 Việc tốt & Cây Yêu Thương"],
    ["gratitude", "🙏 Nhật ký biết ơn"],
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={view === id}
            onClick={() => setView(id)}
            className={`px-4 py-2 text-sm ${view === id ? "clay-btn-primary" : "clay-btn-ghost text-slate-700 dark:text-slate-200"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {view === "today" ? (
        <ExploreToday
          today={props.today}
          grade={props.grade}
          doneToday={props.exploreDone.includes(props.today)}
          soundEnabled={props.soundEnabled}
          onComplete={props.onExploreComplete}
          onGoDeeds={() => setView("kindness")}
        />
      ) : null}
      {view === "story" ? (
        <StoryPath storiesBest={props.storiesBest} soundEnabled={props.soundEnabled} onBestEnding={props.onStoryBest} />
      ) : null}
      {view === "kindness" ? (
        <KindnessPanel
          session={props.session}
          today={props.today}
          soundEnabled={props.soundEnabled}
          onRequireLogin={props.onRequireLogin}
        />
      ) : null}
      {view === "gratitude" ? (
        <GratitudeJournal
          today={props.today}
          entries={props.gratitude}
          customApiKey={props.customApiKey}
          grade={props.grade}
          onSave={props.onSaveGratitude}
        />
      ) : null}
    </div>
  );
};

export default ExplorePanel;
