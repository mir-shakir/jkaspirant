import { SiteChrome } from "@/components/SiteChrome";

// Public information site: notices, exams, dates, cut-offs and rank tools.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
