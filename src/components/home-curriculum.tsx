"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Search, X } from "lucide-react";
import {
  getTopicSlug,
  numberedTopics,
  philosophyTopic,
  tracks,
  type TrackMeta,
} from "@/lib/nav-config";
import { useReaderProgress } from "@/lib/progress";

export function HomeCurriculum() {
  const [activeTrack, setActiveTrack] = useState<"all" | TrackMeta["id"]>("all");
  const [query, setQuery] = useState("");
  const { mounted, completedSet } = useReaderProgress();

  const normalizedQuery = query.trim().toLowerCase();

  const visibleTracks = useMemo(() => {
    return tracks
      .filter((tr) => activeTrack === "all" || tr.id === activeTrack)
      .map((tr) => {
        const allInTrack = numberedTopics.filter((t) => t.track === tr.id);
        const filtered = normalizedQuery
          ? allInTrack.filter(
              (t) =>
                t.label.toLowerCase().includes(normalizedQuery) ||
                t.desc.toLowerCase().includes(normalizedQuery) ||
                (t.num ?? "").includes(normalizedQuery) ||
                tr.label.toLowerCase().includes(normalizedQuery)
            )
          : allInTrack;
        return { track: tr, topics: filtered, totalInTrack: allInTrack.length };
      })
      .filter((group) => group.topics.length > 0);
  }, [activeTrack, normalizedQuery]);

  const totalMatches = visibleTracks.reduce((sum, g) => sum + g.topics.length, 0);

  return (
    <section id="curriculum" className="curriculum-section" aria-label="Curriculum topics">
      <div className="curriculum-toolbar">
        <div className="track-pills" role="tablist" aria-label="Filter by track">
          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === "all"}
            className={`track-pill${activeTrack === "all" ? " is-active" : ""}`}
            onClick={() => setActiveTrack("all")}
          >
            <span>All tracks</span>
            <span className="track-pill-count">{numberedTopics.length}</span>
          </button>
          {tracks.map((tr) => {
            const count = numberedTopics.filter((t) => t.track === tr.id).length;
            const active = activeTrack === tr.id;
            return (
              <button
                key={tr.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`track-pill${active ? " is-active" : ""}`}
                style={{ ["--track-accent" as string]: tr.accent }}
                onClick={() => setActiveTrack(tr.id)}
              >
                <span>{tr.shortLabel}</span>
                <span className="track-pill-count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="curriculum-search">
          <Search size={14} className="curriculum-search-icon" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter topics..."
            aria-label="Filter topics"
          />
          {query && (
            <button
              type="button"
              className="curriculum-search-clear"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {totalMatches === 0 ? (
        <div className="curriculum-empty">
          <p>
            No topics match &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            className="curriculum-reset-btn"
            onClick={() => {
              setQuery("");
              setActiveTrack("all");
            }}
          >
            Show all {numberedTopics.length} topics
          </button>
        </div>
      ) : (
        <div className="track-groups">
          {visibleTracks.map(({ track, topics: trackTopics, totalInTrack }) => {
            const doneInTrack = mounted
              ? trackTopics.filter((t) => completedSet.has(getTopicSlug(t))).length
              : 0;
            return (
              <div key={track.id} className="track-group">
                <div
                  className="track-group-head"
                  style={{ ["--track-accent" as string]: track.accent }}
                >
                  <div className="track-group-title-row">
                    <span className="track-series-tag">{track.series}</span>
                    <span className="track-range-tag">{track.range}</span>
                    <h2 className="track-group-title">{track.label}</h2>
                  </div>
                  <div className="track-group-right">
                    <p className="track-group-summary">{track.summary}</p>
                    {mounted && doneInTrack > 0 && (
                      <span className="track-done-badge">
                        <Check size={12} aria-hidden="true" />
                        {doneInTrack}/{totalInTrack} done
                      </span>
                    )}
                  </div>
                </div>

                <div className="topic-grid">
                  {trackTopics.map((t) => {
                    const done = mounted && completedSet.has(getTopicSlug(t));
                    return (
                      <Link
                        key={t.href}
                        href={t.href}
                        className={`home-topic-card${done ? " is-done" : ""}`}
                        style={{ ["--card-accent" as string]: t.accent }}
                      >
                        <div className="home-topic-top">
                          <span className="home-topic-num">
                            {t.num ? `${t.num} / ` : ""}
                            {t.label.toUpperCase()}
                          </span>
                          {done ? (
                            <span className="home-topic-done-chip" aria-label="Completed">
                              <Check size={12} aria-hidden="true" />
                            </span>
                          ) : (
                            <span className="home-topic-arrow" aria-hidden="true">
                              →
                            </span>
                          )}
                        </div>
                        <span className="home-topic-title">{t.label}</span>
                        <p className="home-topic-desc">{t.desc}</p>
                        <div className="topic-levels" aria-hidden="true">
                          <div className="lvl-pip lvl-pip-b" />
                          <div className="lvl-pip lvl-pip-i" />
                          <div className="lvl-pip lvl-pip-a" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {philosophyTopic && activeTrack === "all" && !normalizedQuery && (
        <Link
          href={philosophyTopic.href}
          className="manifesto-banner"
          style={{ ["--card-accent" as string]: philosophyTopic.accent }}
        >
          <div className="manifesto-banner-left">
            <span className="manifesto-banner-eyebrow">{"// why scrapybytes"}</span>
            <span className="manifesto-banner-title">The Philosophy</span>
            <p className="manifesto-banner-desc">
              {philosophyTopic.desc} Why learning one layer beneath your daily work compounds forever.
            </p>
          </div>
          <span className="manifesto-banner-cta">Read the philosophy →</span>
        </Link>
      )}
    </section>
  );
}
