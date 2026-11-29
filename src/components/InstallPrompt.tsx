"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";

// "Add to home screen", offered quietly: only where the browser supports it
// (Chrome on Android and desktop), only from a visitor's second visit, never in
// the installed app, and gone for 60 days after "Not now". iPhones have no
// such prompt, so nothing shows there. No pop-up: it sits in the footer.

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const VISITS = "jka:visits";
const DISMISSED = "jka:install-dismissed";
const COUNTED = "jka:visit-counted";
const QUIET_DAYS = 60;

function store(kind: "local" | "session") {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const standalone = window.matchMedia?.("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
    if (standalone) return;

    const local = store("local");
    const session = store("session");
    let visits = Number(local?.getItem(VISITS) || 0);
    if (!session?.getItem(COUNTED)) {
      visits += 1;
      local?.setItem(VISITS, String(visits));
      session?.setItem(COUNTED, "1");
    }
    const dismissedAt = Number(local?.getItem(DISMISSED) || 0);
    const quiet = dismissedAt && Date.now() - dismissedAt < QUIET_DAYS * 86400000;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      if (visits >= 2 && !quiet) setEvent(e as InstallEvent);
    };
    const onInstalled = () => {
      setEvent(null);
      track("app_installed");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!event) return null;

  const add = async () => {
    track("install_prompt", { action: "add" });
    await event.prompt();
    const choice = await event.userChoice.catch(() => null);
    track("install_prompt", { action: choice?.outcome ?? "unknown" });
    setEvent(null);
  };
  const later = () => {
    store("local")?.setItem(DISMISSED, String(Date.now()));
    track("install_prompt", { action: "not_now" });
    setEvent(null);
  };

  return (
    <div className="mb-6 flex min-h-[60px] items-center gap-3 rounded-2xl bg-[hsl(var(--panel-soft))] px-4 py-3">
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-semibold leading-snug">Add JK Aspirant to your home screen</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-[hsl(var(--muted))]">Opens like an app. Updates and rank tools one tap away.</span>
      </span>
      <button type="button" onClick={later} className="min-h-[44px] shrink-0 px-2 text-[13.5px] text-[hsl(var(--muted))]">
        Not now
      </button>
      <button type="button" onClick={add} className="btn-primary min-h-[44px] shrink-0 px-4 text-[13.5px]">
        Add
      </button>
    </div>
  );
}
