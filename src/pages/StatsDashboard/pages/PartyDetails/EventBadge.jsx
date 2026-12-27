import { Castle, Landmark, Swords } from "lucide-react";

import { BOSS_ICONS, EPIC_COLORS } from "../../../../constants/general";

const aliases = { QA: "Queen Ant", QueenAnt: "Queen Ant", Tezza: "Frintezza", ClanHall: "Clan Hall" };
const holdings = { Siege: [Castle, "#38bdf8"], "Clan Hall": [Landmark, "#10b981"] };

export function eventColor(name) {
  const label = aliases[name] || name;
  return EPIC_COLORS[label] || holdings[label]?.[1] || "#94a3b8";
}

export default function EventBadge({ name }) {
  const label = aliases[name] || name;
  const color = eventColor(name);
  const image = BOSS_ICONS[label];
  const Icon = holdings[label]?.[0] || Swords;
  return (
    <span className="inline-flex min-w-0 items-center gap-2 rounded-lg border py-1 pl-1 pr-2 font-bold text-slate-100"
      style={{ borderColor: color + "99", backgroundColor: color + "25" }}>
      {image ? <img className="size-6 shrink-0 object-contain sm:size-7" src={image} alt="" />
        : <Icon className="mx-1 size-5 shrink-0" color={color} />}
      <span className="wrap-anywhere">{label}</span>
    </span>
  );
}
