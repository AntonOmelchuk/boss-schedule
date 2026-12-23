import { X } from "lucide-react";
import { MapPin } from "lucide-react";

import BadgeOwner from "../../../components/BadgeOwner/BadgeOwner";
import EventIcon from "../../../components/EventIcon/EventIcon";
import OutPrime from "../../../components/OutPrime/OutPrime";
import { CATEGORIES_STYLE } from "../../../constants/general";
import useTranslation from "../../../hooks/useTranslation";
import { hallLocation } from "../../../utils/clanHall";
import {
  formatDateForZone,
  formatTimeForZone,
  getBossColor,
  getDiplomacyConfig,
  getEventIsoTime,
} from "../../../utils/general";

const TableList = ({
  events,
  localTimezone,
  showLocalTime,
  activeTimezones,
  setDeletedEventIds,
}) => {
  const { t, language } = useTranslation();

  return (
    <>
      {events?.map(
        ({ id, ts, name, icon, category, type, owner, relation, isOutPrime, location }) => {
          const directions = hallLocation({ category, type, location });
          const isoTime = getEventIsoTime(ts);
          const { badgeClass } = getDiplomacyConfig(relation);
          const bossColor = getBossColor(name, relation);

          return (
            <tr key={id} className="hover:bg-slate-800/30 transition-colors">
              <td className="p-4 font-bold text-slate-200">
                <div className="grid grid-cols-[72px_minmax(13rem,1fr)_10rem_1rem] items-center gap-3 group">
                  <span>
                    <EventIcon
                      size={72}
                      icon={icon}
                      name={name}
                      category={category}
                      relation={relation}
                      bossColor={bossColor}
                    />
                  </span>
                  <div className="min-w-0 max-w-sm">
                    <span className="text-xl">{name}</span>
                    {directions && (
                      <div className="mt-1 flex gap-1.5 text-sm font-normal text-slate-300">
                        <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-400" />
                        <span className="whitespace-pre-line wrap-anywhere">
                          <span className="font-semibold text-emerald-300">{t.admin.holdings.location}</span>
                          {" · "}{directions}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col items-start gap-1">
                    {owner && (
                      <BadgeOwner badgeClass={badgeClass} owner={owner} />
                    )}
                    {isOutPrime && <OutPrime />}
                  </div>
                  <button
                    onClick={() => setDeletedEventIds((p) => [...p, id])}
                    className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100
                      transition-all p-1 text-xs font-bold cursor-pointer"
                  >
                    <X size="1em" className="inline" />
                  </button>
                </div>
              </td>
              <td className="p-4">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase
                  tracking-wider border ${CATEGORIES_STYLE[category] || "border-slate-700"}`}
                >
                  {t[category]}
                </span>
              </td>
              <td className="p-4 font-mono">
                <div className="text-slate-400 text-xs font-bold">
                  {formatDateForZone(isoTime, "UTC", language)}
                </div>
                <div className="text-base md:text-xl font-black text-slate-200 mt-1">
                  {formatTimeForZone(isoTime, "UTC")}
                </div>
              </td>
              {showLocalTime && (
                <td className="p-4 font-mono bg-slate-950/5">
                  <div className="text-slate-400/60 text-xs font-bold">
                    {formatDateForZone(isoTime, localTimezone, language)}
                  </div>
                  <div className="text-base md:text-xl font-black text-slate-400 mt-1">
                    {formatTimeForZone(isoTime, localTimezone)}
                  </div>
                </td>
              )}
              {activeTimezones.map((tz) => (
                <td key={tz} className="p-4 font-mono bg-slate-950/5">
                  <div className="text-slate-300/60 text-xs font-bold">
                    {formatDateForZone(isoTime, tz, language)}
                  </div>
                  <div className="text-base md:text-xl font-black text-slate-300 mt-1">
                    {formatTimeForZone(isoTime, tz)}
                  </div>
                </td>
              ))}
            </tr>
          );
        },
      )}
    </>
  );
};

export default TableList;
