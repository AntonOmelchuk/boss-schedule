import { Zap } from "lucide-react";

import { LANGUAGES } from "../../../../../../constants/general";
import useTranslation from "../../../../../../hooks/useTranslation";
import CPNameItem from "../CPNameItem/CPNameItem";
import HeaderList from "../HeaderList/HeaderList";

const CPAvgOnlineMatrix = ({ rows }) => {
  const { t, language } = useTranslation();
  if (!rows.length) return null;

  const maxOnline = Math.max(1, ...rows.map((row) => row.avgOnline));
  const plurals = new Intl.PluralRules(language === LANGUAGES.UA ? "uk" : "en");
  const getEventsLabel = (count) => {
    const form = plurals.select(count);
    if (form === "one") return t.cpAvgOnlineMatrix.eventOne;
    if (form === "few") return t.cpAvgOnlineMatrix.eventsFew;
    return t.cpAvgOnlineMatrix.eventsMany;
  };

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
        {rows.map(
          ({ cpName, avgOnline, attendedEvents }, index) => {
            // % from strongest CP
            const fillPercentage = Math.min(
              (avgOnline / maxOnline) * 100,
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
                        {t.cpAvgOnlineMatrix.playersPerEvent}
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
