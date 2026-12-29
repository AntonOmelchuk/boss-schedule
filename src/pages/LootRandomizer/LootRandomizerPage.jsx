import { Dices, FlaskConical, LoaderCircle, Target, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import PageBadgeTitle from "../../components/UI/PageBadgeTitle";
import { usePagePending } from "../../components/UI/PageLoading";
import { isLootTestEnvironment, isSharedDev } from "../../constants/deployment";
import { canManageLoot, canSaveLoot } from "../../constants/roles";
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
  const admin = useAuthStore(canManageLoot);
  const partiesLoading = useLootStore((state) => state.isLoadingParties);
  const [testChoice, setTestChoice] = useState(null);
  const showTestMode = admin && isLootTestEnvironment(globalThis.location?.origin, import.meta.env.DEV);
  const testMode = showTestMode && (testChoice ?? isSharedDev);
  const uid = useAuthStore((state) => state.user?.discord_id);
  const [mode, setMode] = useState("weighted");
  const weighted = mode === "weighted";
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState(false);
  const [previewRevision, setPreviewRevision] = useState(0);
  const [initialPreviewLoading, setInitialPreviewLoading] = useState(true);
  const [rollError, setRollError] = useState(false);
  const activeRequest = useRef(null);
  const selected = selectedEligible(parties, preview);
  const canRoll = canDraw && (!weighted || Boolean(preview && selected.length));
  const refreshPreview = () => {
    setInitialPreviewLoading(false);
    setPreview(null);
    setPreviewError(false);
    setPreviewRevision((value) => value + 1);
  };
  usePagePending(partiesLoading || (weighted && initialPreviewLoading));

  // The weekly snapshot belongs to the page session, not to the selected mode.
  useEffect(() => {
    const controller = new AbortController();
    fetchWeeklyPreview(controller.signal, previewRevision > 0).then((value) => {
      if (!controller.signal.aborted) setPreview(value);
    }).catch(() => {
      if (!controller.signal.aborted) setPreviewError(true);
    }).finally(() => {
      if (!controller.signal.aborted) setInitialPreviewLoading(false);
    });
    return () => controller.abort();
  }, [previewRevision]);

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
        const draw = await rollWeighted(preview, participants, lots, allowed ? uid : null, controller.signal, testMode);
        if (!controller.signal.aborted) {
          useLootStore.setState({
            results: weightedResults(draw, lots, participants), draw: allowed ? draw : null,
            drawTest: testMode, savedDrawId: null,
          });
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
        {showTestMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 p-2.5">
            <div className="flex items-center gap-2 text-sm">
              <FlaskConical size={18} className={testMode ? "text-violet-300" : "text-slate-400"} />
              <span className="font-semibold">{t.loot.testMode}</span>
              {testMode && <span className="text-xs text-violet-300">{t.loot.testModeHint}</span>}
            </div>
            <button type="button" aria-pressed={testMode} disabled={rolling || saving}
              onClick={() => setTestChoice(!testMode)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-bold cursor-pointer disabled:opacity-50
                ${testMode ? "border-violet-400/50 bg-violet-500/20 text-violet-200"
            : "border-slate-700 text-slate-400"}`}>
              {testMode ? t.loot.testOn : t.loot.testOff}
            </button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          {[["weighted", t.loot.weightedMode], ["classic", t.loot.classicMode]].map(([value, label]) => (
            <button key={value} aria-pressed={mode === value} disabled={rolling || saving}
              onClick={() => {
                setInitialPreviewLoading(false);
                setMode(value);
                setRollError(false);
                useLootStore.setState({ shuffledParties: [] });
              }}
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
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="min-w-0 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
                <div className="flex items-center gap-1.5 text-sm font-medium text-amber-300">
                  <Trophy size={17} className="shrink-0" aria-hidden="true" /> {t.loot.leaderPoints}
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                  <strong className="text-2xl font-black tabular-nums text-amber-400">
                    {Number(preview.reference_points)}
                  </strong>
                  <span className="text-xs font-semibold text-slate-400">DKP</span>
                </div>
              </div>
              <div className="min-w-0 rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-3">
                <div className="flex items-center gap-1.5 text-sm font-medium text-cyan-300">
                  <Target size={17} className="shrink-0" aria-hidden="true" /> {t.loot.minimumPoints}
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                  <strong className="text-2xl font-black tabular-nums text-cyan-400">
                    {Number(preview.minimum_points)}
                  </strong>
                  <span className="text-xs font-semibold text-slate-400">DKP</span>
                  <span className="rounded-md bg-cyan-500/10 px-1.5 py-0.5 text-xs font-bold text-cyan-300">
                    {preview.policy.minimum_percent}%
                  </span>
                </div>
              </div>
              <div className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-slate-800
                bg-slate-950/50 px-3 py-2 text-slate-400 sm:col-span-1 sm:justify-center">
                <span className="flex items-baseline gap-1.5">
                  <strong className="text-lg font-bold tabular-nums text-cyan-300">
                    {preview.policy.dkp_percent}%
                  </strong>
                  {t.loot.weeklyDkp}
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="flex items-baseline gap-1.5">
                  <strong className="text-lg font-bold tabular-nums text-amber-300">
                    {preview.policy.random_percent}%
                  </strong>
                  {t.loot.random}
                </span>
              </div>
            </div>
          </div>
        ) : previewError ? (
          <div role="alert" className="flex flex-wrap justify-between gap-2 text-sm text-slate-300">
            {t.loot.previewError}
            <button onClick={refreshPreview} className="text-amber-300 cursor-pointer">{t.retry}</button>
          </div>
        ) : (
          <div role="status" aria-busy="true" className="flex items-center gap-2 text-sm text-slate-400">
            <LoaderCircle size={16} className="shrink-0 text-amber-400 motion-safe:animate-spin" aria-hidden="true" />
            {t.loot.previewLoading}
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
            onClick={weighted ? () => runWeighted() : () => runLootDistribution(testMode)}
            disabled={!canRoll || saving}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400
              hover:to-yellow-300 active:scale-95 text-slate-950 font-black text-base shadow-xl shadow-amber-500/20
              flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <span><Dices size="1em" className="inline" /></span> {t.loot.runDistributionBtn}
          </button>
        </div>

        <LootResults saving={saving} setSaving={setSaving} refreshStats={refreshStats} testMode={testMode} />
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
