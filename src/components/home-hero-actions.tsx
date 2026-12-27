"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { getTopicSlug, numberedTopics } from "@/lib/nav-config";
import { useReaderProgress } from "@/lib/progress";

export function HomeHeroActions() {
  const { mounted, completed, completedSet, lastVisited } = useReaderProgress();

  const firstTopic = numberedTopics[0];
  const validCompletedCount = mounted
    ? completed.filter((s) => numberedTopics.some((t) => getTopicSlug(t) === s)).length
    : 0;

  // Determine the best "Continue" target:
  // 1) Last visited topic if not yet completed
  // 2) Otherwise the first uncompleted topic in curriculum order
  // 3) Fallback to topic 01
  let targetTopic = firstTopic;
  let isReturning = false;

  if (mounted && (lastVisited || validCompletedCount > 0)) {
    const lastMatch = lastVisited
      ? numberedTopics.find((t) => getTopicSlug(t) === lastVisited)
      : undefined;
    const nextUnread = numberedTopics.find((t) => !completedSet.has(getTopicSlug(t)));

    if (lastMatch && !completedSet.has(getTopicSlug(lastMatch))) {
      targetTopic = lastMatch;
      isReturning = true;
    } else if (nextUnread && validCompletedCount > 0) {
      targetTopic = nextUnread;
      isReturning = true;
    } else if (lastMatch) {
      targetTopic = lastMatch;
      isReturning = true;
    }
  }

  const pct = Math.round((validCompletedCount / numberedTopics.length) * 100);

  return (
    <div className="home-hero-actions">
      <div className="home-cta-row">
        <Link
          href={targetTopic.href}
          className="home-primary-cta"
          style={{ ["--cta-accent" as string]: targetTopic.accent }}
        >
          <span>
            {isReturning
              ? `Continue ${targetTopic.num}: ${targetTopic.label}`
              : `Start ${firstTopic.num}: ${firstTopic.label}`}
          </span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>

        <a href="#curriculum" className="home-secondary-cta">
          <BookOpen size={15} aria-hidden="true" />
          <span>Browse {numberedTopics.length} topics</span>
        </a>
      </div>

      {mounted && validCompletedCount > 0 ? (
        <div className="home-progress-strip" aria-label="Curriculum reading progress">
          <div className="home-progress-meta">
            <span className="home-progress-label">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>
                {validCompletedCount} of {numberedTopics.length} topics completed
              </span>
            </span>
            <span className="home-progress-pct">{pct}%</span>
          </div>
          <div className="home-progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="home-progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      ) : (
        <p className="home-hero-meta">
          <span>32 interactive topics</span>
          <span aria-hidden="true">/</span>
          <span>Rust &amp; C side by side</span>
          <span aria-hidden="true">/</span>
          <span>Beginner → Advanced on every page</span>
        </p>
      )}
    </div>
  );
}
