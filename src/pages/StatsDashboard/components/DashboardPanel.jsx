import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import Error from "../../../components/Error/Error";
import LoaderWithLogo from "../../../components/UI/LoaderWithLogo";
import { BASE_URL, LANGUAGES } from "../../../constants/general";
import useTranslation from "../../../hooks/useTranslation";
import { createDashboard } from "../../../services/dashboard";
import useAppStore from "../../../store/useAppStore";

const dashboards = {
  points: createDashboard(BASE_URL, "points"),
  epic: createDashboard(BASE_URL, "epic"),
};

const DashboardPanel = ({ kind, children }) => {
  const { language, t } = useTranslation();
  const labels = t.statsRefresh;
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
    update(refreshId > 0);
    const check = () => update();
    const timer = window.setInterval(check, 30000);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [kind, refreshId]);

  const refresh = () => setRefreshId((id) => id + 1);

  if (!snapshot) {
    if (busy)
      return (
        <LoaderWithLogo
          label={
            kind === "epic" ? labels.loadingEpics : t.loadingAllianceAnalytics
          }
        />
      );
    return <Error title={labels.unavailable} onClickHandler={refresh} />;
  }

  const updated = new Date(snapshot.updatedAt);
  return (
    <>
      <div
        className={`flex flex-wrap items-center justify-end gap-x-3 gap-y-2 py-2 text-xs text-slate-400
          ${kind === "points" ? "md:mx-8" : ""}`}
      >
        <span role="status" className={snapshot.stale ? "text-amber-300" : ""}>
          {snapshot.stale ? labels.cached : labels.updated}{" "}
          <time dateTime={updated.toISOString()}>
            {updated.toLocaleString(
              language === LANGUAGES.UA ? "uk-UA" : "en-GB",
              {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              },
            )}
          </time>
        </span>
        <button
          type="button"
          onClick={refresh}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70
            px-3 py-2 font-semibold text-slate-200 cursor-pointer hover:border-sky-400 hover:text-sky-300
            disabled:opacity-60 disabled:cursor-wait"
        >
          <RefreshCw
            size={14}
            aria-hidden="true"
            className={busy ? "motion-safe:animate-spin" : ""}
          />
          {busy ? labels.updating : labels.refresh}
        </button>
      </div>
      {children}
    </>
  );
};

export default DashboardPanel;
