"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Only while someone is looking: a tab left open in the background would keep the database awake all day. */
export const AutoRefresh = ({ intervalMs = 30000 }: { intervalMs?: number }) => {
  const router = useRouter();
  useEffect(() => {
    const refreshIfSeen = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const id = setInterval(refreshIfSeen, intervalMs);
    document.addEventListener("visibilitychange", refreshIfSeen);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", refreshIfSeen);
    };
  }, [router, intervalMs]);
  return null;
};
