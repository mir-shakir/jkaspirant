/** @type {import('next').NextConfig} */
const nextConfig = {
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
      { source: "/bundles", destination: "/", permanent: false },
      { source: "/bundles/:path*", destination: "/", permanent: false },
      { source: "/search", destination: "/notifications", permanent: true },
      { source: "/resources", destination: "/exams", permanent: true },
      { source: "/feedback", destination: "/contact", permanent: true },
      // Old exam sub-pages (syllabus and cut-offs now live on the exam page itself).
      { source: "/exams/:slug/:sub(syllabus|cut-offs)", destination: "/exams/:slug", permanent: true },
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
