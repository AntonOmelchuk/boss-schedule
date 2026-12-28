import { Camera, CircleCheck, Dices, FlaskConical, Save, Swords, TriangleAlert, Trophy } from "lucide-react";
import { useRef, useState } from "react";
import toast from "react-hot-toast";

import ConfirmDialog from "../../../components/UI/ConfirmDialog";
import { MAKE_SCREENSHOT_STATUS } from "../../../constants/general";
import { canManageLoot, canSaveLoot } from "../../../constants/roles";
import useTranslation from "../../../hooks/useTranslation";
import { saveLootDraw } from "../../../services/lootHistory";
import useAuthStore from "../../../store/useAuthStore";
import { useLootStore } from "../../../store/useLootStore";
import takeLootScreenshot from "../../../utils/takeLootScreenshot";

const LootResults = ({ saving, setSaving, refreshStats, testMode }) => {
  const { t } = useTranslation();
  const { results, resetLootSharing, isRolling, draw, drawTest, savedDrawId, markDrawSaved } = useLootStore();
  const canSave = useAuthStore(canSaveLoot);
  const canManage = useAuthStore(canManageLoot);
  const blockedOfficial = testMode && !drawTest;
  const allowed = drawTest ? canManage : canSave && !blockedOfficial;
  const uid = useAuthStore((state) => state.user?.discord_id);
  const saved = draw && draw.id === savedDrawId;
  const [failedId, setFailedId] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const savingRef = useRef(false);
  const handleSave = async () => {
    if (!allowed || !draw || saved || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setFailedId(null);
    try {
      await saveLootDraw(draw, uid, drawTest);
      markDrawSaved(draw.id);
      toast.success(drawTest ? t.loot.testSaveSuccess : t.loot.saveSuccess, {
        id: `loot-save-${draw.id}`,
        duration: 4000,
        style: { background: "#090f1d", color: "#e2e8f0", border: "1px solid #334155" },
        iconTheme: { primary: "#34d399", secondary: "#090f1d" },
      });
      if (!drawTest) refreshStats();
    } catch {
      setFailedId(draw.id);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };
  const tableRef = useRef(null);

  const [screenshotStatus, setScreenshotStatus] = useState(
    MAKE_SCREENSHOT_STATUS.None,
  );

  if (isRolling) {
    return (
      <div
        className="p-12 text-center rounded-2xl border border-amber-500/30 bg-slate-900/80 backdrop-blur-xl
        flex flex-col items-center gap-4 animate-pulse"
      >
        <span className="text-5xl animate-bounce"><Dices size="1em" className="inline" /></span>
        <h3 className="text-xl font-black text-amber-400">
          {t.loot.rollingAnimation}
        </h3>
      </div>
    );
  }

  if (results.length === 0) return null;

  const handleTakeScreenshot = () => {
    takeLootScreenshot(tableRef, setScreenshotStatus);
  };

  const openSaveConfirm = () => {
    if (!allowed || !draw || saved || savingRef.current) return;
    setConfirmation({ action: "save", drawId: draw.id });
  };

  const openCompleteConfirm = () => {
    if (!savingRef.current && !saving) setConfirmation({ action: "complete", results });
  };

  const confirmAction = () => {
    setConfirmation(null);
    if (confirmation?.action === "save" && confirmation.drawId === draw?.id) {
      handleSave();
    } else if (confirmation?.action === "complete" && confirmation.results === results && !savingRef.current) {
      resetLootSharing();
    }
  };

  // Determine button text and styling based on current screenshot status
  const getScreenshotBtnContent = () => {
    if (screenshotStatus === MAKE_SCREENSHOT_STATUS.Progress) {
      return t.sbScreenshotProgress || "Capturing...";
    }
    if (screenshotStatus === MAKE_SCREENSHOT_STATUS.Success) {
      return t.sbScreenshotSuccess || "Saved!";
    }
    if (screenshotStatus === MAKE_SCREENSHOT_STATUS.Error) {
      return "Error";
    }
    return t.loot.screenshotBtn || "Screenshot";
  };

  const screenshotStyles =
    screenshotStatus === MAKE_SCREENSHOT_STATUS.Success
      ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30"
      : "bg-slate-800 hover:bg-slate-700 text-slate-200";

  return (
    <div className="space-y-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-lg font-black text-amber-400 tracking-tight flex items-center gap-2">
          <Trophy size="1em" className="inline" /> {t.loot.resultsTitle}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleTakeScreenshot}
            disabled={screenshotStatus === MAKE_SCREENSHOT_STATUS.Progress}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center
              gap-1.5 ${screenshotStyles} disabled:opacity-50`}
          >
            <Camera size="1em" className="inline" /> {getScreenshotBtnContent()}
          </button>

          {allowed && (
            <button
              onClick={openSaveConfirm}
              aria-haspopup="dialog"
              disabled={saving || saved || !draw}
              className="px-4 py-2 rounded-xl bg-emerald-600/20 text-emerald-300 border border-emerald-500/40
                font-bold text-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <Save size="1em" />
              {saved ? t.loot.saved : saving ? t.loot.saving : drawTest ? t.loot.saveTest : t.loot.saveResults}
            </button>
          )}
          <button
            disabled={saving}
            onClick={openCompleteConfirm}
            aria-haspopup="dialog"
            className="px-4 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30
              font-bold text-xs transition-all cursor-pointer"
          >
            <CircleCheck size="1em" className="inline" /> {t.loot.completeBtn}
          </button>
        </div>
      </div>

      {blockedOfficial && draw && !saved && (
        <p className="text-xs text-violet-300">{t.loot.previousOfficial}</p>
      )}
      {allowed && !draw && <p className="text-xs text-slate-400">{t.loot.saveUnavailable}</p>}
      {allowed && failedId && failedId === draw?.id && (
        <p role="alert" className="text-sm text-rose-300">{t.loot.saveError}</p>
      )}

      {confirmation?.action === "save" && confirmation.drawId === draw?.id && allowed && !saved && (
        <ConfirmDialog
          title={drawTest ? t.loot.saveTestTitle : t.loot.saveTitle}
          description={drawTest ? t.loot.saveTestConfirm : t.loot.saveConfirm}
          confirmLabel={drawTest ? t.loot.saveTest : t.loot.saveResults}
          cancelLabel={t.cancel}
          icon={drawTest ? FlaskConical : Save}
          tone={drawTest ? "test" : "success"}
          onConfirm={confirmAction}
          onCancel={() => setConfirmation(null)}
        />
      )}
      {confirmation?.action === "complete" && confirmation.results === results && (
        <ConfirmDialog
          title={t.loot.completeTitle}
          description={draw && !saved ? t.loot.completeUnsavedConfirm : t.loot.completeConfirm}
          confirmLabel={t.loot.completeBtn}
          cancelLabel={t.cancel}
          icon={TriangleAlert}
          tone="danger"
          onConfirm={confirmAction}
          onCancel={() => setConfirmation(null)}
        />
      )}

      {/* Target DOM element for screenshot generation */}
      <div
        ref={tableRef}
        className="p-5 rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl space-y-4 w-full"
      >
        <div className="border-b border-slate-800 pb-3 flex items-center">
          <span className="text-base font-black text-amber-500 uppercase tracking-widest">
            <Swords size="1em" className="inline" /> {t.loot.allianceLootDistributionResult}
          </span>
          <span className="text-xs text-slate-300 font-semibold pl-4">
            ({new Date().toLocaleDateString()})
          </span>
        </div>

        {drawTest && <p className="text-sm font-bold text-violet-300">{t.loot.testResult}</p>}
        {results[0]?.mode === "weighted" && (
          <p className="text-xs text-cyan-300">
            {t.loot.weightedMode} · {results[0].weekStart} — {results[0].weekEnd} UTC
          </p>
        )}
        {/* Force 4 columns starting from medium screens (md:grid-cols-4) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 w-full">
          {results.map((res) => (
            <div
              key={res.lotId}
              className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between
                gap-2.5 min-w-0"
            >
              {/* Header: Lot number and Roll value */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="font-black text-amber-400 text-xs uppercase tracking-wider truncate">
                  {t.loot.lotHeader} #{res.lotNumber}
                </span>
                <span
                  className="px-2 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400
                  font-bold text-xs truncate"
                >
                  {res.winnerPartyName}
                </span>
              </div>

              {Number.isFinite(res.winChance) && (
                <div className="text-xs text-cyan-300 tabular-nums">
                  {t.loot.winChance}: {(res.winChance * 100).toFixed(2)}%
                </div>
              )}
              {/* Items List */}
              <div className="flex flex-wrap gap-1.5 my-1">
                {res.items.map((i) => (
                  <div
                    key={i.id}
                    className="flex bg-slate-950 px-1 py-0.5 rounded-md border border-slate-800/80"
                  >
                    <img src={i.icon} className="w-4 h-4 rounded-sm" />
                    <span className="text-slate-200 text-xs font-semibold pl-1">
                      {i.name}{" "}
                      {i.count > 1 && (
                        <strong className="text-amber-400">x{i.count}</strong>
                      )}
                    </span>
                  </div>
                ))}
                {res.customText && (
                  <span className="italic text-slate-400 text-xs">
                    {res.customText}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LootResults;
