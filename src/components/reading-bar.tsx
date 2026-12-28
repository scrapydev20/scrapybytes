"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Clock } from "lucide-react";
import { setLastVisitedSlug, useReaderProgress } from "@/lib/progress";
import type { Level } from "@/types/content";

interface ReadingBarProps {
  slug: string;
  num?: string;
  label: string;
  readMinutes: number;
  levels: { level: Level; number: string; label: string }[];
}

const levelColorMap: Record<Level, string> = {
  beginner: "var(--lvl-beginner)",
  intermediate: "var(--lvl-intermediate)",
  advanced: "var(--lvl-advanced)",
};

export function ReadingBar({
  slug,
  num,
  label,
  readMinutes,
  levels,
}: ReadingBarProps) {
  const [activeLevel, setActiveLevel] = useState<Level>("beginner");
  const [navHeight, setNavHeight] = useState<number | null>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const progressPctRef = useRef<HTMLSpanElement>(null);
  const lastPctRef = useRef<number>(-1);
  const { mounted, completedSet } = useReaderProgress();
  const isCompleted = mounted && completedSet.has(slug);

  // Measure the sticky primary navbar height so the reading bar pins directly beneath it
  useEffect(() => {
    const navEl = document.querySelector<HTMLElement>("nav.nav");
    if (!navEl) return;
    const syncNavHeight = () => {
      const h = Math.round(navEl.getBoundingClientRect().height);
      if (h > 0) setNavHeight((prev) => (prev === h ? prev : h));
    };
    syncNavHeight();
    const ro = new ResizeObserver(syncNavHeight);
    ro.observe(navEl);
    window.addEventListener("resize", syncNavHeight, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncNavHeight);
    };
  }, []);

  // Record this topic as last visited for the homepage "Continue" CTA
  useEffect(() => {
    setLastVisitedSlug(slug);
  }, [slug]);

  // Scrubbed scroll progress (direct DOM updates to avoid per-frame React re-renders)
  // + active level detection
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${ratio})`;
      }
      const pct = Math.round(ratio * 100);
      if (pct !== lastPctRef.current) {
        lastPctRef.current = pct;
        if (progressPctRef.current) {
          progressPctRef.current.textContent = `${pct}%`;
        }
      }

      // Determine active level based on viewport offset
      const offset = (navHeight ?? 65) + 160;
      let current: Level = "beginner";
      for (const lvl of levels) {
        const el = document.getElementById(`level-${lvl.level}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            current = lvl.level;
          }
        }
      }
      setActiveLevel((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [levels, navHeight]);

  const jumpTo = (lvl: Level) => {
    setActiveLevel(lvl);
    const el = document.getElementById(`level-${lvl}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      className="reading-bar"
      role="region"
      aria-label="Reading progress and level navigation"
      style={{
        ...(navHeight !== null ? { top: `${navHeight}px` } : undefined),
        ["--active-lvl-color" as string]: levelColorMap[activeLevel],
      }}
    >
      <div className="reading-bar-inner">
        <div className="reading-bar-id">
          {num && <span className="reading-bar-num">{num}</span>}
          <span className="reading-bar-title">{label}</span>
          {isCompleted && (
            <span className="reading-bar-done" title="Topic completed">
              <Check size={11} aria-hidden="true" />
              <span>done</span>
            </span>
          )}
        </div>

        <div className="reading-bar-levels" role="navigation" aria-label="Jump to depth level">
          {levels.map((lvl) => {
            const isActive = activeLevel === lvl.level;
            return (
              <button
                key={lvl.level}
                type="button"
                className={`reading-lvl-pill is-${lvl.level}${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => jumpTo(lvl.level)}
              >
                <span className="reading-lvl-num">{lvl.number}</span>
                <span className="reading-lvl-label">{lvl.label}</span>
              </button>
            );
          })}
        </div>

        <div className="reading-bar-meta" aria-label={`Estimated ${readMinutes} minute read`}>
          <Clock size={12} aria-hidden="true" />
          <span>{readMinutes}m</span>
          <span ref={progressPctRef} className="reading-bar-pct">
            0%
          </span>
        </div>
      </div>

      <div className="reading-progress-track" aria-hidden="true">
        <div
          ref={progressFillRef}
          className="reading-progress-fill"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}
