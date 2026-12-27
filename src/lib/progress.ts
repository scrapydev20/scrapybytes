"use client";

import { useCallback, useEffect, useState } from "react";

const COMPLETED_KEY = "scrapybytes:completed:v1";
const LAST_VISITED_KEY = "scrapybytes:last-visited:v1";
const CODE_LANG_KEY = "scrapybytes:code-lang:v1";
const SYNC_EVENT = "scrapybytes:progress-sync";

export type CodeLangPref = "both" | "rust" | "c";

function readCompleted(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function readLastVisited(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LAST_VISITED_KEY);
  } catch {
    return null;
  }
}

function readCodeLang(): CodeLangPref {
  if (typeof window === "undefined") return "both";
  try {
    const raw = window.localStorage.getItem(CODE_LANG_KEY);
    if (raw === "rust" || raw === "c" || raw === "both") return raw;
    return "both";
  } catch {
    return "both";
  }
}

function emitSync() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  }
}

export function setLastVisitedSlug(slug: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_VISITED_KEY, slug);
    emitSync();
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function toggleTopicCompleted(slug: string): boolean {
  if (typeof window === "undefined") return false;
  const current = new Set(readCompleted());
  let nowCompleted: boolean;
  if (current.has(slug)) {
    current.delete(slug);
    nowCompleted = false;
  } else {
    current.add(slug);
    nowCompleted = true;
  }
  try {
    window.localStorage.setItem(COMPLETED_KEY, JSON.stringify([...current]));
    emitSync();
  } catch {
    // ignore
  }
  return nowCompleted;
}

export function setCodeLangPreference(pref: CodeLangPref) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CODE_LANG_KEY, pref);
    emitSync();
  } catch {
    // ignore
  }
}

export function useReaderProgress() {
  const [mounted, setMounted] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [lastVisited, setLastVisited] = useState<string | null>(null);
  const [codeLang, setCodeLang] = useState<CodeLangPref>("both");

  const sync = useCallback(() => {
    setCompleted(readCompleted());
    setLastVisited(readLastVisited());
    setCodeLang(readCodeLang());
  }, []);

  useEffect(() => {
    setMounted(true);
    sync();
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [sync]);

  const toggleCompleted = useCallback((slug: string) => {
    return toggleTopicCompleted(slug);
  }, []);

  const updateCodeLang = useCallback((pref: CodeLangPref) => {
    setCodeLangPreference(pref);
  }, []);

  return {
    mounted,
    completed,
    completedSet: new Set(completed),
    lastVisited,
    codeLang,
    toggleCompleted,
    updateCodeLang,
  };
}
