"use client";

import type { ReactNode } from "react";
import { useReaderProgress, type CodeLangPref } from "@/lib/progress";

interface CodePairShellProps {
  rustNode: ReactNode;
  cNode: ReactNode;
}

const modes: { id: CodeLangPref; label: string }[] = [
  { id: "both", label: "Rust + C" },
  { id: "rust", label: "Rust" },
  { id: "c", label: "C" },
];

export function CodePairShell({ rustNode, cNode }: CodePairShellProps) {
  const { mounted, codeLang, updateCodeLang } = useReaderProgress();
  const activeMode: CodeLangPref = mounted ? codeLang : "both";

  return (
    <div className="codepair-wrap" data-mode={activeMode}>
      <div className="codepair-toolbar" role="group" aria-label="Code language view">
        <span className="codepair-toolbar-label">view</span>
        <div className="codepair-toggle">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`codepair-toggle-btn${activeMode === m.id ? " is-active" : ""}`}
              aria-pressed={activeMode === m.id}
              onClick={() => updateCodeLang(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`codepair${activeMode !== "both" ? " is-single" : ""}`}>
        {(activeMode === "both" || activeMode === "rust") && rustNode}
        {(activeMode === "both" || activeMode === "c") && cNode}
      </div>
    </div>
  );
}
