import { useLocation } from "react-router-dom";

import TitleWithWatermark from "../../components/TitleWithWatermark/TitleWithWatermark";
import Watermark from "../../components/Watermark/Watermark";
import { BREAKPOINTS } from "../../constants/general";
import useMediaQuery from "../../hooks/useMediaQuery";
import AllianceStats from "./pages/AllianceStats/AllianceStats";
import EpicStats from "./pages/EpicStats/EpicStats";
import HoldingStats from "./pages/HoldingStats/HoldingStats";

const StatsDashboard = () => {
  const { hash: routeHash } = useLocation();
  const isDesktop = useMediaQuery(BREAKPOINTS.IS_DESKTOP);
  const hash = routeHash || (isDesktop ? "#points" : "#castles");
  const isMobile = useMediaQuery(BREAKPOINTS.IS_MOBILE);

  if (hash === "#castles" || hash === "#clan-halls") {
    return <HoldingStats key={hash} category={hash === "#castles" ? "siege" : "ch"} />;
  }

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
        {hash === "#epic" ? <EpicStats /> : <AllianceStats />}
      </main>
    </div>
  );
};

export default StatsDashboard;
