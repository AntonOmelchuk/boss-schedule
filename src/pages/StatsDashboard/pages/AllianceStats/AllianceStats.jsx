import { lazy, useMemo, useState } from "react";

import { BREAKPOINTS } from "../../../../constants/general";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import useTranslation from "../../../../hooks/useTranslation";
import useAppStore from "../../../../store/useAppStore";
import { attendancePeriod } from "../../../../utils/partyAttendance";
import DeferredChart from "../../components/DeferredChart";
import AttendanceFilter from "./components/AttendanceFilter";
import CPAvgOnlineMatrix from "./components/CPAvgOnlineMatrix/CPAvgOnlineMatrix";
import FullPartyLeaderboard from "./components/FullPartyLeaderboard/FullPartyLeaderboard";
import Leaderboard from "./components/Leaderboard/Leaderboard";
import SummaryCards from "./components/SummaryCards/SummaryCards";

const ActivityChart = lazy(
  () =>
    import("./components/AllianceActivityComboChart/AllianceActivityComboChart"),
);
const CPConsistencyMatrix = lazy(
  () => import("./components/CPConsistencyMatrix/CPConsistencyMatrix"),
);
const CPProgressLineChart = lazy(
  () => import("./components/CPProgressLineChart/CPProgressLineChart"),
);
const EventDeepDive = lazy(
  () => import("./components/EventDeepDive/EventDeepDive"),
);
const PerformanceChart = lazy(
  () => import("./components/PermomanceChart/PerfomanceChart"),
);

const AllianceStats = () => {
  const { t } = useTranslation();
  const [days, setDays] = useState(30);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const isDesktop = useMediaQuery(BREAKPOINTS.IS_DESKTOP);
  const history = useAppStore((state) => state.timelineData);

  const rankings = useMemo(
    () => attendancePeriod(history, days),
    [history, days],
  );

  const { events, summary, period } = rankings;
  const changePeriod = (next) => {
    setDays(next);
    setSelectedEvent(null);
  };

  return (
    <div className="md:px-8 md:pb-8 md:pt-2 text-white min-h-screen">
      <AttendanceFilter data={rankings} onChange={changePeriod} />
      {events.length ? (
        <SummaryCards summary={summary} weekly={period === 7} />
      ) : (
        <p
          role="status"
          className="mb-6 rounded-xl border border-slate-800 p-5 text-center text-slate-400"
        >
          {t.attendancePeriod.empty}
        </p>
      )}

      <div className="grid grid-cols-1 min-[1240px]:grid-cols-2 min-[1700px]:grid-cols-3 gap-8 items-stretch w-full">
        <Leaderboard />
        <FullPartyLeaderboard rows={rankings.fullParty} />
        <CPAvgOnlineMatrix rows={rankings.averageOnline} />
      </div>
      {isDesktop && (
        <DeferredChart>
          <PerformanceChart />
        </DeferredChart>
      )}
      {events.length > 0 && (
        <>
          {isDesktop && (
            <>
              <DeferredChart>
                <CPConsistencyMatrix matrixData={rankings.consistency} />
              </DeferredChart>
              <DeferredChart>
                <ActivityChart
                  rawTimeline={events}
                  onEventClick={setSelectedEvent}
                />
              </DeferredChart>
            </>
          )}
          <DeferredChart>
            <EventDeepDive
              rawTimeline={events}
              selectedIndex={selectedEvent}
              onSelectEvent={setSelectedEvent}
            />
          </DeferredChart>
          {isDesktop && (
            <DeferredChart>
              <CPProgressLineChart
                rawTimeline={events}
                allCPNames={rankings.partyNames}
              />
            </DeferredChart>
          )}
        </>
      )}
    </div>
  );
};

export default AllianceStats;
