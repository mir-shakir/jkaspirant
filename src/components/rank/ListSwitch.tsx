"use client";

import { useEffect, useState } from "react";
import { listParam } from "@/config/rank-predictor";

export interface ListPanel {
  /** The list name in the rank config, e.g. "Jammu" */
  key: string;
  label: string;
  examKey: string;
  content: React.ReactNode;
}

/**
 * Switch between the frozen results of an exam's merit lists. Opens on ?list=, else on
 * the list this phone saved a score in. Every list stays in the HTML for search engines.
 */
export function ListSwitch({ panels }: { panels: ListPanel[] }) {
  const [view, setView] = useState(panels[0]?.key ?? "");

  useEffect(() => {
    try {
      const asked = new URLSearchParams(window.location.search).get("list")?.toLowerCase();
      const key =
        panels.find((p) => asked && listParam(p.key) === asked)?.key ?? panels.find((p) => window.localStorage.getItem(`jka:rank:${p.examKey}`))?.key;
      if (key) setView(key);
    } catch {}
    // Only on arrival: the reader's own choice wins afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div role="tablist" aria-label="Merit list" className="mt-5 inline-flex rounded-full border border-[hsl(var(--line))] p-1">
        {panels.map((p) => {
          const on = p.key === view;
          return (
            <button
              key={p.key}
              type="button"
              role="tab"
              id={`tab-${p.key}`}
              aria-selected={on}
              aria-controls={`panel-${p.key}`}
              onClick={() => setView(p.key)}
              className={`min-h-[44px] rounded-full px-4 text-[14px] font-medium ${on ? "bg-[hsl(var(--foreground))] text-[hsl(var(--background))]" : "text-[hsl(var(--muted))]"}`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      {panels.map((p) => (
        <div key={p.key} role="tabpanel" id={`panel-${p.key}`} aria-labelledby={`tab-${p.key}`} hidden={p.key !== view}>
          {p.content}
        </div>
      ))}
    </>
  );
}
