import "../PartyDetails/partyDetails.css";

import { ChartNoAxesCombined, X } from "lucide-react";
import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import NativeSelect from "../../../../components/UI/NativeSelect";
import useTranslation from "../../../../hooks/useTranslation";
import useAuthStore from "../../../../store/useAuthStore";
import { COLORS, comparisonLink, comparisonOptions, comparisonSelection } from "../../../../utils/partyComparison";
import { matchParty } from "../../../../utils/partyDetails";
import AttendanceFilter from "../AllianceStats/components/AttendanceFilter";
import { labels } from "../PartyDetails/labels";
import { CopyParty } from "../PartyDetails/PartySummary";
import usePartyPeriod from "../PartyDetails/usePartyPeriod";
import Results from "./Results";

export default function PartyComparison({ refreshId }) {
  const { language, t } = useTranslation();
  const { history, rankings, change } = usePartyPeriod();
  const { search } = useLocation();
  const navigate = useNavigate();
  const mine = useAuthStore((s) => s.isAuthenticated ? s.user?.cp_name : null);
  const names = useMemo(() => comparisonOptions(history.timeline), [history]);
  const selected = useMemo(() => comparisonSelection(names, search), [names, search]);
  const own = matchParty(names, mine);
  const path = (list) => comparisonLink(list, rankings.period);
  const choose = (list) => navigate(path(list), { replace: true });
  const ready = selected.length >= 2;
  const ua = language === "ua";
  const add = ua ? "Додати КП" : "Add CP";

  return (
    <div className="space-y-5 pb-6 text-left md:px-8">
      <section className="cp-panel space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <ChartNoAxesCombined className="text-violet-400" />{t.navCpComparison}
          </h2>
          {ready && <CopyParty path={path(selected)} />}
        </div>
        <p className="text-sm text-slate-400">
          {ua ? "Оберіть від 2 до 5 КП. Посилання зберігає вибрані КП та період."
            : "Select 2–5 CPs. The link includes your selection and period."}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {selected.map((name, i) => (
            <button type="button" key={name} onClick={() => choose(selected.filter((key) => key !== name))}
              aria-label={`${ua ? "Прибрати" : "Remove"} ${name}`}
              className="inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-xl border
                border-slate-700 bg-slate-900/70 px-3 text-sm font-bold text-slate-200 hover:brightness-125">
              <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i] }} />
              <span className="wrap-anywhere">{name}</span><X size={16} className="shrink-0" />
            </button>
          ))}
          {selected.length < COLORS.length && (
            <div className="relative w-full sm:w-56">
              <NativeSelect wrapperClassName="w-full" value="" aria-label={add}
                onChange={(e) => choose([...selected, e.target.value])}
                className="min-h-11 w-full cursor-pointer rounded-xl border border-slate-700
                  bg-slate-950 pl-4 pr-10 font-semibold text-sky-300 hover:border-sky-400">
                <option value="" disabled>+ {add} · {selected.length}/{COLORS.length}</option>
                {names.filter((name) => !selected.includes(name)).map((name) => (
                  <option key={name} value={name}>{name}{name === own ? (ua ? " · Моя КП" : " · My CP") : ""}</option>
                ))}
              </NativeSelect>
            </div>
          )}
        </div>
      </section>
      <AttendanceFilter data={rankings} onChange={change} note={labels(language).explanation} />
      {ready && <Results names={selected} history={history} rankings={rankings} refreshId={refreshId} />}
    </div>
  );
}
