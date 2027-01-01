import "./balance.css";

import { onValue, ref } from "firebase/database";
import { CalendarDays, Castle, Crown, Landmark, Shield } from "lucide-react";
import { useContext, useEffect, useState } from "react";

import logo from "../../../../assets/ally-logo.webp";
import LocationTitle from "../../../../components/LocationTitle/LocationTitle";
import PageBadgeTitle from "../../../../components/UI/PageBadgeTitle";
import { holdingLabels } from "../../../../constants/holdingStats";
import { SiegeBadgeContext } from "../../../../hooks/SiegeBadgeContext";
import useTranslation from "../../../../hooks/useTranslation";
import { db } from "../../../../services/firebase";
import { hallLocation } from "../../../../utils/clanHall";
import {
  getHoldings,
  pictureSources,
  sides,
} from "../../../../utils/holdingStats";
import { displayedCastleIds, unreadCastleIds } from "../../../../utils/siegeBadge";
import { hasParticipantInfo } from "../../../../utils/siegeParticipants";
import ClanCrest from "../../../CpManagement/components/ClanCrest";
import Participants from "./Participants";

const colors = {
  alliance: "text-emerald-300",
  neutral: "text-slate-300",
  enemy: "text-rose-400",
};
const cardStyles = {
  alliance:
    "border-emerald-500/25 shadow-[0_5px_22px_-6px_rgba(16,185,129,0.24)]",
  enemy: "border-rose-500/25 shadow-[0_5px_22px_-6px_rgba(244,63,94,0.24)]",
  neutral: "border-slate-800",
};
const segments = {
  alliance: "from-emerald-600 to-emerald-300",
  neutral: "from-slate-500 via-slate-400 to-slate-500",
  enemy: "from-rose-400 to-red-700",
};

function Balance({ labels, counts, filter, onFilter, total }) {
  function button(side) {
    return {
      type: "button",
      "aria-pressed": side === filter,
      disabled: !counts[side],
      onClick: () => onFilter(filter === side ? null : side),
    };
  }

  function emblem(side, src) {
    return (
      <button
        {...button(side)}
        aria-label={`${labels[side]} · ${counts[side]}`}
        className={`group flex flex-col items-center gap-1 cursor-pointer disabled:cursor-default ${colors[side]}`}
      >
        <img
          src={src}
          alt=""
          className="size-14 sm:size-22 lg:size-26 rounded-full ring-1 ring-current
          shadow-[0_0_22px_-9px_currentColor] motion-safe:transition-transform
          group-enabled:group-hover:scale-105 group-aria-pressed:ring-4"
        />
        <strong className="mt-1 text-2xl sm:text-3xl font-black tabular-nums leading-none">
          {counts[side]}
        </strong>
      </button>
    );
  }

  return (
    <div
      className="mx-auto flex max-w-5xl items-start gap-3 sm:gap-7 px-1 py-4 sm:py-6"
      role="group"
      aria-label={labels.filter}
    >
      {emblem("alliance", logo)}
      <div className="grid flex-1 h-14 sm:h-22 lg:h-26 grid-rows-[minmax(0,1fr)_auto_minmax(0,1fr)] text-center">
        <button
          {...button("neutral")}
          hidden={counts.neutral === 0}
          className="self-end text-xs sm:text-sm xl:text-[1.3125rem] text-slate-300 font-semibold
          aria-pressed:underline underline-offset-4 enabled:cursor-pointer enabled:hover:text-white pb-1 sm:pb-3"
        >
          {labels.neutral} · {counts.neutral}
        </button>
        <div className="row-start-2 relative flex overflow-hidden h-3 sm:h-4 rounded-full ring-4 ring-slate-800/70">
          {sides.map(
            (side) =>
              counts[side] > 0 && (
                <button
                  key={side}
                  {...button(side)}
                  aria-label={`${labels[side]} · ${counts[side]}`}
                  style={{ width: `${(100 * counts[side]) / total}%` }}
                  className={`bg-linear-to-r ${segments[side]} cursor-pointer hover:brightness-125
                motion-safe:transition-[width,opacity] focus-visible:ring-inset focus-visible:ring-2
                ${filter && filter !== side ? "opacity-40" : ""}`}
                />
              ),
          )}
          <span
            className="pointer-events-none absolute inset-0 territory-pulse
            bg-linear-to-b from-white/60 via-transparent to-black/20"
          />
        </div>
        <button
          type="button"
          onClick={() => onFilter(null)}
          disabled={!filter}
          className={`${counts.neutral ? "row-start-3 self-start pt-2 sm:pt-3" : "row-start-1 self-end pb-2 sm:pb-3"}
            text-[11px] sm:text-xs xl:text-lg font-bold uppercase tracking-wider
            text-sky-300
            enabled:cursor-pointer disabled:text-slate-400`}
        >
          {filter ? labels.all : labels.total} · {total}
        </button>
      </div>
      {emblem("enemy", "/holdings/dragon.webp")}
    </div>
  );
}

function Picture({ sources, Icon }) {
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const src = sources[index];

  return (
    <div className="absolute inset-0 grid place-items-center bg-linear-to-br from-slate-800 to-slate-950">
      {!ready && (
        <Icon
          size={56}
          className={
            src ? "text-slate-400 motion-safe:animate-pulse" : "text-slate-500"
          }
        />
      )}
      {src && (
        <img
          key={src}
          src={src}
          alt=""
          decoding="async"
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setReady(true)}
          onError={() => setIndex(index + 1)}
          className={`absolute inset-0 size-full object-cover motion-safe:group-hover:scale-105
          motion-safe:transition-[opacity,scale] duration-500 ease-out
          ${ready ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}

function HoldingCard({ row, labels, formatter, Icon }) {
  const { name, src, clan, owner, side, ts } = row;
  const { siegeUnread, acknowledgeSiege } = useContext(SiegeBadgeContext);
  const unread = row.category === "siege" ? unreadCastleIds(siegeUnread, row.badgeId, ts) : [];

  const location = hallLocation(row);
  console.log("location: ", location);

  return (
    <article
      className={`rounded-2xl overflow-hidden border bg-slate-900/75 ${cardStyles[side]}
        ${unread.length ? "ring-2 ring-amber-400/80 shadow-amber-500/20" : ""}`}
    >
      <div className="group relative aspect-[1.65] overflow-hidden">
        <Picture
          key={src}
          Icon={Icon}
          sources={pictureSources(
            src,
            row.category,
            import.meta.env.VITE_CASTLE_ART_ORIGIN,
          )}
        />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-transparent to-transparent" />
        <div
          className={`absolute top-3 left-3 px-2 py-1 rounded-md bg-slate-950/90 text-xs font-bold ${colors[side]}`}
        >
          {labels[side]}
        </div>
        {unread.length > 0 && (
          <span className="absolute top-3 right-3 rounded-md bg-amber-400 px-2 py-1 text-xs font-bold text-slate-950">
            +{unread.length} {labels.newRegistrations}
          </span>
        )}
        <h2 className="absolute inset-x-4 bottom-3 font-bold text-xl text-white drop-shadow-lg wrap-anywhere">
          {name}
          {location && <LocationTitle location={location} />}
        </h2>
      </div>
      <div className="space-y-2 px-4 py-3">
        <div
          className={`flex items-center gap-2 font-bold wrap-anywhere ${colors[side]}`}
        >
          <ClanCrest
            allyCrest={clan?.allyCrest}
            crest={clan?.crest}
            combinedCrest={clan?.combinedCrest}
            crestMode={clan?.crestMode}
            large
            fallback={<Shield size={22} />}
          />
          {owner}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Crown size={16} className="shrink-0 text-amber-400" />{" "}
          {labels.leader}
          <strong className="ml-auto text-slate-100 wrap-anywhere">
            {clan?.leader || "—"}
          </strong>
        </div>
        {hasParticipantInfo(row.participants) && (
          <Participants
            key={ts}
            name={name}
            lists={row.participants}
            labels={labels}
            unread={unread}
            onViewed={row.category === "siege" ? () => acknowledgeSiege({
              id: row.badgeId, ts, ids: displayedCastleIds(row.participants),
            }) : undefined}
          />
        )}
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400 pt-3 border-t border-slate-800">
          <CalendarDays size={16} className="text-sky-400" /> {labels.siege}
          <span className="ml-auto text-slate-100 font-medium">
            {ts ? (
              <time dateTime={new Date(ts).toISOString()}>
                {formatter.format(ts)}
              </time>
            ) : (
              labels.unknown
            )}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function HoldingStats({ category }) {
  const { t, language } = useTranslation();
  const labels = holdingLabels[language] || holdingLabels.en;
  const [events, setEvents] = useState(null);
  const [clans, setClans] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(Date.now);
  const [selection, setSelection] = useState(null);
  const castles = category === "siege";

  useEffect(() => {
    const stopEvents = onValue(
      ref(db, "regroups/events"),
      (s) => setEvents(s.val() || {}),
      () => setEvents(false),
    );
    const stopClans = onValue(
      ref(db, "clans"),
      (s) => setClans(s.val() || {}),
      () => setClans(false),
    );
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      stopEvents();
      stopClans();
      clearInterval(timer);
    };
  }, [attempt]);

  const { rows, counts } = getHoldings(
    events || {},
    clans || {},
    category,
    now,
  );

  const filter = counts[selection] ? selection : null;
  const formatter = new Intl.DateTimeFormat(
    language === "ua" ? "uk-UA" : "en-GB",
    {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    },
  );
  const grid =
    "mx-auto max-w-[2340px] grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:gap-6";

  return (
    <section className="w-full py-4 text-left">
      <PageBadgeTitle
        badgeText={labels.badge}
        title={castles ? t.navCastles : t.navClanHalls}
        subTitle={labels.time}
        bgColor={castles ? "bg-blue-600" : "bg-teal-700"}
      />
      {(events === false || clans === false) && (
        <div role="alert" className="my-4 text-amber-300">
          {events === false ? labels.error : labels.incomplete}
          <button
            type="button"
            className="ml-3 cursor-pointer underline"
            onClick={() => {
              setEvents(null);
              setClans(null);
              setAttempt(attempt + 1);
            }}
          >
            {labels.retry}
          </button>
        </div>
      )}
      {events === null ? (
        <div role="status" className={`mt-8 ${grid}`}>
          <span className="sr-only">{labels.loading}</span>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="aspect-square rounded-2xl bg-slate-900 motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : (
        events &&
        (rows.length ? (
          <>
            <Balance
              labels={labels}
              counts={counts}
              filter={filter}
              onFilter={setSelection}
              total={rows.length}
            />
            <div className={grid}>
              {rows
                .filter((row) => !filter || row.side === filter)
                .map((row) => (
                  <HoldingCard
                    key={row.key}
                    row={row}
                    labels={labels}
                    formatter={formatter}
                    Icon={castles ? Castle : Landmark}
                  />
                ))}
            </div>
          </>
        ) : (
          <p className="mt-10 text-center text-slate-400">{labels.empty}</p>
        ))
      )}
    </section>
  );
}
