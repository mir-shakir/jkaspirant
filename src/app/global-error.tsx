"use client";

import { useEffect } from "react";

// Last-resort catch for a crash in the root layout itself. Same rule as
// app/error.tsx: reload once (a deploy replaced the page's script files), then
// show a plain reload button.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    const key = `jka:reloaded:${location.pathname}`;
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, String(Date.now()));
        location.reload();
        return;
      }
    } catch {}
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: 640, margin: "0 auto", padding: "48px 16px" }}>
        <h1 style={{ fontSize: 28, lineHeight: 1.2 }}>This page didn&apos;t load properly.</h1>
        <button type="button" onClick={() => location.reload()} style={{ marginTop: 24, padding: "12px 20px", fontSize: 16 }}>
          Reload the page
        </button>
      </body>
    </html>
  );
}
