import Link from "next/link";
import { LogoMark } from "@/components/LogoMark";
import { ThemeToggle } from "@/components/ThemeToggle";

// Practice section chrome: its own header and footer, no public-site tab bar,
// so a timed attempt stays focused. One way back to the information site.
export default function PracticeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b bg-[hsl(var(--background)/0.9)] backdrop-blur-md">
        <div className="page-shell flex h-14 items-center justify-between gap-3">
          <Link href="/practice" className="flex items-center gap-2" aria-label="JK Aspirant Practice home">
            <LogoMark className="h-7 w-7 shrink-0" />
            <span className="font-display text-[21px] font-semibold leading-none tracking-tight">
              JK Aspirant <span className="text-[hsl(var(--accent-strong))] dark:text-[hsl(var(--accent))]">Practice</span>
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <Link href="/" className="hidden min-h-[44px] items-center px-2 text-sm font-medium text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))] sm:inline-flex">
              Exam updates
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-14 border-t">
        <div className="page-shell flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-6 text-sm text-[hsl(var(--muted))]">
          <span>Official JKSSB papers, answers from the final answer key.</span>
          <span className="flex gap-x-5">
            <Link href="/" className="inline-flex min-h-[44px] items-center hover:text-[hsl(var(--foreground))]">JK Aspirant</Link>
            <Link href="/privacy" className="inline-flex min-h-[44px] items-center hover:text-[hsl(var(--foreground))]">Privacy</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
