import "./partyDetails.css";

import { ChartNoAxesCombined, ChevronLeft, Crown, Shield, Swords, Users } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";

import useAllianceParties from "../../../../hooks/useAllianceParties";
import useTranslation from "../../../../hooks/useTranslation";
import useAppStore from "../../../../store/useAppStore";
import { comparisonLink } from "../../../../utils/partyComparison";
import { matchParty, partyBreakdown, partyIdentity, partySummary } from "../../../../utils/partyDetails";
import DashboardPanel from "../../components/DashboardPanel";
import AttendanceFilter from "../AllianceStats/components/AttendanceFilter";
import PartyActivity from "./Activity";
import { EventHistory, LootHistory } from "./History";
import { labels } from "./labels";
import MemberActivity from "./MemberActivity";
import { CopyParty, PartyHeading, PartySummary } from "./PartySummary";
import { useMemberActivity } from "./useMemberActivity";
import usePartyPeriod from "./usePartyPeriod";

function Members({ members }) {
  const { t, language } = useTranslation();
  const copy = labels(language);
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

function Roster({ entry, roster, activity }) {
  const { language, t: app } = useTranslation();
  const t = labels(language);
  if (!roster) return <p className="mt-4 text-sm text-slate-400">{app.loading}</p>;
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
      {activity && <Members members={activity.members} />}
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
  const roster = useAllianceParties();
  const key = roster && matchParty(roster.map((row) => row.name), party.name);
  const entry = roster?.find((row) => row.name === key);
  const selected = roster && (entry || party.rank || party.column) ? key || party.name : null;
  const activity = useMemberActivity(selected, refreshId);
  const summary = partySummary(history, rankings, party.column);
  const breakdown = useMemo(() => party.column && events.length
    ? partyBreakdown(history, rankings, party.column) : null, [history, rankings, party, events]);

  return (
    <div className="space-y-5">
      <section className="cp-panel text-left">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link className="inline-flex items-center gap-1 text-sm text-slate-300 hover:text-sky-300"
            to={`/statistics?days=${period}#points`}><ChevronLeft size={16} />{app.navDkpPoints}</Link>
          <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px]
            font-black uppercase tracking-widest text-amber-400">{t.details}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <PartyHeading party={party} />
          <CopyParty name={party.name} period={period} />
        </div>
        {party.column && (
          <Link to={comparisonLink([party.column], period)}
            className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold
              text-violet-300 hover:text-violet-200">
            <ChartNoAxesCombined size={17} />{app.navCpComparison}
          </Link>
        )}
        <Roster roster={roster} entry={entry} activity={activity} />
      </section>
      <AttendanceFilter data={rankings} onChange={change} note={t.explanation} />
      {party.column ? (
        <PartySummary summary={summary} period={period} />
      ) : <p className="cp-panel">{party.rank ? app.attendancePeriod.empty : t.missing}</p>}
      {activity && <MemberActivity activity={activity} name={party.name} period={period} />}
      {breakdown && <PartyActivity breakdown={breakdown} name={party.name} />}
      <div className={breakdown ? "grid items-start gap-4 lg:grid-cols-2" : ""}>
        {breakdown && <EventHistory key={period} events={breakdown.events} />}
        <LootHistory name={party.name} refreshId={refreshId} />
      </div>
    </div>
  );
}

export default function PartyDetails() {
  const { party } = useParams();
  useEffect(() => { window.scrollTo(0, 0); }, [party]);
  return (
    <div className="w-full space-y-3 text-slate-100 max-md:pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
      <DashboardPanel kind="points">
        {(refreshId) => <Details key={party} name={party} refreshId={refreshId} />}
      </DashboardPanel>
    </div>
  );
}
