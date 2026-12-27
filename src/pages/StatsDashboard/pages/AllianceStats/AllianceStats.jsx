import { lazy, useState } from "react";

import { BREAKPOINTS } from "../../../../constants/general";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import useTranslation from "../../../../hooks/useTranslation";
import useAuthStore from "../../../../store/useAuthStore";
import DeferredChart from "../../components/DeferredChart";
import PartyDialog from "../PartyDetails/PartyDialog";
import usePartyPeriod from "../PartyDetails/usePartyPeriod";
import AttendanceFilter from "./components/AttendanceFilter";
import CPAvgOnlineMatrix from "./components/CPAvgOnlineMatrix/CPAvgOnlineMatrix";
import FullPartyLeaderboard from "./components/FullPartyLeaderboard/FullPartyLeaderboard";
import Leaderboard from "./components/Leaderboard/Leaderboard";
import PartySearch from "./components/PartySearch";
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
  const mine = useAuthStore((s) => s.isAuthenticated ? String(s.user?.cp_name ?? "").trim() : "");
  const [query, setQuery] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const [party, openParty] = useState(null);
  const filter = { query, mine, onlyMine: Boolean(mine && onlyMine), openParty };
  const changeSearch = (value, own) => {
    setQuery(value);
    setOnlyMine(own);
  };
  const { history, rankings, change } = usePartyPeriod();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const isDesktop = useMediaQuery(BREAKPOINTS.IS_DESKTOP);
  const { events, summary, period } = rankings;
  const changePeriod = (next) => {
    change(next);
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

      {party && (
        <PartyDialog name={party} rankings={rankings} history={history} close={() => openParty(null)} />
      )}
      <PartySearch filter={filter} onChange={changeSearch} />
      <div className="grid grid-cols-1 min-[1240px]:grid-cols-2 min-[1700px]:grid-cols-3 gap-8 items-stretch w-full">
        <Leaderboard filter={filter} />
        <FullPartyLeaderboard filter={filter} rows={rankings.fullParty} />
        <CPAvgOnlineMatrix filter={filter} rows={rankings.averageOnline} />
      </div>
      {isDesktop && events.length > 0 && (
        <DeferredChart>
          <PerformanceChart rows={rankings.performance} mine={mine} />
        </DeferredChart>
      )}
      {events.length > 0 && (
        <>
          {isDesktop && (
            <>
              <DeferredChart>
                <CPConsistencyMatrix mine={mine} matrixData={rankings.consistency} />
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
