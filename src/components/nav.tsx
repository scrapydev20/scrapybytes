"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, Search } from "lucide-react";
import {
  getTopicSlug,
  numberedTopics,
  philosophyTopic,
  topics,
  tracks,
} from "@/lib/nav-config";
import { useReaderProgress } from "@/lib/progress";
import { CommandPalette } from "./command-palette";

export function Nav() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const { mounted, completed, completedSet } = useReaderProgress();

  const onHome = pathname === "/";
  const onTopic = topics.some((t) => t.href === pathname);
  const completedCount = mounted
    ? completed.filter((s) => numberedTopics.some((t) => getTopicSlug(t) === s)).length
    : 0;

  // Close drawer + dropdown on route change
  useEffect(() => {
    setDrawerOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  // Global Cmd/Ctrl + K shortcut to open quick jump
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setDropdownOpen(false);
        setDrawerOpen(false);
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropdownOpen]);

  // ESC closes drawer; lock background scroll while drawer is open
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  return (
    <>
      <nav className="nav" aria-label="Primary">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <span className="brand-prompt" aria-hidden="true">
              {">"}
            </span>
            <span className="brand-name">
              scrapy<b>bytes</b>
            </span>
          </Link>

          <ul id="primary-nav" className="nav-links" data-open={drawerOpen}>
            <li>
              <Link href="/" className={onHome ? "active" : undefined}>
                home
              </Link>
            </li>

            <li className="nav-dropdown" ref={dropdownRef}>
              <button
                type="button"
                className={`nav-dropdown-trigger${onTopic ? " active" : ""}`}
                aria-haspopup="true"
                aria-expanded={dropdownOpen}
                onClick={() => setDropdownOpen((v) => !v)}
              >
                <span>topics</span>
                {completedCount > 0 && (
                  <span className="nav-progress-badge" title={`${completedCount} of ${numberedTopics.length} completed`}>
                    {completedCount}/{numberedTopics.length}
                  </span>
                )}
                <span className="nav-dropdown-chevron" aria-hidden="true">
                  ▾
                </span>
              </button>

              <div className="nav-dropdown-panel" data-open={dropdownOpen} role="menu">
                <div className="nav-dropdown-grid">
                  {tracks.map((track) => {
                    const trackTopics = topics.filter((t) => t.track === track.id);
                    return (
                      <div key={track.id} className="nav-dropdown-group">
                        <div
                          className="nav-dropdown-group-head"
                          style={{ ["--track-accent" as string]: track.accent }}
                        >
                          <span className="nav-dropdown-group-title">{track.label}</span>
                          <span className="nav-dropdown-group-range">{track.range}</span>
                        </div>
                        {trackTopics.map((t) => {
                          const active = pathname === t.href;
                          const done = mounted && completedSet.has(getTopicSlug(t));
                          return (
                            <Link
                              key={t.href}
                              href={t.href}
                              role="menuitem"
                              className={active ? "active" : undefined}
                              style={{ ["--card-accent" as string]: t.accent }}
                            >
                              <span className="nav-dropdown-num">{t.num}</span>
                              <span className="nav-dropdown-label">{t.label}</span>
                              {done && (
                                <Check
                                  size={12}
                                  className="nav-dropdown-check"
                                  aria-label="Completed"
                                />
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
                {philosophyTopic && (
                  <div className="nav-dropdown-foot">
                    <Link
                      href={philosophyTopic.href}
                      role="menuitem"
                      className={pathname === philosophyTopic.href ? "active" : undefined}
                      style={{ ["--card-accent" as string]: philosophyTopic.accent }}
                    >
                      <span className="nav-dropdown-num">★</span>
                      <span className="nav-dropdown-label">
                        Philosophy — Why ScrapyBytes
                      </span>
                    </Link>
                  </div>
                )}
              </div>
            </li>

            <li>
              <a
                href="https://x.com/ashutoshrana_20"
                target="_blank"
                rel="noopener noreferrer"
                className="nav-social-link"
                aria-label="Ashutosh Rana on X"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </li>
          </ul>

          <div className="nav-actions">
            <button
              type="button"
              className="nav-search-btn"
              onClick={() => {
                setDropdownOpen(false);
                setDrawerOpen(false);
                setPaletteOpen(true);
              }}
              aria-label="Search topics (Ctrl+K)"
            >
              <Search size={14} aria-hidden="true" />
              <span className="nav-search-label">jump</span>
              <kbd className="nav-search-kbd">⌘K</kbd>
            </button>

            <button
              type="button"
              className="nav-toggle"
              aria-expanded={drawerOpen}
              aria-controls="primary-nav"
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <span className={`nav-toggle-bar ${drawerOpen ? "is-open" : ""}`} />
              <span className={`nav-toggle-bar ${drawerOpen ? "is-open" : ""}`} />
              <span className={`nav-toggle-bar ${drawerOpen ? "is-open" : ""}`} />
            </button>
          </div>
        </div>

        {drawerOpen && (
          <button
            type="button"
            aria-label="Dismiss navigation backdrop"
            className="nav-scrim"
            onClick={() => setDrawerOpen(false)}
          />
        )}
      </nav>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
