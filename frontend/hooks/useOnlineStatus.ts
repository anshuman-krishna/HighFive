"use client";

import { useCallback, useEffect, useState } from "react";
import { flushQueuedProgress } from "@/services/api";
import { queueLength, subscribeToQueue } from "@/services/cache";

export function useOnlineStatus() {
  const [online, setOnline] = useState<boolean>(true);
  const [queued, setQueued] = useState<number>(0);

  const refreshQueue = useCallback(() => {
    setQueued(queueLength());
  }, []);

  const drain = useCallback(async () => {
    if (queueLength() === 0) return;
    await flushQueuedProgress();
    refreshQueue();
  }, [refreshQueue]);

  useEffect(() => {
    setOnline(navigator.onLine);
    refreshQueue();
    const handleOnline = () => {
      setOnline(true);
      void drain();
    };
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshQueue();
        if (navigator.onLine) void drain();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    const unsubscribe = subscribeToQueue(refreshQueue);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      document.removeEventListener("visibilitychange", handleVisibility);
      unsubscribe();
    };
  }, [drain, refreshQueue]);

  return { online, queued, refreshQueue };
}
