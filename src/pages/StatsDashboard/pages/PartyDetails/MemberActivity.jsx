import { ChartColumn } from "lucide-react";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { BREAKPOINTS } from "../../../../constants/general";
import useMediaQuery from "../../../../hooks/useMediaQuery";
import useTranslation from "../../../../hooks/useTranslation";
import { memberAccent } from "../../../../utils/members";
import { isMyParty } from "../../../../utils/partyAttendance";
import { membersWithAttendance } from "../../../../utils/partyDetails";
import IGAttendanceRateMatrix from "../../../IronGates/components/IGAnalytics/IGAttendanceRateMatrix";
import IGMemberActivityChart from "../../../IronGates/components/IGAnalytics/IGMemberActivityChart";
import IGStreakMatrix from "../../../IronGates/components/IGAnalytics/IGStreakMatrix";
import { labels } from "./labels";

function MemberBars({ members }) {
  const { t, language } = useTranslation();
  const copy = t.igAnalytics;
  const sorted = useMemo(() => [...members].sort((a, b) => b.attended_events - a.attended_events), [members]);
  if (!sorted.length) return <p className="cp-panel text-sm text-slate-400">{labels(language).noAttendingMembers}</p>;
  return (
    <section className="cp-panel">
      <h3><ChartColumn />{copy.activityChartTitle}</h3>
      <div className="mt-4 overflow-x-auto custom-scrollbar">
        <div style={{ minWidth: 55 + sorted.length * 92 }}>
          <ResponsiveContainer width="100%" height={315}>
            <BarChart data={sorted} margin={{ top: 24, left: 0, right: 8, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="#1e293b" strokeDasharray="4 4" />
              <XAxis dataKey="name" interval={0} tickLine={false} stroke="#cbd5e1" fontSize={12}
                tickFormatter={(name) => name.length > 12 ? name.slice(0, 11) + "…" : name} />
              <YAxis allowDecimals={false} width={42} stroke="#94a3b8" domain={[0, sorted[0].total_events]} />
              <Tooltip cursor={{ fill: "#1e293b77" }} content={({ payload }) => {
                const item = payload?.[0]?.payload;
                return item && (
                  <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-left text-sm">
                    <strong>{item.name}</strong>
                    <div className="text-sky-400">
                      {copy.attendedEvents} · {item.attended_events}/{item.total_events}
                    </div>
                    <div className="text-emerald-400">{copy.attendanceRate} · {item.attendance_pct}%</div>
                    <div className="text-amber-400">{copy.maxStreak} · {item.max_streak}</div>
                  </div>
                );
              }} />
              <Bar dataKey="attended_events" isAnimationActive={false} maxBarSize={70} radius={[7, 7, 0, 0]}>
                {sorted.map((m) => <Cell key={m.name} fill={memberAccent(m.name)} fillOpacity={0.85} />)}
                <LabelList dataKey="attended_events" position="top" fill="white" fontSize={13} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

export default function MemberActivity({ activity, name, period }) {
  const desktop = useMediaQuery(BREAKPOINTS.MIN_MD);
  const { t, language } = useTranslation();
  const copy = labels(language);
  const periodMembers = activity.periods[period];
  if (activity.members === null) return <p role="status">{t.igAnalytics.activityRosterLoading}</p>;
  if (!periodMembers?.length) return (
    <p className="cp-panel text-sm text-slate-400">
      {activity.members === false || activity.failed ? copy.offline
        : activity.periods[0]?.length ? copy.unavailable : copy.noActivity}
    </p>
  );
  const members = membersWithAttendance(periodMembers);
  return (
    <div className="space-y-4 text-left">
      <p className="text-sm text-slate-400">
        {copy.source} · <b className="text-amber-400">{periodMembers[0].total_events}</b>
      </p>
      {members.length ? (
        <>
          <div className="grid gap-4 xl:grid-cols-2">
            <IGAttendanceRateMatrix members={members} />
            <IGStreakMatrix members={members} />
          </div>
          {desktop && (isMyParty(name, "Iron Gates")
            ? <IGMemberActivityChart membersAnalytics={periodMembers}
              renderChart={(rows) => <MemberBars members={membersWithAttendance(rows)} />} />
            : <MemberBars members={members} />)}
        </>
      ) : <p className="cp-panel text-sm text-slate-400">{copy.noAttendingMembers}</p>}
    </div>
  );
}
