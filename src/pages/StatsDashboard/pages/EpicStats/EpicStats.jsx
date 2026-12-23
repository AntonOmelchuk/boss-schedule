import { BREAKPOINTS } from "../../../../constants/general";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import DistributionHistory from "./components/DistributionHistory/DistributionHistory";
import EpicAllocation from "./components/EpicAllocation/EpicAllocation";
import EpicFarmedTimeline from "./components/EpicFarmedTimeline/EpicFarmedTimeline";
import EpicTypesBreakdownChart from "./components/EpicTypesBreakdownChart/EpicTypesBreakdownChart";
import StatCards from "./components/StatCards/StatCards";

const EpicStats = () => {
  const isDesktop = useMediaQuery(BREAKPOINTS.IS_DESKTOP);

  return (
    <div className="w-full md:pt-2 flex flex-col gap-8">
      <StatCards />
      <EpicTypesBreakdownChart />
      {isDesktop && <EpicAllocation />}
      <div className="grid grid-cols-1 min-[1950px]:grid-cols-2 gap-6 items-stretch w-full">
        <EpicFarmedTimeline />
        <DistributionHistory />
      </div>
    </div>
  );
};

export default EpicStats;
