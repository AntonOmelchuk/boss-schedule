import { Search, UserRound, X } from "lucide-react";

import useTranslation from "../../../../../hooks/useTranslation";

export default function PartySearch({ filter, onChange }) {
  const { t } = useTranslation();
  const labels = t.attendancePeriod;
  const { query, mine, onlyMine } = filter;

  return (
    <div className="mb-4 flex items-center gap-2">
      <div className="relative flex min-w-0 flex-1 items-center sm:max-w-sm">
        <Search size={17} className="pointer-events-none absolute left-3 text-slate-400" />
        <input
          value={onlyMine ? mine : query}
          onChange={(event) => onChange(event.target.value, false)}
          aria-label={labels.search}
          placeholder={labels.search}
          className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-10
            text-base text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none sm:text-sm"
        />
        {(query || onlyMine) && (
          <button type="button" aria-label={labels.clear} onClick={() => onChange("", false)}
            className="absolute right-0 grid size-10 cursor-pointer place-items-center text-slate-400 hover:text-white">
            <X size={16} />
          </button>
        )}
      </div>
      {mine && (
        <button type="button" aria-pressed={onlyMine} onClick={() => onChange("", !onlyMine)}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-sky-400/30
            px-3 text-sm font-semibold text-sky-300 hover:bg-sky-400/10 aria-pressed:bg-sky-400/20">
          <UserRound size={16} />{labels.mine}
        </button>
      )}
    </div>
  );
}
