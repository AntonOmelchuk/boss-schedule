import { ChevronDown, Play, Plus, Swords, Users, X } from "lucide-react";
import { useState } from "react";

import Button from "../../../components/UI/Button";
import useTranslation from "../../../hooks/useTranslation";
import useTournamentParties from "../useTournamentParties";

const fieldClass = "h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-100 "
  + "focus:border-amber-400 focus:outline-none";

const TournamentSetupForm = ({ starting, handleStartTournament }) => {
  const { t } = useTranslation();
  const { parties, status, retry, addParty, removeParty, select } = useTournamentParties();
  const [tournamentTitle, setTournamentTitle] = useState("");
  const [tournamentType, setTournamentType] = useState("ROUND_ROBIN");
  const [name, setName] = useState("");
  const [duplicate, setDuplicate] = useState(false);
  const selectedCps = parties.filter((party) => party.active).map((party) => party.name);

  function handleAdd(event) {
    event.preventDefault();
    if (!name.trim() || starting) return;
    if (!addParty(name)) return setDuplicate(true);
    setName("");
    setDuplicate(false);
  }

  return (
    <fieldset disabled={starting} className="w-full min-w-0 space-y-5 rounded-2xl border border-slate-800
      bg-slate-900/70 p-5 text-left shadow-xl">
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-xl font-bold text-white">
          <Swords size={22} className="text-purple-400" aria-hidden="true" /> {t.tournament.setupTitle}
        </h2>
        <Button
          onClick={() => handleStartTournament({ selectedCps, tournamentType, tournamentTitle })}
          disabled={starting || selectedCps.length < 2}
          className="h-11 bg-amber-400 hover:bg-amber-300 border-amber-400 text-slate-950 hover:text-slate-950
            disabled:bg-slate-800 disabled:text-slate-400 disabled:border-slate-700"
        >
          <Play size={16} aria-hidden="true" /> {t.tournament.startBtn}
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <label className="grid gap-1.5 text-sm font-semibold text-slate-300">
          {t.tournament.tournamentTitleLabel}
          <input
            value={tournamentTitle}
            onChange={(event) => setTournamentTitle(event.target.value)}
            placeholder={t.tournament.tournamentTitlePlaceholder}
            className={fieldClass}
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-300">
          {t.tournament.typeLabel}
          <span className="relative">
            <select
              value={tournamentType}
              onChange={(event) => setTournamentType(event.target.value)}
              className={`${fieldClass} cursor-pointer appearance-none pr-10`}
            >
              <option value="ROUND_ROBIN">{t.tournament.typeRoundRobin}</option>
              <option value="SINGLE_ELIMINATION">{t.tournament.typeSingleElimination}</option>
            </select>
            <ChevronDown size={18} aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-amber-300" />
          </span>
        </label>
        <form onSubmit={handleAdd} className="flex items-end gap-2">
          <label className="grid min-w-0 flex-1 gap-1.5 text-sm font-semibold text-slate-300">
            {t.roster.custom}
            <input
              maxLength={128}
              value={name}
              onChange={(event) => { setName(event.target.value); setDuplicate(false); }}
              placeholder={t.cpNameLabel}
              aria-invalid={duplicate}
              className={fieldClass}
            />
          </label>
          <Button type="submit" disabled={!name.trim()} className="h-11 text-amber-300 border-amber-500/40">
            <Plus size={16} aria-hidden="true" /> {t.roster.add}
          </Button>
        </form>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
        <h3 className="flex items-center gap-2 text-lg font-bold text-white">
          <Users size={20} className="text-amber-300" aria-hidden="true" />
          {t.tournament.selectCpsLabel}
          <span className="rounded-lg bg-slate-800 px-2 py-1 text-sm tabular-nums text-amber-300" aria-live="polite">
            {selectedCps.length}/{parties.length}
          </span>
        </h3>
        <div className="flex items-center gap-2">
          <Button onClick={() => select(true)} disabled={parties.length === selectedCps.length}
            className="text-amber-300 border-amber-500/30">
            {t.loot.selectAll}
          </Button>
          <Button onClick={() => select(false)} disabled={!selectedCps.length}
            className="text-rose-300 border-rose-500/30 hover:text-rose-200">
            {t.loot.deselectAll}
          </Button>
        </div>
        <p role="status" className={`text-xs ${duplicate ? "text-rose-300" : "text-slate-400"}`}>
          {duplicate ? t.tournament.duplicate : t.tournament.customInfo}
        </p>
      </div>

      {status === "loading" && <p role="status" className="text-amber-300">{t.loadingPartyList}…</p>}
      {status === "error" && (
        <div role="alert" className="flex items-center gap-3 text-sm text-amber-200">
          {t.tournament.rosterError}
          <Button onClick={retry}>{t.retry}</Button>
        </div>
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2">
        {parties.map((party) => (
          <div key={party.id} className={`flex min-w-0 items-center rounded-xl border transition-colors
            focus-within:ring-2 focus-within:ring-amber-400
            ${party.active ? "bg-amber-500/10 border-amber-400/60 text-amber-200"
            : "bg-slate-950/70 border-slate-800 text-slate-200 hover:border-slate-500"}`}>
            <label className="flex min-w-0 flex-1 items-center gap-2.5 p-2.5 cursor-pointer text-sm font-semibold">
              <input type="checkbox" checked={party.active}
                onChange={(event) => select(event.target.checked, party.id)}
                className="size-4 shrink-0 cursor-pointer accent-amber-400" />
              <span className="truncate" title={party.name}>{party.name}</span>
            </label>
            {party.custom && (
              <button type="button" aria-label={`${t.roster.remove} ${party.name}`}
                onClick={() => { removeParty(party.id); setDuplicate(false); }}
                className="mr-1 rounded-lg p-2 text-slate-400 cursor-pointer hover:bg-rose-500/10 hover:text-rose-300">
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        ))}
      </div>
    </fieldset>
  );
};

export default TournamentSetupForm;
