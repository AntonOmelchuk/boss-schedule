import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import Tab from "../../../../../../components/UI/Tab";
import { SORT } from "../../../../../../constants/general";
import useTranslation from "../../../../../../hooks/useTranslation";
import { shuffleArray } from "../../../../../../utils/general";
import { isMyParty } from "../../../../../../utils/partyAttendance";

const COLORS = [
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff8042",
  "#0088FE",
  "#00C49F",
];

const PerfomanceChart = ({ rows, mine }) => {
  const { t } = useTranslation();

  const [viewMode, setViewMode] = useState(SORT.SORTED);

  const data = useMemo(() => {
    if (viewMode === SORT.RANDOM) {
      return shuffleArray([...rows]);
    }

    return [...rows].sort((a, b) => a.players - b.players);
  }, [rows, viewMode]);

  return (
    <div className="mt-8 bg-slate-900/30 p-6 rounded-xl border border-slate-700">
      <h3 className="text-xl">{t.performanceChart.title}</h3>
      <p className="mt-1 text-xs text-slate-400">{t.performanceChart.description}</p>
      <div className="flex justify-end items-center p-1 rounded-xl">
        <Tab
          title={t.performanceChart.tabSorted}
          isActive={viewMode === SORT.SORTED}
          onClickHandler={() => setViewMode(SORT.SORTED)}
          className="px-2 py-1"
        />
        <Tab
          title={t.performanceChart.tabRandom}
          isActive={viewMode === SORT.RANDOM}
          onClickHandler={() => setViewMode(SORT.RANDOM)}
          className="px-2 py-1"
        />
      </div>
      <ResponsiveContainer width="100%" height={500}>
        <BarChart data={data} margin={{ top: 20, bottom: 80 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="cpName"
            angle={-45}
            textAnchor="end"
            height={80}
            tick={{ fill: "#cbd5e1", fontSize: 12 }}
          />
          <YAxis tick={{ fill: "#cbd5e1" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "none",
            }}
            labelStyle={{ color: "#ffffff", fontWeight: "bold" }}
            itemStyle={{ color: "#ffffff" }}
          />
          <Bar dataKey="players" name={t.performanceChart.players} radius={[4, 4, 0, 0]}>
            {data.map(({ cpName }, i) => (
              <Cell key={cpName} fill={isMyParty(cpName, mine) ? "#fbbf24" : COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PerfomanceChart;
