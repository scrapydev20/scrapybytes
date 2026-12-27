"use client";

import { Check, CheckCircle2 } from "lucide-react";
import { getTopicSlug, numberedTopics } from "@/lib/nav-config";
import { useReaderProgress } from "@/lib/progress";

interface TopicCompleteProps {
  slug: string;
  label: string;
  accent?: string;
}

export function TopicComplete({ slug, label, accent }: TopicCompleteProps) {
  const { mounted, completed, completedSet, toggleCompleted } = useReaderProgress();
  const isDone = mounted && completedSet.has(slug);
  const totalCount = numberedTopics.length;
  const doneCount = mounted
    ? completed.filter((s) => numberedTopics.some((t) => getTopicSlug(t) === s)).length
    : 0;
  const pct = Math.round((doneCount / totalCount) * 100);

  return (
    <aside
      className={`topic-complete${isDone ? " is-done" : ""}`}
      style={accent ? { ["--complete-accent" as string]: accent } : undefined}
      aria-label="Topic completion"
    >
      <div className="topic-complete-main">
        <div className="topic-complete-eyebrow">
          {isDone ? "// checkpoint logged" : "// checkpoint"}
        </div>
        <div className="topic-complete-title">
          {isDone
            ? `${label} marked complete.`
            : `Finished ${label}? Log your progress.`}
        </div>
        <div className="topic-complete-progress">
          <div className="topic-complete-bar" aria-hidden="true">
            <div className="topic-complete-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="topic-complete-count">
            {doneCount} / {totalCount} topics mastered
          </span>
        </div>
      </div>

      <button
        type="button"
        className={`topic-complete-btn${isDone ? " is-done" : ""}`}
        onClick={() => toggleCompleted(slug)}
        aria-pressed={isDone}
      >
        {isDone ? (
          <>
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>Completed</span>
          </>
        ) : (
          <>
            <Check size={16} aria-hidden="true" />
            <span>Mark complete</span>
          </>
        )}
      </button>
    </aside>
  );
}
