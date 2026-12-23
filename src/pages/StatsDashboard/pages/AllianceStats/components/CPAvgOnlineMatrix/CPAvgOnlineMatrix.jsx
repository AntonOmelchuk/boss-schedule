import { Zap } from "lucide-react";
import { useMemo } from "react";

import useTranslation from "../../../../../../hooks/useTranslation";
import useAppStore from "../../../../../../store/useAppStore";
import CPNameItem from "../CPNameItem/CPNameItem";
import HeaderList from "../HeaderList/HeaderList";

// Min visited events to be in top
const MIN_EVENTS_THRESHOLD = 10;

const CPAvgOnlineMatrix = () => {
  const { t } = useTranslation();
  const rawTimeline = useAppStore(
    (state) => state.timelineData?.timeline || [],
  );

  // Helper forplural forms of events count
  const getEventsLabel = (count) => {
    if (count === 1) return t.cpAvgOnlineMatrix.eventOne;
    if (count >= 2 && count <= 4) return t.cpAvgOnlineMatrix.eventsFew;
    return t.cpAvgOnlineMatrix.eventsMany;
  };

  // 1. Calculate average online for each CP
  const cpOnlineData = useMemo(() => {
    if (!rawTimeline.length) return { list: [], maxOnline: 0 };

    const systemKeys = ["date", "action", "event_label", "total_players"];
    const cpNames = Object.keys(rawTimeline[0]).filter(
      (key) => !systemKeys.includes(key),
    );
    console.log("cp names: ", cpNames);
    const list = cpNames.map((cp) => {
      let attendedEvents = 0;
      let totalPlayersSum = 0;

      rawTimeline.forEach((entry) => {
        const count = Number(entry[cp]) || 0;
        if (count > 0) {
          attendedEvents += 1;
          totalPlayersSum += count;
        }
      });

      const avgOnline =
        attendedEvents > 0
          ? Math.round((totalPlayersSum / attendedEvents) * 10) / 10
          : 0;

      return {
        cpName: cp,
        avgOnline,
        attendedEvents,
      };
    });

    // 2. Double sort
    list.sort((a, b) => {
      const aHasMinEvents = a.attendedEvents >= MIN_EVENTS_THRESHOLD;
      const bHasMinEvents = b.attendedEvents >= MIN_EVENTS_THRESHOLD;

      // Compare CP by min events threshold
      if (aHasMinEvents && !bHasMinEvents) return -1;
      if (!aHasMinEvents && bHasMinEvents) return 1;

      // 1st priority: avg online
      if (b.avgOnline !== a.avgOnline) {
        return b.avgOnline - a.avgOnline;
      }

      // 2nd priority: visited events
      return b.attendedEvents - a.attendedEvents;
    });

    // Max online for progress bar
    const maxOnline = Math.max(...list.map((item) => item.avgOnline), 1);

    return { list, maxOnline };
  }, [rawTimeline]);

  if (!cpOnlineData.list.length) return null;
  console.log("cpOnlineData: ", cpOnlineData);

  return (
    <div
      className="bg-slate-900/30 backdrop-blur-md border border-slate-800 rounded-2xl
      p-2 md:p-4 shadow-xl flex flex-col gap-4 h-full min-[1240px]:col-span-2 min-[1700px]:col-span-1"
    >
      {/* Header */}
      <HeaderList
        icon={<Zap size="1em" className="inline" />}
        title={t.cpAvgOnlineMatrix.title}
        text={t.cpAvgOnlineMatrix.subtitle}
      />

      {/* List of Bars */}
      <div className="h-175 flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar">
        {cpOnlineData.list.map(
          ({ cpName, avgOnline, attendedEvents }, index) => {
            // % from strongest CP
            const fillPercentage = Math.min(
              (avgOnline / cpOnlineData.maxOnline) * 100,
              100,
            );

            return (
              <div key={cpName} className="flex flex-col gap-1 group">
                <div className="flex justify-between items-center text-xs">
                  <CPNameItem cpName={cpName} index={index} />
                  <div className="flex items-center gap-2">
                    <span className="text-xs md:text-sm min-[1820px]:text-lg text-slate-500">
                      ({attendedEvents} {getEventsLabel(attendedEvents)})
                    </span>
                    <span className="font-mono font-bold text-sky-400 text-xs md:text-sm min-[1820px]:text-lg">
                      {avgOnline}{" "}
                      <span className="text-xs md:text-sm min-[1820px]:text-lg text-slate-400 font-normal">
                        {t.cpAvgOnlineMatrix.ptsPerEvent}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Progress Bar Container */}
                <div
                  className="w-full bg-slate-950/60 rounded-full h-2.5 p-0.5 border
                  border-slate-800/80 overflow-hidden"
                >
                  <div
                    className="bg-gradient-to-r from-sky-600 via-indigo-500 to-amber-500
                    h-full rounded-full transition-all duration-500 ease-out group-hover:brightness-125"
                    style={{ width: `${fillPercentage}%` }}
                  />
                </div>
              </div>
            );
          },
        )}
      </div>
    </div>
  );
};

export default CPAvgOnlineMatrix;
