import { lazy, useMemo, useState } from "react";

import { BREAKPOINTS } from "../../../../constants/general";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import useAppStore from "../../../../store/useAppStore";
import { buildPartyRankings } from "../../../../utils/partyAttendance";
import DeferredChart from "../../components/DeferredChart";
import CPAvgOnlineMatrix from "./components/CPAvgOnlineMatrix/CPAvgOnlineMatrix";
import FullPartyLeaderboard from "./components/FullPartyLeaderboard/FullPartyLeaderboard";
import Leaderboard from "./components/Leaderboard/Leaderboard";
import SummaryCards from "./components/SummaryCards/SummaryCards";

const ActivityChart = lazy(() => import("./components/AllianceActivityComboChart/AllianceActivityComboChart"));
const CPConsistencyMatrix = lazy(() => import("./components/CPConsistencyMatrix/CPConsistencyMatrix"));
const CPProgressLineChart = lazy(() => import("./components/CPProgressLineChart/CPProgressLineChart"));
const EventDeepDive = lazy(() => import("./components/EventDeepDive/EventDeepDive"));
const PerformanceChart = lazy(() => import("./components/PermomanceChart/PerfomanceChart"));

const AllianceStats = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const isDesktop = useMediaQuery(BREAKPOINTS.IS_DESKTOP);
  const timeline = useAppStore((state) => state.timelineData.timeline);
  const rankings = useMemo(() => buildPartyRankings(timeline), [timeline]);

  return (
    <div className="md:px-8 md:pb-8 md:pt-2 text-white min-h-screen">
      <SummaryCards />

      <div className="grid grid-cols-1 min-[1240px]:grid-cols-2 min-[1700px]:grid-cols-3 gap-8 items-stretch w-full">
        <Leaderboard />
        <FullPartyLeaderboard rows={rankings.fullParty} />
        <CPAvgOnlineMatrix rows={rankings.averageOnline} />
      </div>
      {isDesktop && (
        <>
          <DeferredChart><PerformanceChart /></DeferredChart>
          <DeferredChart><CPConsistencyMatrix matrixData={rankings.consistency} /></DeferredChart>
          <DeferredChart><ActivityChart onEventClick={setSelectedEvent} /></DeferredChart>
        </>
      )}
      <DeferredChart>
        <EventDeepDive selectedEventLabel={selectedEvent} onSelectEvent={setSelectedEvent} />
      </DeferredChart>
      {isDesktop && <DeferredChart><CPProgressLineChart /></DeferredChart>}
    </div>
  );
};

export default AllianceStats;
