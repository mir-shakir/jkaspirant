import { GroupList, Row } from "@/components/ui";
import type { PlanGroup, PlanPeriod } from "@/content/annual-calendar";

const postCount = (p: PlanPeriod) => p.groups.reduce((s, g) => s + g.posts.length, 0);

/** JKSSB's yearly calendar, one line per month window; open a month to see its posts. */
export function PlanMonths({ periods }: { periods: PlanPeriod[] }) {
  return (
    <GroupList>
      {periods.map((p) => (
        <details key={p.id} id={`list-${p.id}`} className="group scroll-mt-20">
          <summary className="row cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] font-semibold leading-snug">{p.when}</span>
              <span className="mt-0.5 block text-[13px] text-[hsl(var(--muted))]">
                {p.stage}
                {postCount(p) > 1 && ` · ${postCount(p)} posts listed`}
              </span>
              <span className="mt-1 block text-[14px] leading-snug group-open:hidden">{p.main}</span>
            </span>
            <span aria-hidden className="text-xl leading-none text-[hsl(var(--muted))] transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="border-t">
            {p.groups.map((g, i) => (
              <PlanGroupList key={i} group={g} />
            ))}
          </div>
        </details>
      ))}
    </GroupList>
  );
}

export function PlanGroupList({ group: g }: { group: PlanGroup }) {
  return (
    <div className="border-b last:border-b-0">
      <h3 className="bg-[hsl(var(--panel-soft)/0.55)] px-4 py-2 font-sans text-[13px] font-semibold tracking-normal text-[hsl(var(--muted))]">
        {[g.advt ? `Advt ${g.advt}` : null, g.dept].filter(Boolean).join(" · ")}
      </h3>
      {g.link && (
        <div className="border-b">
          <Row href={g.link.href} title={g.link.label} />
        </div>
      )}
      <ul className="divide-y">
        {g.posts.map((post, i) => {
          const sub = [post.advt ? `Advt ${post.advt}` : null, post.dept].filter(Boolean).join(" · ") || undefined;
          return (
            <li key={i}>
              {post.href ? (
                <Row href={post.href} title={post.name} sub={sub} />
              ) : (
                <div className="px-4 py-2.5">
                  <span className="block text-[15px] leading-snug">{post.name}</span>
                  {sub && <span className="mt-0.5 block text-[13px] text-[hsl(var(--muted))]">{sub}</span>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
