import { RefreshCw } from "lucide-react";

import Error from "../../../components/Error/Error";
import { PagePending } from "../../../components/UI/PageLoading";
import { LANGUAGES } from "../../../constants/general";
import useTranslation from "../../../hooks/useTranslation";
import useDashboardSnapshot from "../useDashboardSnapshot";

const DashboardPanel = ({ kind, children }) => {
  const { language, t } = useTranslation();
  const labels = t.statsRefresh;
  const { snapshot, busy, refresh, refreshId } = useDashboardSnapshot(kind);

  if (!snapshot) {
    if (busy) return <PagePending />;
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
      {typeof children === "function" ? children(refreshId) : children}
    </>
  );
};

export default DashboardPanel;
