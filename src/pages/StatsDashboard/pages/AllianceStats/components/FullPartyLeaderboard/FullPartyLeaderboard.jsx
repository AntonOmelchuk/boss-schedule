import { Crown, Trophy } from "lucide-react";

import useTranslation from "../../../../../../hooks/useTranslation";
import CPNameItem from "../CPNameItem/CPNameItem";
import HeaderList from "../HeaderList/HeaderList";

const FullPartyLeaderboard = ({ rows }) => {
  const { t } = useTranslation();
  if (!rows.length) return null;

  const topCP = rows[0].fullPartyCount > 0 ? rows[0] : null;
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
              {topCP.fullPartyCount}x {t.fullPartyLeaderboard.fullText}
            </span>
          </div>
        </div>
      )}

      {/* Roster List */}
      <div className="h-150 flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar">
        {rows.map(
          ({ cpName, fullPartyCount, attendedEvents, fullPartyRate }, index) => {
            const fillWidth = Math.min(
              (fullPartyCount / maxFullParties) * 100,
              100,
            );

            return (
              <div key={cpName} className="flex flex-col gap-1.5 group">
                <div className="flex justify-between items-center text-xs">
                  {/* Left: Rank & Name */}
                  <CPNameItem cpName={cpName} index={index} />

                  {/* Right: Stats */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs md:text-sm min-[1820px]:text-lg text-slate-400">
                      {fullPartyRate}% {t.fullPartyLeaderboard?.efficiencyText}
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
