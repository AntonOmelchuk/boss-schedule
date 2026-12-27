import { useEffect, useState } from "react";

import { BASE_URL } from "../../../../constants/general";
import { fetchCpRoster } from "../../../../services/cpDirectory";

async function loadActivity(cp, signal) {
  const response = await fetch(`${BASE_URL}/api/cp-activity?${new URLSearchParams({ cp })}`, { signal });
  // Keep legacy nickname-only sheets and older API deployments usable.

  const data = response.ok ? await response.json() : null;
  if (data?.members?.length) return data;
  return {
    members: await fetchCpRoster(cp, signal), periods: {}, failed: !response.ok && response.status !== 404,
  };
}

export function useMemberActivity(cp, refreshId) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!cp) return;
    const controller = new AbortController();
    const { signal } = controller;
    let lastLoad = 0;
    const load = async () => {
      if (document.hidden || Date.now() - lastLoad < 300000) return;
      lastLoad = Date.now();
      try {
        const data = await loadActivity(cp, signal);
        if (!signal.aborted) setResult({ cp, ...data });
      } catch {
        if (!signal.aborted) setResult({ cp, members: false, periods: {} });
      }
    };
    load();
    const timer = setInterval(load, 30000);
    document.addEventListener("visibilitychange", load);
    return () => {
      document.removeEventListener("visibilitychange", load);
      controller.abort();
      clearInterval(timer);
    };
  }, [cp, refreshId]);
  if (!cp) return null;
  return result?.cp === cp ? result : { members: null, periods: {} };
}
