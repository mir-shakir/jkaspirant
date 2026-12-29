"use client";

import { useId, useState } from "react";
import { GroupList, Row } from "@/components/ui";
import type { PlanEntry } from "@/content/annual-calendar";

/** Search box over JKSSB's yearly calendar. The month list (children) shows until someone types. */
export function PlanSearch({ entries, children, autoFocus = false }: { entries: PlanEntry[]; children?: React.ReactNode; autoFocus?: boolean }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const words = query.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
  const searching = words.join("").length >= 2;
  // Each typed word must start a word of the post, so "je" doesn't match "project".
  const found = searching
    ? entries.filter((e) => {
        const text = ` ${e.text.replace(/[^a-z0-9]+/g, " ")}`;
        return words.every((w) => text.includes(` ${w}`));
      })
        // "warder": the Warder rows before "X-Ray Technician, Driver, Warder Driver". The rest keep their order.
        .sort((a, b) => Number(b.name.toLowerCase().startsWith(words[0])) - Number(a.name.toLowerCase().startsWith(words[0])))
    : [];

  return (
    <>
      <label htmlFor={id} className="sr-only">
        Find your post
      </label>
      <input
        id={id}
        type="search"
        autoFocus={autoFocus}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Find your post, e.g. MTS or Staff Nurse"
        autoComplete="off"
        className="mb-3 h-12 w-full rounded-2xl border bg-[hsl(var(--panel))] px-4 text-[16px] placeholder:text-[hsl(var(--muted))]"
      />
      <div aria-live="polite">
        {searching && (
          <p className="mb-2 text-[13.5px] text-[hsl(var(--muted))]">
            {found.length === 0 ? "No post with that name in this calendar. Try one word, like nurse or engineer." : found.length === 1 ? "1 match" : `${found.length} matches`}
          </p>
        )}
      </div>
      {found.length > 0 && (
        <GroupList>
          {found.map((e, i) => {
            const sub = (
              <>
                <span className="block font-medium text-[hsl(var(--foreground))]">
                  {e.when} · {e.stage}
                </span>
                {e.detail}
              </>
            );
            return e.href ? (
              <Row key={i} href={e.href} title={e.name} sub={sub} />
            ) : (
              <div key={i} className="row">
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium leading-snug">{e.name}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-[hsl(var(--muted))]">{sub}</span>
                </span>
              </div>
            );
          })}
        </GroupList>
      )}
      <div hidden={searching}>{children}</div>
    </>
  );
}
