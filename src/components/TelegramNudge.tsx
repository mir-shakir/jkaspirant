import { siteConfig } from "@/config/site";

/**
 * A quiet invitation to our Telegram channel (JKSSB updates only), with the
 * partner's free-notes channel as a smaller second row. One per page at most,
 * placed after the thing the visitor came for, never before it.
 */
export function TelegramNudge({
  className = "",
  title = "JKSSB updates on Telegram",
  sub = "Exam dates, answer keys and results as soon as they're out",
  label = "updates",
  notes = true,
}: {
  className?: string;
  title?: string;
  sub?: string;
  /** Where the click came from, for Analytics. */
  label?: string;
  /** Show the partner's free-notes channel as a second row. */
  notes?: boolean;
}) {
  if (!siteConfig.telegramUrl) return null;
  return (
    <div className={`overflow-hidden rounded-2xl bg-[hsl(var(--panel-soft))] ${className}`}>
    <a
      href={siteConfig.telegramUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-event="telegram_join_click"
      data-event-label={label}
      className="flex min-h-[60px] items-center gap-3 px-4 py-3 transition hover:bg-[hsl(var(--foreground)/0.03)]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#229ED9] text-white" aria-hidden>
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1.1-1 .2-1.5L20.5 2.7c.9-.3 1.7.2 1.4 1.6Z" />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-semibold leading-snug">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-[hsl(var(--muted))]">{sub}</span>
      </span>
      <span className="shrink-0 text-[13.5px] font-semibold text-[#229ED9]">Join</span>
    </a>
    {notes && <a
      href={siteConfig.notesChannelUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-event="telegram_join_click"
      data-event-label="notes"
      className="flex min-h-[44px] items-center justify-between gap-3 border-t border-[hsl(var(--line))] px-4 py-2 pl-16 text-[13.5px] transition hover:bg-[hsl(var(--foreground)/0.03)]"
    >
      <span>Free notes and PDFs channel</span>
      <span className="shrink-0 font-semibold text-[#229ED9]">Open</span>
    </a>}
    </div>
  );
}
