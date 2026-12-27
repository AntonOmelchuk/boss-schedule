import { onValue, ref } from "firebase/database";
import { useEffect, useMemo, useState } from "react";

import BaseBarChart from "../../../../components/IGBaseBarChart/BaseBarChart";
import useTranslation from "../../../../hooks/useTranslation";
import { db } from "../../../../services/firebase";
import { shuffleArray } from "../../../../utils/general";

const CustomTooltip = ({ active, payload }) => {
  const { t } = useTranslation();
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-950/90 border border-slate-800 p-3 rounded-xl shadow-xl backdrop-blur-md">
        <p className="text-sm font-bold text-white mb-1">{data.name}</p>
        <p className="text-xs text-sky-400 font-semibold">
          {t.igAnalytics.attendedEvents}:{" "}
          <span className="font-extrabold">
            {data.attended_events} / {data.total_events}
          </span>
        </p>
        <p className="text-xs text-amber-400 font-semibold">
          {t.igAnalytics.attendanceRate}:{" "}
          <span className="font-extrabold">{data.attendance_pct}%</span>
        </p>
        <p className="text-xs text-emerald-400 font-semibold">
          {t.igAnalytics.maxStreak}:{" "}
          <span className="font-extrabold">{data.max_streak}</span>
        </p>
      </div>
    );
  }
  return null;
};

const IGMemberActivityChart = ({ membersAnalytics, renderChart }) => {
  const { t } = useTranslation();

  const [roster, setRoster] = useState(null);
  const [rosterError, setRosterError] = useState(false);

  useEffect(() => onValue(ref(db, "iron_gates_members"), (snapshot) => {
    const names = [];
    snapshot.forEach((child) => {
      const member = child.val();
      if (member?.cp_number === "Iron Gates" && typeof member.name === "string" && member.name.trim()) {
        names.push(member.name.trim());
      }
    });
    setRoster(names);
  }, () => setRosterError(true)), []);

  const { processedData, missing } = useMemo(() => {
    const activeByName = new Map(roster?.map((name) => [name.toLowerCase(), name]));
    const matched = [];
    for (const item of membersAnalytics || []) {
      const key = item.name.trim().toLowerCase();
      const name = activeByName.get(key);
      if (!name) continue;
      activeByName.delete(key);
      matched.push({ ...item, name, rank: matched.length + 1, score: item.attended_events });
    }
    return { processedData: shuffleArray(matched), missing: [...activeByName.values()] };
  }, [roster, membersAnalytics]);

  const labels = t.igAnalytics;
  if (rosterError) return <p role="alert" className="text-sm text-rose-300">{labels.activityRosterError}</p>;
  if (!roster) return <p role="status" className="text-sm text-slate-400">{labels.activityRosterLoading}</p>;

  return (
    <section>
      {processedData.length > 0 && renderChart && renderChart(processedData)}
      {processedData.length > 0 && !renderChart && (
        <BaseBarChart
          data={processedData}
          title={labels.activityChartTitle}
          customTooltip={<CustomTooltip />}
          yAxisDomain={[0, "dataMax + 2"]}
        />
      )}
      {!processedData.length && (
        <h2 className="mb-2 text-lg font-bold text-amber-400">{labels.activityChartTitle}</h2>
      )}
      {!roster.length && <p className="text-sm text-slate-400">{labels.activityRosterEmpty}</p>}
      {missing.length > 0 && (
        <p className="text-sm text-slate-400">
          {labels.activityNoData}: {missing.join(", ")}
        </p>
      )}
    </section>
  );
};

export default IGMemberActivityChart;
