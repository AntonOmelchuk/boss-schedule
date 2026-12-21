import { Castle, Crown, Landmark } from "lucide-react";

import EventIcon from "../../../components/EventIcon/EventIcon";
import useTranslation from "../../../hooks/useTranslation";
import { eventLabel, ownsHolding } from "../../../utils/allianceDirectory";
import { getBossColor } from "../../../utils/general";
import { holdingArtwork } from "../../../utils/holdingIcons";

export default function ClanDetails({ clan, events }) {
  const { t } = useTranslation();
  const owned = events.filter((event) => ["siege", "ch"].includes(event.category) && ownsHolding(clan, event.owner));
  if (!clan.leader && !owned.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
      {clan.leader && (
        <span title={t.roster.leader} className="inline-flex min-w-0 items-center gap-1.5 font-bold text-amber-200">
          <Crown size={14} className="shrink-0" /> <span className="wrap-anywhere">{clan.leader}</span>
        </span>
      )}
      {owned.map((event) => (
        <span key={event.event || event.name}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-950 px-2 py-1">
          {holdingArtwork(event.event || event.name, event.category)
            ? <EventIcon size={24} icon={event.category === "ch" ? "🛡️" : "🏰"}
              name={event.event || event.name} category={event.category}
              relation={event.relation} bossColor={getBossColor(event.event || event.name, event.relation)}
              className="rounded-md flex shrink-0 items-center justify-center text-sm" />
            : event.category === "siege"
              ? <Castle size={13} className="text-sky-300" aria-label={t.roster.castle} />
              : <Landmark size={13} className="text-emerald-300" aria-label={t.roster.hall} />}
          {eventLabel(event.name, event)}
        </span>
      ))}
    </div>
  );
}
