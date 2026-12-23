"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * A slim bar at the bottom of a paper, for people reading the questions. It appears
 * only after the start card has scrolled away, and stays closed for the visit once closed.
 */
export function TestBar({ slug, watch }: { slug: string; watch: string }) {
  const [past, setPast] = useState(false);
  const [closed, setClosed] = useState(true);
  useEffect(() => {
    try {
      setClosed(sessionStorage.getItem("practice:bar") === "closed");
    } catch {
      setClosed(false);
    }
    const el = document.getElementById(watch);
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);
  if (closed || !past) return null;
  return (
    <div className="reveal fixed inset-x-0 bottom-0 z-40 border-t bg-[hsl(var(--background)/0.96)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <div className="page-shell flex h-14 max-w-xl items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-[14.5px] font-medium">Test yourself on this paper</span>
        <Link href={`/practice/${slug}/attempt`} className="inline-flex h-10 items-center rounded-full bg-[hsl(var(--accent-strong))] px-4 text-[14px] font-semibold text-white" data-event="practice_start_click" data-event-label={`${slug}:bar`}>
          Start test
        </Link>
        <button
          type="button"
          aria-label="Close"
          className="flex h-11 w-9 items-center justify-center text-[18px] text-[hsl(var(--muted))]"
          onClick={() => {
            setClosed(true);
            try {
              sessionStorage.setItem("practice:bar", "closed");
            } catch {
              /* storage blocked */
            }
          }}
        >
          ×
        </button>
      </div>
    </div>
  );
}
