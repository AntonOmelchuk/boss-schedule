import { BarChart3, History, Settings } from "lucide-react";
import { useState } from "react";

import useTranslation from "../../../hooks/useTranslation";
import LootHistoryPanel from "../components/loot/LootHistoryPanel";
import LootPolicyModule from "./LootPolicyModule";

const LootDistributionModule = () => {
  const { t } = useTranslation();
  const l = t.admin.lootHistory;
  const [tab, setTab] = useState("settings");
  const tabs = [["settings", Settings], ["analytics", BarChart3], ["history", History]];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {tabs.map(([value, Icon]) => (
          <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)}
            className={`flex flex-wrap items-center justify-center gap-1.5 rounded-lg border p-2 text-sm font-bold
              cursor-pointer ${tab === value ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
            : "border-slate-800 bg-slate-900/60 text-slate-400"}`}>
            <Icon size={16} /> {l[value]}
          </button>
        ))}
      </div>
      {tab === "settings" ? <LootPolicyModule /> : <LootHistoryPanel view={tab} />}
    </div>
  );
};

export default LootDistributionModule;
