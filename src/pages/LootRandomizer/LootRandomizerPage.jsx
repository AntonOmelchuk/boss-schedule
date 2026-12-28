import { Dices } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import PageBadgeTitle from "../../components/UI/PageBadgeTitle";
import { canSaveLoot } from "../../constants/roles";
import useTranslation from "../../hooks/useTranslation";
import { fetchLootStats } from "../../services/lootHistory";
import { fetchWeeklyPreview, rollWeighted, weightedQueue } from "../../services/lootWeighted";
import useAuthStore from "../../store/useAuthStore";
import { canDrawLoot, useLootStore } from "../../store/useLootStore";
import { indexLootStats } from "../../utils/lootHistory";
import { selectedEligible, weightedResults } from "../../utils/lootWeighted";
import LootBuilder from "./components/LootBuilder";
import LootResults from "./components/LootResults";
import PartySelector from "./components/PartySelector";
import SimplePartyRandomizer from "./components/SimplePartyRandomizer";

const LootRandomizerPage = () => {
  const { t } = useTranslation();
  const canDraw = useLootStore(canDrawLoot);
  const runLootDistribution = useLootStore((state) => state.runLootDistribution);
  const endLootSession = useLootStore((state) => state.endLootSession);
  const parties = useLootStore((state) => state.parties);
  const rolling = useLootStore((state) => state.isRolling);
  const allowed = useAuthStore(canSaveLoot);
  const uid = useAuthStore((state) => state.user?.discord_id);
  const [mode, setMode] = useState("weighted");
  const weighted = mode === "weighted";
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState(false);
  const [previewRevision, setPreviewRevision] = useState(0);
  const [rollError, setRollError] = useState(false);
  const activeRequest = useRef(null);
  const selected = selectedEligible(parties, preview);
  const canRoll = canDraw && (!weighted || Boolean(preview && selected.length));
  const refreshPreview = () => setPreviewRevision((value) => value + 1);

  useEffect(() => {
    if (!weighted) return;
    const controller = new AbortController();
    setPreview(null);
    setPreviewError(false);
    fetchWeeklyPreview(controller.signal, previewRevision > 0).then((value) => {
      if (!controller.signal.aborted) setPreview(value);
    }).catch(() => {
      if (!controller.signal.aborted) setPreviewError(true);
    });
    return () => controller.abort();
  }, [weighted, previewRevision]);

  useEffect(() => () => activeRequest.current?.abort(), []);

  async function runWeighted(queue = false) {
    if (!canRoll || activeRequest.current) return;
    const state = useLootStore.getState();
    const participants = selectedEligible(state.parties, preview);
    const lots = state.lots.filter((lot) => lot.items.length || lot.customText.trim());
    if (!queue && !lots.length) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    setRollError(false);
    useLootStore.setState({ isRolling: true });
    try {
      if (queue) {
        const names = await weightedQueue(preview, participants, controller.signal);
        if (!controller.signal.aborted) {
          useLootStore.setState({ shuffledParties: names.map((name) =>
            participants.find((party) => party.name.toLowerCase() === name.toLowerCase())) });
        }
      } else {
        const draw = await rollWeighted(preview, participants, lots, allowed ? uid : null, controller.signal);
        if (!controller.signal.aborted) {
          useLootStore.setState({ results: weightedResults(draw, lots, participants), draw: allowed ? draw : null });
        }
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setRollError(true);
        if (error.status === 409) refreshPreview();
      }
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        if (!controller.signal.aborted) useLootStore.setState({ isRolling: false });
      }
    }
  }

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

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 space-y-3 text-left">
        <div className="grid grid-cols-2 gap-2">
          {[["weighted", t.loot.weightedMode], ["classic", t.loot.classicMode]].map(([value, label]) => (
            <button key={value} aria-pressed={mode === value} disabled={rolling || saving}
              onClick={() => { setMode(value); setRollError(false); useLootStore.setState({ shuffledParties: [] }); }}
              className={`rounded-xl p-2.5 text-sm font-bold cursor-pointer ${mode === value
                ? "bg-amber-400 text-slate-950" : "bg-slate-950 text-slate-300"}`}>
              {label}
            </button>
          ))}
        </div>
        {weighted && (preview ? (
          <div className="space-y-1.5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-cyan-300 font-semibold">
                {t.loot.week}: {preview.week_start} — {preview.week_end} UTC
              </span>
              <button onClick={refreshPreview} disabled={rolling || saving}
                className="text-xs text-amber-300 cursor-pointer">{t.loot.refreshPoints}</button>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-300">
              <span>60% {t.loot.weeklyDkp} / 40% {t.loot.random}</span>
              <span>{t.loot.leaderPoints}: <strong>{Number(preview.reference_points)}</strong></span>
              <span>
                {t.loot.minimumPoints}: <strong>{Number(preview.minimum_points)}</strong>
                {" "}({preview.policy.minimum_percent}%)
              </span>
            </div>
            <p className="text-xs text-slate-400">{t.loot.weeklyHint}</p>
          </div>
        ) : (
          <div role="status" className="flex flex-wrap justify-between gap-2 text-sm text-slate-300">
            {previewError ? t.loot.previewError : t.loot.previewLoading}
            {previewError && (
              <button onClick={refreshPreview} className="text-amber-300 cursor-pointer">{t.retry}</button>
            )}
          </div>
        ))}
        {rollError && <p role="alert" className="text-sm text-rose-300">{t.loot.weightedError}</p>}
      </div>
      <PartySelector stats={stats} statsError={statsError} refreshStats={refreshStats}
        weighted={weighted} preview={preview} />

      <div className="hidden xl:block space-y-6">
        <LootBuilder />

        <div className="flex justify-center">
          <button
            onClick={weighted ? () => runWeighted() : runLootDistribution}
            disabled={!canRoll || saving}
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
        <SimplePartyRandomizer weighted={weighted} canRoll={canRoll} runWeighted={() => runWeighted(true)} />
      </div>
    </div>
  );
};

export default LootRandomizerPage;
