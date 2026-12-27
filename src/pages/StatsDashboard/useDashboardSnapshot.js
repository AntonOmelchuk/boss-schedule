import { useEffect, useState } from "react";

import useAppStore from "../../store/useAppStore";
import { dashboards } from "./dashboards";

export default function useDashboardSnapshot(kind, parentRefresh = 0) {
  const [snapshot, setSnapshot] = useState(null);
  const [busy, setBusy] = useState(true);
  const [refreshId, setRefreshId] = useState(0);

  useEffect(() => {
    const dashboard = dashboards[kind];
    let active = true;
    let loading = false;

    const display = (next) => {
      if (next) {
        const { statsData, timelineData, summaryData, epicData } = next.data;
        useAppStore.setState(
          kind === "epic"
            ? { epicData }
            : { statsData, timelineData, summaryData },
        );
      }
      setSnapshot(next);
    };

    const update = async (force = false) => {
      if (loading || (!force && (document.hidden || !dashboard.needsUpdate())))
        return;
      loading = true;
      setBusy(true);
      const next = await dashboard.refresh(force);
      if (active) {
        display(next);
        setBusy(false);
      }
      loading = false;
    };

    display(dashboard.current());
    setBusy(false);
    update(refreshId > 0 || parentRefresh > 0);
    const check = () => update();
    const timer = window.setInterval(check, 30000);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [kind, refreshId, parentRefresh]);

  const refresh = () => setRefreshId((id) => id + 1);

  return { snapshot, busy, refresh, refreshId };
}
