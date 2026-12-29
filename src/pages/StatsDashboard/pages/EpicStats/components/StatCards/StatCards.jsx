import { useMemo } from "react";
import { useShallow } from "zustand/shallow";

import useTranslation from "../../../../../../hooks/useTranslation";
import useAppStore from "../../../../../../store/useAppStore";
import Card from "./Card";
import GroupedCard from "./GroupedCard";
import Header from "./Header";

const StatCards = () => {
  const { t } = useTranslation();
  const { summary, unassigned_loot } = useAppStore(
    useShallow((state) => ({
      summary: state.epicData?.summary,
      unassigned_loot: state.epicData?.unassigned_loot,
    })),
  );

  // Count same epic
  const groupedLoot = useMemo(() => {
    if (!unassigned_loot || unassigned_loot.length === 0) return [];

    const map = new Map();

    unassigned_loot.forEach((item) => {
      const name = item.epic_name?.trim() || "—";
      if (!map.has(name)) {
        map.set(name, { name, count: 0 });
      }
      map.get(name).count += 1;
    });

    return Array.from(map.values());
  }, [unassigned_loot]);

  if (!summary || !unassigned_loot) return null;

  const { total_farmed, total_shared, unassigned_count } = summary || {};

  return (
    <div
      className="bg-slate-900/30 backdrop-blur-md border border-slate-800 rounded-2xl
        p-2 md:p-4 xl:p-6 shadow-xl flex flex-col gap-4 sm:gap-6"
    >
      <Header />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 md:gap-4">
        <Card title={t.epicTotals.farmed} value={total_farmed} />
        <Card title={t.epicTotals.shared} value={total_shared} />

        {/* Treasury Card */}
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="text-base text-amber-300 uppercase font-semibold">{t.epicTotals.treasury}</span>
            <span className="text-2xl font-extrabold text-amber-400 tabular-nums">{unassigned_count}</span>
          </div>

          {groupedLoot.length > 0 && <GroupedCard groupedLoot={groupedLoot} />}
        </div>
      </div>
    </div>
  );
};

export default StatCards;
