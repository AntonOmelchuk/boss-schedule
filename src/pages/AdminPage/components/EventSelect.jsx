import { ChevronDown } from "lucide-react";

import EventIcon from "../../../components/EventIcon/EventIcon";
import useTranslation from "../../../hooks/useTranslation";
import { eventGroups } from "../../../utils/allianceDirectory";
import { castleIconUrl } from "../../../utils/castleIcons";
import { getBossColor } from "../../../utils/general";

export default function EventSelect({ events, selected, onSelect, holdings = false }) {
  const { t } = useTranslation();
  const groups = Object.entries(eventGroups(events))
    .filter(([key, rows]) => rows.length && (!holdings || key === "siege" || key === "ch"));
  const event = events[selected];
  const name = event?.event || selected;
  const castle = castleIconUrl(name, event?.category);
  return (
    <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-400">
      <span className="uppercase">{t.respawnAdmin.selectEventLabel}</span>
      <div className="flex items-center gap-2">
        {castle && (
          <EventIcon size={48} icon="🏰" name={name} category={event.category}
            relation={event.relation} bossColor={getBossColor(name, event.relation)} />
        )}
        <div className="relative min-w-0 flex-1">
          <select
            value={selected}
            onChange={(event) => onSelect(event.target.value)}
            disabled={!groups.length}
            className="h-12 w-full appearance-none rounded-xl border border-slate-700 bg-slate-950 pl-4 pr-11 text-sm
              font-semibold text-white outline-none focus:border-amber-400 cursor-pointer"
          >
            {!groups.length && <option value="">{t.roster.noEvents}</option>}
            {groups.map(([category, rows]) => (
              <optgroup key={category} label={`${t.roster[category]} (${rows.length})`}>
                {rows.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
              </optgroup>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute right-4 top-4 text-slate-400" />
        </div>
      </div>
    </label>
  );
}
