"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Search, X } from "lucide-react";
import { getTopicSlug, topics, tracks } from "@/lib/nav-config";
import { useReaderProgress } from "@/lib/progress";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const trackLabelMap = new Map(tracks.map((tr) => [tr.id, tr.label]));

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const { mounted, completedSet } = useReaderProgress();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return topics;
    return topics.filter((t) => {
      const trackLabel = (trackLabelMap.get(t.track as never) ?? "Philosophy").toLowerCase();
      return (
        t.label.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        (t.num ?? "").includes(q) ||
        trackLabel.includes(q)
      );
    });
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelectedIdx(0);
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.cancelAnimationFrame(id);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIdx((i) => (results.length ? (i + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIdx((i) =>
          results.length ? (i - 1 + results.length) % results.length : 0
        );
      } else if (e.key === "Enter" && results[selectedIdx]) {
        e.preventDefault();
        const target = results[selectedIdx];
        onClose();
        router.push(target.href);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, results, selectedIdx, onClose, router]);

  if (!open) return null;

  return (
    <div
      className="cmdk-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Jump to topic"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmdk-panel">
        <div className="cmdk-input-row">
          <Search size={16} className="cmdk-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="cmdk-input"
            placeholder="Jump to a topic, track, or concept (e.g. pointers, SHA-256, 04)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search topics"
          />
          <button
            type="button"
            className="cmdk-close"
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="cmdk-results" role="listbox">
          {results.length === 0 ? (
            <div className="cmdk-empty">
              No topic matches &ldquo;{query}&rdquo;. Try searching binary, memory, graph, or crypto.
            </div>
          ) : (
            results.map((t, idx) => {
              const slug = getTopicSlug(t);
              const done = mounted && completedSet.has(slug);
              const trackName = trackLabelMap.get(t.track as never) ?? "Manifesto";
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={t.href}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`cmdk-item${isSelected ? " is-selected" : ""}`}
                  style={{ ["--card-accent" as string]: t.accent }}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => {
                    onClose();
                    router.push(t.href);
                  }}
                >
                  <span className="cmdk-item-num">{t.num ?? "★"}</span>
                  <span className="cmdk-item-main">
                    <span className="cmdk-item-title">{t.label}</span>
                    <span className="cmdk-item-desc">{t.desc}</span>
                  </span>
                  <span className="cmdk-item-meta">
                    <span className="cmdk-item-track">{trackName}</span>
                    {done && (
                      <span className="cmdk-done-pill" aria-label="Completed">
                        <Check size={12} aria-hidden="true" />
                      </span>
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="cmdk-footer">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> navigate
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
