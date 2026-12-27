import { lazy } from "react";
import { useLocation } from "react-router-dom";

import TitleWithWatermark from "../../components/TitleWithWatermark/TitleWithWatermark";
import LoadBoundary from "../../components/UI/LoadBoundary";
import Watermark from "../../components/Watermark/Watermark";
import { BREAKPOINTS } from "../../constants/general";
import useMediaQuery from "../../hooks/useMediaQuery";
import DashboardPanel from "./components/DashboardPanel";
import HoldingStats from "./pages/HoldingStats/HoldingStats";

const PartyComparison = lazy(() => import("./pages/PartyComparison/PartyComparison"));
const AllianceStats = lazy(() => import("./pages/AllianceStats/AllianceStats"));
const EpicStats = lazy(() => import("./pages/EpicStats/EpicStats"));

const StatsDashboard = () => {
  const { hash: routeHash } = useLocation();
  const hash = routeHash || "#points";
  const isMobile = useMediaQuery(BREAKPOINTS.IS_MOBILE);

  if (hash === "#castles" || hash === "#clan-halls") {
    return <HoldingStats key={hash} category={hash === "#castles" ? "siege" : "ch"} />;
  }

  const kind = hash === "#epic" ? "epic" : "points";

  return (
    <div className="min-h-screen text-slate-100 md:p-6 flex flex-col gap-6">
      {isMobile ? (
        <Watermark className="mx-auto" />
      ) : (
        <TitleWithWatermark
          title="The 3rd Side Analytics"
          size={isMobile ? "sm" : "xl"}
          className=""
        />
      )}

      {/* Dynamic Content */}
      <main className="w-full">
        <DashboardPanel key={kind} kind={kind}>
          {(refreshId) => (
            <LoadBoundary>
              {hash === "#compare" ? <PartyComparison refreshId={refreshId} />
                : kind === "epic" ? <EpicStats /> : <AllianceStats />}
            </LoadBoundary>
          )}
        </DashboardPanel>
      </main>
    </div>
  );
};

export default StatsDashboard;
