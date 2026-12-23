import { ChevronRight, Clock3, Shield, Users, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import useTranslation from "../../../../hooks/useTranslation";
import { validCrest } from "../../../../utils/allianceDirectory";
import { participantSides } from "../../../../utils/siegeParticipants";
import ClanCrest from "../../../CpManagement/components/ClanCrest";

export default function Participants({ name, lists, labels }) {
  const { language } = useTranslation();
  const updated = lists.updatedAt ? new Date(lists.updatedAt) : null;
  const dialog = useRef(null);
  const heading = useId();
  const total = lists.alliance.length + lists.enemy.length;

  useEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}
        className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-700/70
          bg-slate-800/60 px-3 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-sky-400/50">
        <Users size={17} className="text-sky-400" />{labels.participants}
        <span className="ml-auto text-emerald-300">{lists.alliance.length}</span>
        <span className="text-slate-500">/</span>
        <span className="text-rose-300">{lists.enemy.length}</span>
        <ChevronRight size={16} />
      </button>
      <dialog ref={dialog} aria-labelledby={heading}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}
        className="siege-participants m-auto w-[min(38rem,94vw)] max-h-[82dvh] overflow-hidden rounded-2xl border
          border-slate-700 bg-slate-950 p-0 text-slate-100 backdrop:bg-black/75 backdrop:backdrop-blur-sm">
        <div className="flex max-h-[80dvh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 p-4">
            <h3 id={heading} className="font-bold wrap-anywhere">
              <span className="block text-xs uppercase text-sky-300">{labels.participants} · {total}</span>
              {name}
            </h3>
            <button type="button" aria-label={labels.close} onClick={() => dialog.current.close()}
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-slate-800">
              <X size={20} />
            </button>
          </div>
          <p className="flex flex-wrap items-center gap-1.5 px-4 pt-3 text-xs text-slate-400">
            <Clock3 size={14} aria-hidden="true" />
            {updated ? <>
              {labels.updated} · <time dateTime={updated.toISOString()}>
                {updated.toLocaleString(language === "ua" ? "uk-UA" : "en-GB", {
                  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                  timeZoneName: "short",
                })}
              </time>
            </> : labels.noUpdate}
          </p>
          <div className="grid gap-4 overflow-y-auto overscroll-contain p-4 sm:grid-cols-2">
            {participantSides.map((side) => (
              <section key={side} className="min-w-0">
                <h4 className={side === "alliance" ? "text-emerald-300" : "text-rose-300"}>
                  {labels[side]} · {lists[side].length}
                </h4>
                <ul className="mt-2 divide-y divide-slate-800">
                  {lists[side].map(({ title, clan }) => (
                    <li key={title} className="flex items-center gap-2 py-2 text-sm font-semibold wrap-anywhere">
                      <ClanCrest crest={validCrest(clan?.crest) ? clan?.crest : null}
                        allyCrest={validCrest(clan?.allyCrest) ? clan?.allyCrest : null}
                        fallback={<Shield size={16} className="shrink-0 text-slate-500" />} />
                      {title}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
