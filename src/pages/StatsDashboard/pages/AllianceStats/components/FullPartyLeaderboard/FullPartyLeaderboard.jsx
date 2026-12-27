import { Crown, Trophy } from "lucide-react";
import { useState } from "react";

import Tab from "../../../../../../components/UI/Tab";
import useTranslation from "../../../../../../hooks/useTranslation";
import { byEfficiency, rankedMatches } from "../../../../../../utils/partyAttendance";
import CPNameItem from "../CPNameItem/CPNameItem";
import HeaderList from "../HeaderList/HeaderList";

const FullPartyLeaderboard = ({ rows, filter }) => {
  const { t } = useTranslation();
  const [efficiency, setEfficiency] = useState(false);
  if (!rows.length) return null;

  const labels = t.fullPartyLeaderboard;
  const sorted = efficiency ? byEfficiency(rows) : rows;
  const matches = rankedMatches(sorted, filter);
  const topCP = !filter.query && !filter.onlyMine && sorted[0].fullPartyCount > 0 ? sorted[0] : null;
  const maxFullParties = rows[0].fullPartyCount || 1;

  return (
    <div
      className="bg-slate-900/30 backdrop-blur-md border border-slate-800 rounded-2xl
      p-2 md:p-4 shadow-xl flex flex-col gap-5 h-full"
    >
      {/* Header */}
      <HeaderList
        icon={<Crown size="1em" className="inline" />}
        title={t.fullPartyLeaderboard.title}
        text={t.fullPartyLeaderboard.subtitle}
      />

      <div className="flex rounded-lg bg-slate-950 p-1">
        <Tab title={labels.byCount} isActive={!efficiency} className="flex-1 py-1 text-sm"
          onClickHandler={() => setEfficiency(false)} />
        <Tab title={labels.byRate} isActive={efficiency} className="flex-1 py-1 text-sm"
          onClickHandler={() => setEfficiency(true)} />
      </div>
      {efficiency && <p className="text-xs text-slate-400">{labels.priority}</p>}
      {/* Top Champion Hero Card */}
      {topCP && (
        <div
          className="relative overflow-hidden bg-linear-to-r from-amber-500/10 via-amber-500/5
          to-transparent border border-amber-500/30 rounded-xl p-2 md:p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="text-xs md:text-3xl"><Trophy size="1em" className="inline" /></span>
            <div>
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider block">
                {t.fullPartyLeaderboard.championLabel}
              </span>
              <h4 className="text-sm md:text-base font-extrabold text-slate-100">
                {topCP.cpName}
              </h4>
            </div>
          </div>
          <div className="text-right">
            <span className="text-sm md:text-xl font-black text-amber-400 font-mono block">
              {efficiency ? `${topCP.fullPartyRate}%` : `${topCP.fullPartyCount}× ${labels.fullText}`}
            </span>
          </div>
        </div>
      )}

      {/* Roster List */}
      <div className="max-h-150 flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar">
        {!matches.length && <p className="py-4 text-center text-sm text-slate-400">{t.attendancePeriod.noMatch}</p>}
        {matches.map(
          ({ cpName, fullPartyCount, attendedEvents, fullPartyRate, index, own }) => {
            const fillWidth = efficiency ? fullPartyRate : Math.min(
              (fullPartyCount / maxFullParties) * 100,
              100,
            );

            return (
              <div key={cpName} data-mine={own} className="flex flex-col gap-1.5 group rounded-lg p-1
                data-[mine=true]:bg-sky-400/10 data-[mine=true]:ring-1 data-[mine=true]:ring-inset
                data-[mine=true]:ring-sky-400/70">
                <div className="flex justify-between items-center text-xs">
                  {/* Left: Rank & Name */}
                  <CPNameItem onOpen={filter.openParty} cpName={cpName} index={index} />

                  {/* Right: Stats */}
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-xs md:text-sm min-[1820px]:text-lg text-slate-400">
                      {fullPartyRate}% <span className="hidden sm:inline">{labels.efficiencyText}</span>
                    </span>
                    <span
                      className="font-mono font-bold text-amber-400 text-xs md:text-sm min-[1820px]:text-lg
                     min-w-13.75 text-right"
                    >
                      {fullPartyCount}{" "}
                      <span className="text-xs md:text-sm min-[1820px]:text-lg text-slate-300 font-normal">
                        / {attendedEvents}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Progress Bar Track */}
                <div
                  className="w-full bg-slate-950/60 rounded-full h-2 p-0.5 border border-slate-800/80
                  overflow-hidden"
                >
                  <div
                    className="bg-gradient-to-r from-amber-600 to-amber-400 h-full rounded-full transition-all
                      duration-500 ease-out group-hover:brightness-125"
                    style={{ width: `${fillWidth}%` }}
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

export default FullPartyLeaderboard;
