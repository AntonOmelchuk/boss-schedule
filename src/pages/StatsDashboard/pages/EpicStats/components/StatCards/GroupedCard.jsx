import { EPIC_COLORS } from "../../../../../../constants/general";

const GroupedCard = ({ groupedLoot }) => {
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-1.5">
      {groupedLoot.map(({ name, count }) => {
        const epicColor = EPIC_COLORS[name] || "#f59e0b";

        return (
          <div
            key={name}
            style={{
              backgroundColor: `${epicColor}20`,
              borderColor: `${epicColor}`,
              color: "#fff",
            }}
            className="flex max-w-full items-center gap-1.5 text-sm font-bold px-2 py-1
              rounded-lg border transition-all select-none"
          >
            <span className="wrap-anywhere">{name}</span>
            <span
              style={{ backgroundColor: `color-mix(in srgb, ${epicColor} 65%, white)` }}
              className="text-slate-950 px-1 py-0.5 rounded text-xs"
            >
              ×{count}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default GroupedCard;
