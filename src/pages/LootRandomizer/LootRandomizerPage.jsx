import { Dices } from "lucide-react";
import { useEffect, useState } from "react";

import PageBadgeTitle from "../../components/UI/PageBadgeTitle";
import useTranslation from "../../hooks/useTranslation";
import { fetchLootStats } from "../../services/lootHistory";
import { canDrawLoot, useLootStore } from "../../store/useLootStore";
import { indexLootStats } from "../../utils/lootHistory";
import LootBuilder from "./components/LootBuilder";
import LootResults from "./components/LootResults";
import PartySelector from "./components/PartySelector";
import SimplePartyRandomizer from "./components/SimplePartyRandomizer";

const LootRandomizerPage = () => {
  const { t } = useTranslation();
  const canDraw = useLootStore(canDrawLoot);
  const runLootDistribution = useLootStore((state) => state.runLootDistribution);
  const endLootSession = useLootStore((state) => state.endLootSession);

  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(false);
  const [revision, setRevision] = useState(0);
  const refreshStats = () => setRevision((value) => value + 1);

  useEffect(() => () => endLootSession(), [endLootSession]);
  useEffect(() => {
    const controller = new AbortController();
    setStatsError(false);
    fetchLootStats(controller.signal)
      .then((rows) => { if (!controller.signal.aborted) setStats(indexLootStats(rows)); })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStats(null);
          setStatsError(true);
        }
      });
    return () => controller.abort();
  }, [revision]);

  return (
    <div className="min-h-screen pb-16 space-y-6 py-4">
      <PageBadgeTitle
        badgeText={t.navLoot}
        title={t.loot.title}
        subTitle={t.loot.subtitle}
        bgColor="bg-amber-500"
      />

      <PartySelector stats={stats} statsError={statsError} refreshStats={refreshStats} />

      <div className="hidden xl:block space-y-6">
        <LootBuilder />

        <div className="flex justify-center">
          <button
            onClick={runLootDistribution}
            disabled={!canDraw || saving}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400
              hover:to-yellow-300 active:scale-95 text-slate-950 font-black text-base shadow-xl shadow-amber-500/20
              flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <span><Dices size="1em" className="inline" /></span> {t.loot.runDistributionBtn}
          </button>
        </div>

        <LootResults saving={saving} setSaving={setSaving} refreshStats={refreshStats} />
      </div>

      <div className="xl:hidden space-y-4">
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
          {t.loot.mobileModeNotice}
        </div>
        <SimplePartyRandomizer />
      </div>
    </div>
  );
};

export default LootRandomizerPage;
