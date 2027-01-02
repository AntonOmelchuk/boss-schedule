import { useEffect } from "react";

import { refreshPushAlerts } from "../utils/pushNotifications";
import { useIsPWA } from "./useIsPWA";

export function usePushAlertSync() {
  const isPWA = useIsPWA();

  useEffect(() => {
    if (!isPWA) return;

    function refresh() {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      refreshPushAlerts().catch(() => {
        // Keep the last confirmed state during a transient failure.
      });
    }

    let nextRefresh;
    function onMessage(event) {
      if (event.data?.type !== "PUSH_ALERTS_CHANGED") return;
      refresh();
      // The push may reach the device before the worker finishes its transaction.
      clearTimeout(nextRefresh);
      nextRefresh = setTimeout(refresh, 2500);
    }

    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    navigator.serviceWorker?.addEventListener("message", onMessage);
    navigator.serviceWorker?.addEventListener("controllerchange", refresh);
    const interval = setInterval(refresh, 30000);

    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
      navigator.serviceWorker?.removeEventListener("message", onMessage);
      navigator.serviceWorker?.removeEventListener("controllerchange", refresh);
      clearInterval(interval);
      clearTimeout(nextRefresh);
    };
  }, [isPWA]);
}
