"use client";

import { useEffect } from "react";

/**
 * Sends one view beacon per browser session. The server buckets it into daily
 * aggregates; nothing here reads or stores visitor identity. Skipped entirely
 * when the page is opened in the editor (it is only mounted publicly).
 */
export function ViewTracker({ username }: { username: string }) {
  useEffect(() => {
    if (!username) return;

    const key = `aurabio:viewed:${username}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Storage can be blocked; still count the page load.
    }

    const body = JSON.stringify({
      kind: "view",
      username,
      referrer: document.referrer || undefined,
    });

    const timer = window.setTimeout(() => {
      void fetch("/api/profile/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {
        // Analytics must never surface an error to the visitor.
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [username]);

  return null;
}
