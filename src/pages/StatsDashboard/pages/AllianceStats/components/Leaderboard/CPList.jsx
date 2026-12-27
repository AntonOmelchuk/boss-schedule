import { SORT } from "../../../../../../constants/general";
import useTranslation from "../../../../../../hooks/useTranslation";
import { rankedMatches } from "../../../../../../utils/partyAttendance";
import CPNameItem from "../CPNameItem/CPNameItem";

const CPList = ({ data, viewMode, filter }) => {
  const { t } = useTranslation();
  const matches = rankedMatches(data, filter);
  const getTier = (index, total) => {
    if (total === 0)
      return { label: "B", color: "text-slate-400 bg-slate-800" };
    const ratio = index / total;
    if (ratio <= 0.15)
      return {
        label: "S-TIER",
        color: "text-amber-400 bg-amber-950/40 border-amber-800/50",
      };
    if (ratio <= 0.55)
      return {
        label: "A-TIER",
        color: "text-indigo-300 bg-indigo-950/40 border-indigo-800/50",
      };
    return {
      label: "B-TIER",
      color: "text-slate-400 bg-slate-900 border-slate-800",
    };
  };

  return (
    <div className="max-h-175 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
      {!matches.length && <p className="py-4 text-center text-sm text-slate-400">{t.attendancePeriod.noMatch}</p>}
      {matches.map(
        ({ cp_name, points, contribution_pct, gb_pts_ratio, index, own }) => {
          const tier = getTier(index, data.length);
          return (
            <div
              key={cp_name}
              data-mine={own}
              className="flex justify-between items-center p-1 md:p-3 bg-slate-900/30 rounded-lg border
              border-slate-700/40 hover:bg-slate-800 transition data-[mine=true]:border-sky-400/70
              data-[mine=true]:bg-sky-400/10"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <CPNameItem
                  onOpen={filter.openParty}
                  cpName={cp_name}
                  index={index}
                  viewMode={viewMode}
                />
                {viewMode === SORT.POINTS && (
                  <div
                    className={`flex self-wrap text-left px-1 md:px-1.5 md:py-0.5 text-[8px] md:text-[10px] font-bold
                      rounded border mt-0.5 ${tier.color}`}
                  >
                    {tier.label}
                  </div>
                )}
              </div>

              <div className="text-right">
                {viewMode === SORT.POINTS ? (
                  <>
                    <span className="font-bold text-indigo-300 text-sm md:text-lg block">
                      {points} pts
                    </span>
                    <span className="text-xs md:text-sm text-slate-400">
                      {contribution_pct}%
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-bold text-amber-300 text-sm block">
                      {gb_pts_ratio ?? 0} ratio
                    </span>
                    <span className="text-[10px] xl:text-xs text-slate-400">
                      {points} {t.leaderboard.ptsTotal}
                    </span>
                  </>
                )}
              </div>
            </div>
          );
        },
      )}
    </div>
  );
};

export default CPList;
