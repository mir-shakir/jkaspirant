"use client";

import { useEffect } from "react";

// Catches a crash in any page. The usual cause is a deploy landing while the page
// is open (or while Google renders it later): the page asks for script files the
// new deploy has replaced. One automatic reload fetches the current page and fixes
// that; without this, Next.js swaps the whole page for "Application error".
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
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
    <div className="page-shell py-12">
      <h1 className="text-[28px] leading-tight">This page didn&apos;t load properly.</h1>
      <button type="button" onClick={() => location.reload()} className="btn-primary mt-6 w-full sm:w-auto">
        Reload the page
      </button>
      <button type="button" onClick={reset} className="btn-secondary mt-3 w-full sm:w-auto">
        Try again
      </button>
    </div>
  );
}
