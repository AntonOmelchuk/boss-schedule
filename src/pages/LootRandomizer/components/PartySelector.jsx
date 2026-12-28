import { Hourglass, TriangleAlert, Users } from "lucide-react";
import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

import useTranslation from "../../../hooks/useTranslation";
import { useLootStore } from "../../../store/useLootStore";
import { initialChances, selectedEligible, weeklyPartyMap } from "../../../utils/lootWeighted";
import { partyKey } from "../../../utils/partySelection";

const PartySelector = ({ stats, statsError, refreshStats, weighted, preview }) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [duplicate, setDuplicate] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const {
    parties,
    isRolling,
    addCustomParty,
    removeCustomParty,
    isLoadingParties,
    partiesError,
    fetchParties,
    togglePartyActive,
    selectAllParties,
  } = useLootStore();

  useEffect(() => {
    const request = new AbortController();
    fetchParties(request.signal);
    return () => request.abort();
  }, [fetchParties, attempt]);

  if (isLoadingParties) {
    return (
      <div className="flex justify-center">
        <div
          className="w-100 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 text-center text-base text-amber-400
          font-bold animate-pulse"
        >
          <Hourglass size="1em" className="inline" /> {t.loadingPartyList}...
        </div>
      </div>
    );
  }

  if (partiesError) {
    return (
      <div className="flex justify-center">
        <div
          className="w-100 bg-red-950/30 border border-red-500/30 rounded-2xl p-4 flex justify-between items-center
          text-base text-red-400"
        >
          <span><TriangleAlert size="1em" className="inline" /> {t.loot.partiesError}</span>
          <button
            onClick={() => setAttempt((value) => value + 1)}
            className="px-3 py-1 bg-red-600/20 hover:bg-red-600/40 rounded-lg font-bold border border-red-500/30
              cursor-pointer"
          >
            {t.retry}
          </button>
        </div>
      </div>
    );
  }

  const weekly = weeklyPartyMap(preview);
  const chances = initialChances(parties, preview);
  const activeCount = weighted ? selectedEligible(parties, preview).length : parties.filter((p) => p.active).length;

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3 transition-all">
      {/* HEADER WITH TOGGLE DROPDOWN */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="flex min-h-11 items-center gap-2 text-left text-lg font-bold text-slate-100
            sm:text-[1.3125rem] sm:uppercase sm:tracking-wide hover:text-amber-400 transition-colors
            cursor-pointer select-none"
        >
          <span aria-hidden="true"><Users size="1em" className="inline" /></span>
          <span>{t.loot.partiesTitle}</span>
          <span className="shrink-0 rounded-md bg-slate-800 px-2 py-1 text-base tabular-nums text-slate-200 sm:text-lg">
            {activeCount}/{parties.length}
          </span>
          <svg
            aria-hidden="true"
            className={`size-5 shrink-0 text-amber-400 transition-transform duration-200 ${
              isOpen ? "rotate-180" : "rotate-0"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* SELECT ALL / DESELECT ALL BUTTONS */}
        <div className="flex items-center gap-2 text-xs">
          <button
            disabled={isRolling}
            onClick={() => selectAllParties(true)}
            className="text-amber-400 hover:underline cursor-pointer font-semibold"
          >
            {t.loot.selectAll}
          </button>
          <span className="text-slate-600">•</span>
          <button
            disabled={isRolling}
            onClick={() => selectAllParties(false)}
            className="text-slate-400 hover:underline cursor-pointer"
          >
            {t.loot.deselectAll}
          </button>
        </div>
      </div>

      {!weighted && <form className="flex flex-wrap items-center gap-2 text-left" onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim() || isRolling) return;
        if (!addCustomParty(name)) return setDuplicate(true);
        setName("");
        setDuplicate(false);
        setIsOpen(true);
      }}>
        <input
          aria-label={t.roster.custom}
          placeholder={t.roster.custom}
          maxLength={128}
          value={name}
          onChange={(event) => { setName(event.target.value); setDuplicate(false); }}
          className="h-11 min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 text-base text-white
            outline-none focus:border-amber-400 sm:max-w-xs sm:text-sm"
        />
        <button type="submit" disabled={!name.trim() || isRolling}
          className="inline-flex h-11 items-center gap-1 rounded-xl bg-amber-400 px-3 text-sm font-bold text-slate-950
            cursor-pointer disabled:opacity-50">
          <Plus size={16} /> {t.roster.add}
        </button>
        <span className={duplicate ? "text-xs text-rose-300" : "text-xs text-slate-400"} role="status">
          {duplicate ? t.roster.duplicate : t.roster.customInfo}
        </span>
      </form>}
      {!weighted && <div className="flex flex-wrap gap-2 empty:hidden">
        {parties.filter((party) => party.custom).map((party) => (
          <button type="button" key={party.id} disabled={isRolling}
            onClick={() => removeCustomParty(party.id)}
            aria-label={`${t.roster.remove} ${party.name}`}
            className="flex max-w-full items-center gap-2 rounded-lg border border-sky-600/50 bg-sky-900/30
              px-3 py-2 text-xs text-sky-200 cursor-pointer hover:border-rose-400">
            <span className="truncate">{party.name}</span> <X size={14} />
          </button>
        ))}
      </div>}

      {isOpen && (
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
          <span>{stats ? t.loot.historyLegend : statsError ? t.loot.historyUnavailable : t.loot.historyLoading}</span>
          {statsError && <button onClick={refreshStats} className="text-amber-300 cursor-pointer">{t.retry}</button>}
        </div>
      )}
      {/* DROPDOWN CONTENT */}
      {isOpen && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 pt-1 border-t border-slate-800/60">
          {parties.map(({ id, active, name, custom }) => {
            const counts = stats?.get(partyKey(name));
            const weeklyParty = weekly.get(partyKey(name));
            const eligible = !weighted || (!custom && weeklyParty?.eligible);
            const checked = Boolean(active && eligible);
            const activeStyles = checked
              ? "bg-amber-500/10 border-amber-500/40 text-amber-300"
              : "bg-slate-950/40 border-slate-800/80 text-slate-500 opacity-60 hover:opacity-100";
            return (
              <label
                key={id}
                className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1 p-2.5 rounded-xl border
                transition-all cursor-pointer select-none text-sm font-semibold xl:grid-cols-[auto_minmax(0,1fr)_auto]
                sm:text-base ${activeStyles}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={isRolling || !eligible}
                  onChange={() => togglePartyActive(id)}
                  className="w-4 h-4 shrink-0 rounded border-slate-700 text-amber-500 focus:ring-amber-500/20
                  bg-slate-900 cursor-pointer"
                />
                <div className="min-w-0 flex-1">
                  <span className="line-clamp-2 break-words xl:line-clamp-1" title={name}>{name}</span>
                  {weighted && preview && (
                    <span className="mt-1 flex flex-wrap justify-center gap-x-1 text-sm leading-tight
                      tabular-nums text-slate-300 sm:text-base">
                      {weeklyParty?.points == null ? t.loot.noWeeklyData : (
                        <span className="whitespace-nowrap">{Number(weeklyParty.points)} DKP</span>
                      )}
                      {eligible && checked && (
                        <span className="font-bold text-cyan-300">· {(chances.get(id) * 100).toFixed(2)}%</span>
                      )}
                      {!eligible && weeklyParty?.points != null && (
                        <span className="text-xs text-rose-300 sm:text-sm">· {t.loot.belowMinimum}</span>
                      )}
                    </span>
                  )}
                </div>
                {stats && !custom && (
                  <span className="col-span-2 justify-self-end self-center whitespace-nowrap text-[17px]
                    font-bold leading-tight tabular-nums text-slate-200 xl:col-span-1 sm:text-lg"
                  title={t.loot.historyLegend}>
                    {counts?.played ?? 0}/<span className="text-emerald-400">{counts?.won ?? 0}</span>
                  </span>
                )}
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PartySelector;
