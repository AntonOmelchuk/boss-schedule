import { Clock3, LockKeyhole, MapPin, Users, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import EventIcon from "../../../components/EventIcon/EventIcon";
import { CATEGORIES, EVENT_TYPES } from "../../../constants/general";
import { holdingLabels } from "../../../constants/holdingStats";
import useCurrentTime from "../../../hooks/useCurrentTime";
import useTranslation from "../../../hooks/useTranslation";
import { formatRemaining, getBossColor } from "../../../utils/general";
import { respawnCountdown } from "../../../utils/respawnEventDetails";
import { participantSides } from "../../../utils/siegeParticipants";

const labels = {
  en: { countdown: "Time until respawn", starts: "Starts at", elapsed: "Scheduled time reached",
    noLocation: "Location not specified", noParticipants: "No participant information yet" },
  ua: { countdown: "До респауну", starts: "Початок", elapsed: "Запланований час настав",
    noLocation: "Локацію не вказано", noParticipants: "Дані про учасників поки відсутні" },
};

function SiegeDetails({ participants, language }) {
  const copy = holdingLabels[language];
  const info = participants && (participants.registrationClosed || participants.updatedAt ||
    participantSides.some((side) => participants[side].length));
  return (
    <section className="space-y-3 border-t border-slate-800 pt-4">
      <h3 className="flex items-center gap-2 font-bold text-slate-100">
        <Users size={18} className="text-sky-400" />
        {participants?.registrationClosed ? copy.finalParticipants : copy.participants}
      </h3>
      {participants?.registrationClosed && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30
          bg-amber-500/10 p-3 text-sm font-semibold text-amber-200">
          <LockKeyhole size={16} className="shrink-0" />
          {copy.registrationClosed}
        </div>
      )}
      <p className="flex items-center gap-2 text-xs text-slate-400">
        <Clock3 size={14} className="shrink-0" />
        {participants?.updatedAt ? `${copy.updated} · ${new Date(participants.updatedAt).toLocaleString(
          language === "ua" ? "uk-UA" : "en-GB",
        )}` : copy.noUpdate}
      </p>
      {info ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {participantSides.map((side) => (
            <section className="min-w-0 rounded-xl border border-slate-800 p-3" key={side}>
              <h4 className={side === "alliance" ? "font-bold text-emerald-300" : "font-bold text-rose-300"}>
                {copy[side]} · {participants[side].length}
              </h4>
              {participants[side].length ? (
                <ul className="mt-1 divide-y divide-slate-800 text-sm">
                  {participants[side].map((name) => <li className="wrap-anywhere py-2" key={name}>{name}</li>)}
                </ul>
              ) : <p className="mt-2 text-xs text-slate-400">{copy.noRegisteredClans}</p>}
            </section>
          ))}
        </div>
      ) : <p className="text-sm text-slate-400">{labels[language].noParticipants}</p>}
    </section>
  );
}

export default function EventDetailsDialog({ event, onClose }) {
  const { t, language } = useTranslation();
  const lang = language === "ua" ? "ua" : "en";
  const copy = labels[lang];
  const ref = useRef(null);
  const heading = useId();
  const now = useCurrentTime();
  const countdown = respawnCountdown(event.ts, now);
  const isHall = event.category === CATEGORIES.CH;
  const isSiege = event.category === CATEGORIES.Siege || event.type === EVENT_TYPES.Siege;
  const date = countdown.status !== "unknown" ? new Date(event.ts) : null;
  const remaining = countdown.status === "upcoming" ? formatRemaining(countdown.remaining, false, t) : "00:00:00";

  useEffect(() => {
    const dialog = ref.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    dialog.showModal();
    root.style.overflow = "hidden";
    return () => {
      dialog.close();
      root.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog ref={ref} aria-labelledby={heading} onCancel={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-lg overflow-y-auto overscroll-contain
        rounded-2xl border border-slate-700 bg-black p-0 text-slate-100 shadow-2xl backdrop:bg-black/75">
      <div className="space-y-4 p-4 sm:p-6">
        <header className="flex items-center gap-3">
          <EventIcon size={56} icon={event.icon} name={event.name} category={event.category}
            relation={event.relation} bossColor={getBossColor(event.name, event.relation)} />
          <h2 id={heading} className="min-w-0 flex-1 wrap-anywhere text-xl font-black">{event.name}</h2>
          <button type="button" aria-label={holdingLabels[lang].close} onClick={onClose}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-slate-800">
            <X size={20} />
          </button>
        </header>
        <div className="space-y-2 rounded-xl border border-slate-800 p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{copy.countdown}</p>
          {countdown.status === "unknown" ? <p className="text-slate-400">{t.noInfo}</p> : (
            <>
              <p role="timer" className="break-words font-mono text-2xl font-black text-amber-400 sm:text-3xl">
                {remaining}
              </p>
              {countdown.status === "elapsed" && <p className="text-xs text-slate-400">{copy.elapsed}</p>}
              <p className="text-xs text-slate-400">
                {copy.starts} · <time dateTime={date.toISOString()}>
                  {date.toLocaleString(lang === "ua" ? "uk-UA" : "en-GB")}
                </time>
              </p>
            </>
          )}
        </div>
        {isHall && (
          <section className="rounded-xl border border-slate-800 p-3">
            <h3 className="flex items-center gap-2 font-bold text-emerald-300">
              <MapPin size={17} />{t.admin.holdings.location}
            </h3>
            <p className="mt-2 whitespace-pre-line wrap-anywhere text-sm text-slate-200">
              {event.location || copy.noLocation}
            </p>
          </section>
        )}
        {isSiege && <SiegeDetails participants={event.participants} language={lang} />}
      </div>
    </dialog>
  );
}
