import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import useTranslation from "../../../../hooks/useTranslation";
import useAppStore from "../../../../store/useAppStore";
import { partyIdentity, partySummary } from "../../../../utils/partyDetails";
import { partyLink } from "../../../../utils/partyLink";
import { dateLabel, labels } from "./labels";
import { CopyParty, PartyHeading, PartySummary } from "./PartySummary";

export default function PartyDialog({ name, rankings, history, close }) {
  const ref = useRef(null);
  const { t, language } = useTranslation();
  const copy = labels(language);
  const stats = useAppStore((s) => s.statsData);
  const party = partyIdentity(name, stats, history.timeline);
  const { period, start, end } = rankings;
  const summary = partySummary(history, rankings, party.column);

  useEffect(() => {
    const dialog = ref.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      root.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="party-title" onCancel={close}
      onClick={(e) => { if (e.target === ref.current) close(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-lg overflow-y-auto overscroll-contain
        rounded-2xl border border-slate-700 bg-[#090f1d] text-slate-100 shadow-2xl backdrop:bg-black/75">
      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex items-start justify-between gap-2">
          <PartyHeading party={party} />
          <button aria-label={copy.close} onClick={close} className="grid size-10 shrink-0 cursor-pointer
            place-items-center rounded-xl bg-slate-800 text-slate-300 hover:text-white"><X size={18} /></button>
        </div>
        <p className="text-xs font-semibold text-sky-300">
          {period ? `${dateLabel(start, language)} – ${dateLabel(end, language)} UTC` : t.attendancePeriod.all}
        </p>
        <PartySummary compact summary={summary} period={period} />
        <div className="flex flex-wrap gap-2">
          <CopyParty name={name} period={period} />
          <Link to={partyLink(name, period)} className="flex min-h-11 flex-auto items-center justify-center gap-2
            rounded-xl bg-sky-400 px-3 text-sm font-bold text-slate-950 hover:bg-sky-300">
            {copy.full} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </dialog>
  );
}
