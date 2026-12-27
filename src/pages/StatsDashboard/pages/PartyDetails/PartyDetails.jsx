import "./partyDetails.css";

import { ChevronLeft, Crown, Shield, Swords, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import useAllianceParties from "../../../../hooks/useAllianceParties";
import useTranslation from "../../../../hooks/useTranslation";
import { fetchCpRoster } from "../../../../services/cpDirectory";
import useAppStore from "../../../../store/useAppStore";
import { matchParty, partyBreakdown, partyIdentity, partySummary } from "../../../../utils/partyDetails";
import DashboardPanel from "../../components/DashboardPanel";
import AttendanceFilter from "../AllianceStats/components/AttendanceFilter";
import PartyActivity from "./Activity";
import { EventHistory, LootHistory } from "./History";
import { labels } from "./labels";
import { CopyParty, PartyHeading, PartySummary } from "./PartySummary";
import usePartyPeriod from "./usePartyPeriod";

function Members({ name }) {
  const { t, language } = useTranslation();
  const copy = labels(language);
  const [members, setMembers] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetchCpRoster(name, controller.signal)
      .then((list) => { if (!controller.signal.aborted) setMembers(list); })
      .catch(() => { if (!controller.signal.aborted) setMembers(false); });
    return () => controller.abort();
  }, [name]);

  return (
    <details className="mt-4 border-t border-slate-700/60 pt-3">
      <summary className="cursor-pointer text-sm font-semibold text-sky-300">
        <Users size={16} className="mx-1 inline" /> {copy.members} {members?.length > 0 && ` · ${members.length}`}
      </summary>
      <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-400">
        {members === null && t.loading}
        {members === false && copy.offline}
        {members?.length === 0 && copy.noPlayers}
        {members && members.map((name) => (
          <span key={name} className="wrap-anywhere rounded-md border border-slate-700 bg-slate-900
            px-2 py-1 text-slate-100">{name}</span>
        ))}
      </div>
    </details>
  );
}

function Roster({ party }) {
  const roster = useAllianceParties();
  const { language, t: app } = useTranslation();
  const t = labels(language);
  if (!roster) return <p className="mt-4 text-sm text-slate-400">{app.loading}</p>;
  const key = matchParty(roster.map((row) => row.name), party.name);
  const entry = roster.find((row) => row.name === key);
  return (
    <>
      {entry ? (
        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          {[[Shield, t.clan, entry.clan], [Crown, t.leader, entry.leader], [Swords, t.type, entry.party_class]]
            .map(([Icon, label, value]) => (
              <div className="flex flex-wrap items-center gap-2" key={label}>
                <dt className="flex items-center gap-1.5 text-slate-400"><Icon size={16} />{label}</dt>
                <dd className="wrap-anywhere font-bold text-slate-100">{value || "—"}</dd>
              </div>
            ))}
        </dl>
      ) : <p className="mt-4 text-sm text-slate-400">{roster.length ? t.noRoster : t.offline}</p>}
      {(entry || party.rank || party.column) && <Members key={key || party.name} name={key || party.name} />}
    </>
  );
}

function Details({ name, refreshId }) {
  const stats = useAppStore((s) => s.statsData);
  const { history, rankings, change } = usePartyPeriod();
  const { language, t: app } = useTranslation();
  const t = labels(language);
  const { events, period } = rankings;
  const party = useMemo(() => partyIdentity(name, stats, history.timeline), [name, stats, history]);
  const summary = partySummary(history, rankings, party.column);
  const breakdown = useMemo(() => party.column && events.length
    ? partyBreakdown(history, rankings, party.column) : null, [history, rankings, party, events]);

  return (
    <div className="space-y-5">
      <section className="cp-panel bg-linear-to-br from-sky-950/60 via-slate-900/60 to-indigo-950/30">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link className="inline-flex items-center gap-1 text-sm text-slate-300 hover:text-sky-300"
            to={`/statistics?days=${period}#points`}><ChevronLeft size={16} />{app.navDkpPoints}</Link>
          <span className="rounded-md border border-sky-400/30 bg-sky-400/10 px-2 py-1 text-[11px]
            font-black uppercase tracking-widest text-sky-300">{t.details}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PartyHeading party={party} />
          <CopyParty name={party.name} period={period} />
        </div>
        <Roster party={party} />
      </section>
      <AttendanceFilter data={rankings} onChange={change} note={t.explanation} />
      {party.column ? (
        <>
          <PartySummary summary={summary} period={period} />
          {breakdown && <PartyActivity breakdown={breakdown} name={party.name} />}
        </>
      ) : <p className="cp-panel">{party.rank ? app.attendancePeriod.empty : t.missing}</p>}
      <div className={breakdown ? "grid items-start gap-4 lg:grid-cols-2" : ""}>
        {breakdown && <EventHistory key={period} events={breakdown.events} />}
        <LootHistory name={party.name} rankings={rankings} refreshId={refreshId} />
      </div>
    </div>
  );
}

export default function PartyDetails() {
  const { party } = useParams();
  useEffect(() => { window.scrollTo(0, 0); }, [party]);
  return (
    <div className="mx-auto w-full max-w-7xl space-y-3 text-slate-100 md:px-8">
      <DashboardPanel kind="points">
        {(refreshId) => <Details key={party} name={party} refreshId={refreshId} />}
      </DashboardPanel>
    </div>
  );
}
