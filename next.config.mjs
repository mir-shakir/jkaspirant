/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { outputFileTracingIncludes: { "/og/rank/[slug]": ["./src/og-fonts/**"], "/og/exam/[slug]": ["./src/og-fonts/**"] } },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // Paused or retired pages. Bundles may come back; the rest are gone for good.
  async redirects() {
    return [
      // Exams with several merit lists live on one page from before the exam until each list
      // closes, and after that too, with the frozen results (since 20 Dec 2026). The tool page also
      // redirects (toolHref in src/config/rank-predictor.ts), but a static page can't send a
      // Location header, so they are listed here too. Keep them: browsers remember a 308 for good.
      { source: "/tools/jkp-constable-executive-jammu-rank-predictor", destination: "/exams/constable-executive/expected-cut-off?list=jammu", permanent: true },
      { source: "/tools/jkp-constable-executive-kashmir-rank-predictor", destination: "/exams/constable-executive/expected-cut-off?list=kashmir", permanent: true },
      { source: "/tools/jkp-constable-armed-irp-rank-predictor", destination: "/exams/constable-armed-irp-sdrf/expected-cut-off?list=armed-irp", permanent: true },
      { source: "/tools/jkp-constable-sdrf-rank-predictor", destination: "/exams/constable-armed-irp-sdrf/expected-cut-off?list=sdrf", permanent: true },
      { source: "/bundles", destination: "/", permanent: false },
      { source: "/bundles/:path*", destination: "/", permanent: false },
      { source: "/search", destination: "/notifications", permanent: true },
      { source: "/resources", destination: "/exams", permanent: true },
      { source: "/feedback", destination: "/contact", permanent: true },
      // Old exam sub-pages (syllabus and cut-offs now live on the exam page itself).
      { source: "/exams/:slug/:sub(syllabus|cut-offs|important-dates)", destination: "/exams/:slug", permanent: true },
      { source: "/notifications/jkssb-junior-assistant-notification-2025", destination: "/notifications/jkssb-junior-assistant-recruitment-2026", permanent: true },
      // Closed rank predictors: their expected cut-off now lives on the results page.
      { source: "/exams/finance-accounts-assistant/expected-cut-off", destination: "/tools/jkssb-faa-rank-predictor", permanent: true },
      { source: "/exams/sub-inspector/expected-cut-off", destination: "/tools/jk-police-sub-inspector-rank-predictor", permanent: true },
      // Constable predictors split into one per merit list (6 Dec 2026).
      { source: "/tools/jkp-constable-executive-rank-predictor", destination: "/exams/constable-executive", permanent: true },
      { source: "/tools/jkp-constable-armed-irp-sdrf-rank-predictor", destination: "/exams/constable-armed-irp-sdrf", permanent: true },
    ];
  },
  async headers() {
    return [
      // The calendar PDF is a copy of /calendar: search engines should show the page.
      { source: "/jkssb-exam-calendar-:year.pdf", headers: [{ key: "Link", value: '<https://jkaspirant.in/calendar>; rel="canonical"' }] },
      // The Download button adds ?download=1: phones then save the file in one tap instead of opening a viewer
      // or the print screen. The plain address still opens it.
      {
        source: "/jkssb-exam-calendar-:year.pdf",
        has: [{ type: "query", key: "download" }],
        headers: [{ key: "Content-Disposition", value: 'attachment; filename="JKSSB-Exam-Calendar-:year-jkaspirant.in.pdf"' }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
