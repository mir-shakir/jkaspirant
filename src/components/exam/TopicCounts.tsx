import type { TopicCount } from "@/practice/topics";

/** Topics of a past paper with their number of questions, biggest first. */
export function TopicCounts({ counts }: { counts: TopicCount[] }) {
  const max = counts[0]?.n ?? 1;
  return (
    <ul className="surface-card divide-y">
      {counts.map((t) => (
        <li key={t.topic} className="px-4 py-2.5">
          <span className="flex items-baseline justify-between gap-3 text-[14.5px]">
            <span>{t.topic}</span>
            <span className="shrink-0 font-mono-num text-[13px] font-semibold">{t.n}</span>
          </span>
          <span className="mt-1 block h-1.5 rounded-full bg-[hsl(var(--accent)/0.75)]" style={{ width: `${Math.max(2, (t.n / max) * 100)}%` }} aria-hidden />
        </li>
      ))}
    </ul>
  );
}
